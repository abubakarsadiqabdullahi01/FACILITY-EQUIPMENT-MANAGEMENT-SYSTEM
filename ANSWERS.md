# FEMS — Practical Technical Assessment: Written Answers

**Position:** Assistant Technical Officer / Technical Officer – Health Informatics & Database
**Project:** Facility Equipment Management System (FEMS) — a BAYCentral module
**Stack built:** Next.js 16 (App Router) · PostgreSQL (Neon) · Drizzle ORM · Better Auth · deployed on localhost + Vercel

> Where relevant, each answer references the working system in this repository as evidence.

---

## Question 1 — System Design (20)

**Architecture — three-tier (layered):**

1. **Presentation layer** — a responsive single-page web app (Next.js 16 / React 19) serving role-scoped dashboards and forms; works on desktop and mobile (collapsible sidebar drawer, table→card reflow, light/dark themes).
2. **Application / API layer** — server actions + REST route handlers holding business logic, authentication (Better Auth, session cookies/JWT-style), role-based access control, and a **scheduled alert engine** that evaluates fault duration.
3. **Data layer** — PostgreSQL (Neon) accessed through Drizzle ORM. Dashboard aggregates can be cached (Redis / materialized views) as load grows; alerts run via a background job.

**Core tables & relationships**

| Table | Key relationships |
|---|---|
| `state` | top of location hierarchy |
| `cluster` | many-to-one → `state` |
| `lga` | many-to-one → `state`, → `cluster` |
| `facility` | many-to-one → `lga` (so Facility→LGA→Cluster→State) |
| `equipmentType` | one-to-many → `equipment` (categorises assets) |
| `equipment` | many-to-one → `facility`, → `equipmentType`; has `status` + `faultReportedDate` |
| `repair` (Repair History) | many-to-one → `equipment` (one asset, many repairs) |
| `alertLog` | many-to-one → `equipment` (one row per triggered alert) |
| `user` / role | each user has a role + geographic scope |

**Key backend APIs**

```
POST /api/auth/sign-in            # authenticate, issue session
POST /api/equipment               # register equipment
GET  /api/equipment               # list (filter/paginate, scope-aware)
PUT  /api/equipment/:id           # update status / location
GET  /api/equipment/faulty        # faulty list, sorted by days faulty   ← built & live
POST /api/repairs                 # log a repair / maintenance event
GET  /api/alerts                  # open alerts (faulty > 24 hrs)
PUT  /api/alerts/:id/resolve      # close an alert
GET  /api/dashboards/{state|cluster|facility}   # aggregates
```

**UI pages:** Login; role-scoped Dashboard; Equipment Register (searchable/filterable list); Equipment Registration form; Equipment Detail with repair history; Repairs; Alerts; Reports/Dashboards; User & reference-data administration.

**User roles (scoped by geography):** National Administrator, State Coordinator, Cluster/M&E Officer, Facility Focal Person, Biomedical/Repair Technician, Read-only Viewer. Each carries a *scope level* (national/state/cluster/facility) and a *scope reference id*; queries filter by that scope.

**End-to-end workflow:** Register asset (`status = functional`) → fault reported (`status = faulty`, `faultReportedDate` timestamped) → the **alert engine** runs on a schedule and, once an asset has been faulty **> 24 hours**, writes an `alertLog` row and notifies the responsible officer → a technician logs a repair in Repair History and the asset returns to `functional` (or is `decommissioned`) → the alert is resolved and dashboards refresh.

