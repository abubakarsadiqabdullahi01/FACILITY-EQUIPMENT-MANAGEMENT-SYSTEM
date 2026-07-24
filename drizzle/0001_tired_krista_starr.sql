CREATE TABLE "alertLog" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"equipmentId" integer NOT NULL,
	"triggeredAt" timestamp DEFAULT now() NOT NULL,
	"daysFaulty" integer,
	"alertStatus" varchar(20) DEFAULT 'open' NOT NULL,
	"resolvedAt" timestamp,
	"resolvedBy" text
);
--> statement-breakpoint
CREATE TABLE "cluster" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"stateId" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "equipmentType" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"category" varchar(100),
	CONSTRAINT "equipmentType_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "facility" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"facilityType" varchar(100),
	"datimCode" varchar(50),
	"lgaId" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lga" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"stateId" integer NOT NULL,
	"clusterId" integer
);
--> statement-breakpoint
CREATE TABLE "state" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	CONSTRAINT "state_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "equipment" ALTER COLUMN "status" SET DEFAULT 'functional';--> statement-breakpoint
ALTER TABLE "equipment" ADD COLUMN "typeId" integer;--> statement-breakpoint
ALTER TABLE "equipment" ADD COLUMN "facilityId" integer;--> statement-breakpoint
ALTER TABLE "equipment" ADD COLUMN "faultReportedDate" timestamp;--> statement-breakpoint
ALTER TABLE "session" ADD COLUMN "ipAddress" text;--> statement-breakpoint
ALTER TABLE "session" ADD COLUMN "userAgent" text;--> statement-breakpoint
ALTER TABLE "alertLog" ADD CONSTRAINT "alertLog_equipmentId_equipment_id_fk" FOREIGN KEY ("equipmentId") REFERENCES "public"."equipment"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cluster" ADD CONSTRAINT "cluster_stateId_state_id_fk" FOREIGN KEY ("stateId") REFERENCES "public"."state"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "facility" ADD CONSTRAINT "facility_lgaId_lga_id_fk" FOREIGN KEY ("lgaId") REFERENCES "public"."lga"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lga" ADD CONSTRAINT "lga_stateId_state_id_fk" FOREIGN KEY ("stateId") REFERENCES "public"."state"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lga" ADD CONSTRAINT "lga_clusterId_cluster_id_fk" FOREIGN KEY ("clusterId") REFERENCES "public"."cluster"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_typeId_equipmentType_id_fk" FOREIGN KEY ("typeId") REFERENCES "public"."equipmentType"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_facilityId_facility_id_fk" FOREIGN KEY ("facilityId") REFERENCES "public"."facility"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_status_check" CHECK ("equipment"."status" in ('functional','faulty','under_repair','decommissioned'));