**Scalability:** stateless API instances behind a load balancer; DB indexes on `status`, `facilityId`, `faultReportedDate`; read replicas + connection pooling (already using Neon's pooled endpoint); cached/materialized dashboard aggregates; pagination on all list endpoints; an async queue for alerts/notifications; containerised, autoscaled deployment.

---

## Question 2 — Database Design (15)

Normalized to **3NF**. (This is the schema actually implemented in `lib/db/schema.ts` with real foreign keys and a status `CHECK`.)

```sql
State(state_id PK, name UNIQUE NOT NULL)

Cluster(cluster_id PK, name NOT NULL,
        state_id FK -> State NOT NULL)

LGA(lga_id PK, name NOT NULL,
    state_id FK -> State NOT NULL,
    cluster_id FK -> Cluster)

Facility(facility_id PK, name NOT NULL, facility_type,
         lga_id FK -> LGA NOT NULL)

EquipmentType(type_id PK, name UNIQUE NOT NULL, category)

Equipment(equipment_id PK, serial_no UNIQUE NOT NULL,
          type_id FK -> EquipmentType NOT NULL,
          facility_id FK -> Facility NOT NULL,
          status VARCHAR NOT NULL
            CHECK (status IN ('functional','faulty','under_repair','decommissioned')),
          fault_reported_date TIMESTAMP,
          date_registered TIMESTAMP NOT NULL)

RepairHistory(repair_id PK, equipment_id FK -> Equipment NOT NULL,
              fault_reported_date DATE NOT NULL, repair_start_date DATE,
              repair_completed_date DATE, status VARCHAR, cost NUMERIC(12,2),
              technician_id FK -> Users,
              CHECK (repair_completed_date >= fault_reported_date))

Role(role_id PK, name UNIQUE NOT NULL)

Users(user_id PK, full_name, email UNIQUE NOT NULL, password_hash,
      role_id FK -> Role, scope_level, scope_ref_id)

AlertLog(alert_id PK, equipment_id FK -> Equipment NOT NULL,
         triggered_at TIMESTAMP NOT NULL, days_faulty INT,
         alert_status VARCHAR DEFAULT 'open', resolved_at TIMESTAMP,
         resolved_by FK -> Users)
```

**Normalization justification**
- **3NF** — every non-key attribute depends only on its table's primary key; no repeating groups, no transitive dependencies.
- **Location stored once** — the `State → Cluster → LGA → Facility` hierarchy is expressed through foreign keys, so a state name is never duplicated across equipment rows and cannot drift out of sync (this replaced an earlier free-text `location` column, which was a redundancy/update-anomaly risk).
- **Repairs separated** — the one-to-many `RepairHistory` table lets one asset carry many repair events without null-padded columns, and preserves the fault/repair dates the 24-hour alert rule and turnaround analytics need.
- **Integrity enforced** — PKs/FKs guarantee referential integrity; `UNIQUE` on `serial_no` and `email` blocks duplicates; a `CHECK` restricts `status` to a controlled vocabulary; `NUMERIC(12,2)` suits currency.

---

## Question 3 — Backend Development (15)

**Implemented** as a Next.js route handler at `app/api/equipment/faulty/route.ts`. Returns faulty equipment only, sorted by days faulty descending, with all six required fields. Verified output matches the brief exactly:
`{"Equipment":"Centrifuge","Facility":"General Hospital Gashua","LGA":"Bade","State":"Yobe","DaysFaulty":21,"RepairStatus":"Awaiting Parts"}`.

Equivalent SQL-first version (Node/Express + PostgreSQL) for clarity:

```js
router.get('/api/equipment/faulty', authenticate, async (req, res) => {
  try {
    const sql = `
      SELECT e.name  AS "Equipment",
             f.name  AS "Facility",
             l.name  AS "LGA",
             s.name  AS "State",
             (CURRENT_DATE - e.fault_reported_date) AS "DaysFaulty",
             COALESCE(r.status, 'Not started')       AS "RepairStatus"
      FROM equipment e
      JOIN facility f ON e.facility_id = f.facility_id
      JOIN lga      l ON f.lga_id      = l.lga_id
      JOIN state    s ON l.state_id    = s.state_id
      LEFT JOIN LATERAL (
        SELECT status FROM repair_history
        WHERE equipment_id = e.equipment_id
        ORDER BY fault_reported_date DESC LIMIT 1
      ) r ON true
      WHERE e.status = 'faulty'
      ORDER BY "DaysFaulty" DESC;`;
    const { rows } = await db.query(sql);
    return res.status(200).json(rows);
  } catch (err) {
    logger.error('faulty equipment fetch failed', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
```

Notes: the handler also applies the caller's geographic scope (from the session) via a `WHERE` clause; days-faulty is computed from the stored fault date; the latest repair row supplies repair status. Errors are caught and returned as `500`; queries are parameterised (no injection).

---

## Question 4 — SQL Challenge (15)

**A. All faulty centrifuges**
```sql
SELECT e.*
FROM equipment e
JOIN equipment_type t ON e.type_id = t.type_id
WHERE t.name = 'Centrifuge' AND e.status = 'faulty';
```

**B. Count faulty refrigerators by state**
```sql
SELECT s.name AS state, COUNT(*) AS faulty_refrigerators
FROM equipment e
JOIN equipment_type t ON e.type_id     = t.type_id
JOIN facility f       ON e.facility_id = f.facility_id
JOIN lga l            ON f.lga_id      = l.lga_id
JOIN state s          ON l.state_id    = s.state_id
WHERE t.name = 'Refrigerator' AND e.status = 'faulty'
GROUP BY s.name
ORDER BY faulty_refrigerators DESC;
```

**C. Facilities with more than three faulty equipment**
```sql
SELECT f.facility_id, f.name, COUNT(*) AS faulty_count
FROM equipment e
JOIN facility f ON e.facility_id = f.facility_id
WHERE e.status = 'faulty'
GROUP BY f.facility_id, f.name
HAVING COUNT(*) > 3
ORDER BY faulty_count DESC;
```

**D. Average repair turnaround time by state**
```sql
SELECT s.name AS state,
       AVG(r.repair_completed_date - r.fault_reported_date) AS avg_days
FROM repair_history r
JOIN equipment e ON r.equipment_id = e.equipment_id
JOIN facility f  ON e.facility_id  = f.facility_id
JOIN lga l       ON f.lga_id       = l.lga_id
JOIN state s     ON l.state_id     = s.state_id
WHERE r.repair_completed_date IS NOT NULL
GROUP BY s.name
ORDER BY avg_days;
```

---

## Question 5 — Dashboard Design (10)

| Element | Content | Why (decision it supports) |
|---|---|---|
| **KPIs** | Total assets · % functional · # faulty · **# faulty > 24 hrs** · avg repair turnaround | At-a-glance program health; the 24-hr breach drives urgent action |
| **Map** | Choropleth of fault density by state/LGA; facility pins coloured by status | Surfaces geographic hotspots |
| **Charts** | Bar (faulty by equipment type), trend line (faults over time), donut (status mix) | Compare types, spot trends |
| **Tables** | Faulty list sortable by days-faulty; open alerts | Drives day-to-day action |
| **Filters** | State, cluster, LGA, facility, type, status, date range | Focus the view |
| **Drill-down** | State → cluster → LGA → facility → asset | Root-cause navigation |

Each element answers a specific management question — *where* failures concentrate, *which* equipment types fail most, and *where* repairs take too long — rather than decorating the screen. (The built dashboard already shows the KPI cards including "Faulty > 24 hrs" from live data; map/drill-down are the planned additions.)

---

## Question 6 — Frontend / UI Design (10)

**Equipment Registration screen layout:** top bar (logo, user, role) · collapsible left navigation · main panel with a **search** field and a **filter** row (type, status, facility) and prominent **"Add Equipment"** + **"Bulk Upload"** actions, above a paginated data table.

- **Table columns** — serial no, name, type, facility, colour-coded **status badge**, last-updated, row actions (view / **edit** / **delete**).
- **Registration form** — modal/page with inline validation for required fields (serial, type, facility, status).
- **Bulk upload** — CSV against a downloadable template, with a pre-import **validation preview** that flags bad rows before commit.
- **Repair history** — reached from the asset detail view as a dated timeline.
- **Responsive** — table collapses to stacked cards on mobile; nav becomes a hamburger drawer.

**UX gains:** colour-coded status badges make condition scannable; inline validation + confirm dialogs prevent errors; bulk upload with an error preview saves time and protects data quality; explicit empty/loading states reduce confusion.

*Built already:* search, edit, delete, colour-coded status badges, responsive layout, dark mode, loading skeletons. *Planned to complete:* bulk CSV upload preview, repair-history timeline, and the type/facility filter row.

---

## Question 7 — Debugging Scenario (5) — "dashboard still shows repaired equipment as faulty"

1. **Reproduce** — pick a specific asset reported as repaired but shown faulty; confirm expected vs actual.
2. **Check the data** — query the equipment row directly: is `status` actually `functional`, or was only a `repair_history` row logged?
3. **Check the read path** — does the dashboard read the current `equipment.status`, or infer state from stale repair history? Is it served from a cache / materialized view that hasn't refreshed?
4. **Check the write path** — does *completing a repair* actually update `equipment.status` back to `functional` **and** close the open alert? A missing status update is the most likely root cause.
5. **Fix & prevent** — correct the update logic in a single transaction (or a DB trigger that keeps `status` consistent with repairs), expire/refresh the cache, resolve the stale alert, add a regression test, and re-verify with the original asset.

---

## Question 8 — Health Informatics Scenario (10) — unified near-real-time dashboard

- **Architecture** — one source connector/adapter per system feeds a **staging** area; an **ETL layer** transforms to a common data model in a central **warehouse** (star schema / indicator mart); a semantic/API layer serves the BI dashboard. A scheduler + message queue coordinate the pipeline.
- **Data flow** — DHIS2 via its Web API (ADX/JSON); NDR via API or flat-file export; SORMAS via REST; LAMISPlus via API/DB export; LIS via HL7/ASTM — pulled on schedule or by subscription into staging, then transformed and loaded.
- **ETL** — extract by **incremental watermark** (last-modified); transform = clean, map codes to a shared data dictionary, harmonise units, compute indicators; load via **idempotent upserts**. Incremental (not full) loads give near-real-time refresh.
- **Validation** — schema/type checks, referential checks, range/plausibility rules, completeness/timeliness checks, and reconciliation against source totals.
- **Synchronization** — frequent micro-batches (e.g. every 15 min) or CDC/webhooks where supported; every load idempotent so re-runs are safe.
- **Duplicate handling** — deterministic natural keys (facility + period + indicator, or a patient/record id); upsert on that key with matching/survivorship rules where sources overlap.
- **Error logging** — central log store + a per-record error table (source, timestamp, error type), a dead-letter queue for failed records, automated retries, alerting to the data team, and a retained audit trail.

*(BAYCentral already runs this pattern in production — scheduled cache/ETL services pulling source workbooks/APIs into JSON snapshots that back the dashboards.)*

---

## Question 9 — Deployment & Publishing (15) — done

Stack: Next.js + PostgreSQL (Neon). Steps performed:

```bash
# 1. Dependencies
pnpm install

# 2. Environment (.env — never committed; .env.example provided)
DATABASE_URL=postgresql://…@…-pooler…neon.tech/neondb?sslmode=require
BETTER_AUTH_SECRET=<random 32-byte base64>
BETTER_AUTH_URL=http://localhost:3000        # prod: Vercel provides VERCEL_PROJECT_PRODUCTION_URL

# 3. Database — apply schema migrations + seed sample data
pnpm db:generate        # drizzle migrations in /drizzle
# (apply migration) ; then:
pnpm seed:demo          # states/facilities/types + faulty equipment + repairs + alerts

# 4. Build & run
pnpm build
pnpm dev                # serves http://localhost:3000

# 5. Verify reachable
curl http://localhost:3000/api/equipment/faulty     # (after auth) returns faulty list
# or open http://localhost:3000 → "Explore as Guest (Demo)"
```

**Troubleshooting demonstrated:** resolved a port conflict (3000 in use → freed/renamed); fixed a `Secure` cookie that browsers drop on `http://localhost` (made cookie attributes environment-aware); added missing `session.ipAddress/userAgent` columns Better Auth required; and handled Neon's interactive-TTY migration by generating + applying SQL non-interactively. Also deployed to **Vercel** from GitHub (`main`), setting `DATABASE_URL` + `BETTER_AUTH_SECRET` as project env vars pointing at the same Neon database.

---

## Question 10 — Innovation Challenge (Bonus, +10)

**1. Predictive Maintenance & Asset Lifecycle**
- *Problem/users:* unplanned breakdowns; biomedical & operations teams.
- *Features & data:* failure-risk scoring, maintenance scheduling, total-cost-of-ownership; uses Repair History + usage logs.
- *Dashboards/impact:* risk-of-failure & replacement forecast → higher uptime, planned budgeting.

**2. Cold Chain & Commodity Monitoring**
- *Problem/users:* temperature excursions & stock-outs; pharmacy/logistics.
- *Features & data:* IoT temperature logs, stock + expiry alerts; uses LMIS + sensor feeds.
- *Dashboards/impact:* cold-chain compliance & stock status → less wastage, protected vaccines.

**3. Specimen Referral & Result Turnaround**
- *Problem/users:* slow sample-to-result cycles; lab & clinical staff.
- *Features & data:* referral tracking, turnaround-time timers, result routing; uses LIS + referral logs.
- *Dashboards/impact:* turnaround by facility → faster diagnosis, better linkage to care.

---

## Interview follow-up (oral) — quick notes

- **10k concurrent users:** stateless API + load balancer + autoscaling; DB read replicas + pooling; Redis cache + CDN; pagination/indexing/materialized views; async queues; rate limiting.
- **RBAC across tiers:** role + geographic scope (level + ref id) per user; enforce via middleware/policy + row-level security; carry scope in the session/JWT.
- **Security & NDPA:** TLS in transit, AES-256 at rest; hashed passwords; least privilege; immutable audit log; PII minimisation, lawful basis/consent, data-subject rights, retention limits, named DPO, breach-response.
- **External integration:** API-first adapters + scheduled ETL on last-modified watermarks; idempotent upserts to a common model; validation + reconciliation; retries + dead-letter queue.
- **Version control & release:** Git branching; CI/CD with unit/integration/e2e tests; DB migrations; staging; blue-green/canary with rollback + feature flags; API docs + runbooks.
