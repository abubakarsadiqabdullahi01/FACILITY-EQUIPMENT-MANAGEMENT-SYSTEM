CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"accountId" text NOT NULL,
	"providerId" text NOT NULL,
	"userId" text NOT NULL,
	"accessToken" text,
	"refreshToken" text,
	"idToken" text,
	"accessTokenExpiresAt" timestamp,
	"refreshTokenExpiresAt" timestamp,
	"scope" text,
	"password" text,
	"createdAt" timestamp NOT NULL,
	"updatedAt" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auditLog" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"action" varchar(100) NOT NULL,
	"resourceType" varchar(50) NOT NULL,
	"resourceId" integer,
	"details" text,
	"changesBefore" text,
	"changesAfter" text,
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "calibration" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"equipmentId" integer NOT NULL,
	"calibrationDate" timestamp NOT NULL,
	"nextDueDate" timestamp NOT NULL,
	"calibrationCertificate" varchar(255),
	"certifyingAuthority" varchar(100),
	"status" varchar(50) DEFAULT 'Pending' NOT NULL,
	"notes" text,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "equipment" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"name" varchar(255) NOT NULL,
	"assetTag" varchar(50) NOT NULL,
	"category" varchar(100) NOT NULL,
	"serialNumber" varchar(100) NOT NULL,
	"manufacturer" varchar(100) NOT NULL,
	"model" varchar(100) NOT NULL,
	"dateAcquired" timestamp NOT NULL,
	"purchaseCost" numeric(12, 2),
	"location" varchar(255) NOT NULL,
	"status" varchar(50) DEFAULT 'Active' NOT NULL,
	"warrantyExpiryDate" timestamp,
	"description" text,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	CONSTRAINT "equipment_assetTag_unique" UNIQUE("assetTag"),
	CONSTRAINT "equipment_serialNumber_unique" UNIQUE("serialNumber")
);
--> statement-breakpoint
CREATE TABLE "maintenance" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"equipmentId" integer NOT NULL,
	"maintenanceType" varchar(50) NOT NULL,
	"scheduledDate" timestamp NOT NULL,
	"completedDate" timestamp,
	"technician" varchar(100),
	"status" varchar(50) DEFAULT 'Pending' NOT NULL,
	"cost" numeric(12, 2),
	"description" text,
	"nextMaintenanceDate" timestamp,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"title" varchar(255) NOT NULL,
	"message" text NOT NULL,
	"type" varchar(50) NOT NULL,
	"relatedResourceType" varchar(50),
	"relatedResourceId" integer,
	"isRead" boolean DEFAULT false,
	"createdAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "repair" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"equipmentId" integer NOT NULL,
	"reportDate" timestamp NOT NULL,
	"issueDescription" text NOT NULL,
	"repairStatus" varchar(50) DEFAULT 'Reported' NOT NULL,
	"resolutionDescription" text,
	"resolutionDate" timestamp,
	"downtime_hours" integer,
	"repairCost" numeric(12, 2),
	"approvedBy" varchar(100),
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expiresAt" timestamp NOT NULL,
	"token" text NOT NULL,
	"createdAt" timestamp NOT NULL,
	"updatedAt" timestamp NOT NULL,
	"userId" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "spareParts" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"equipmentId" integer,
	"partName" varchar(255) NOT NULL,
	"partCode" varchar(100) NOT NULL,
	"supplier" varchar(100),
	"quantity" integer DEFAULT 0 NOT NULL,
	"reorderLevel" integer DEFAULT 5 NOT NULL,
	"unitCost" numeric(12, 2),
	"lastRestockDate" timestamp,
	"nextSupplierDueDate" timestamp,
	"location" varchar(255),
	"description" text,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	CONSTRAINT "spareParts_partCode_unique" UNIQUE("partCode")
);
--> statement-breakpoint
CREATE TABLE "staffUsers" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"staffId" varchar(50) NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"department" varchar(100),
	"role" varchar(50) DEFAULT 'Operator' NOT NULL,
	"phone" varchar(20),
	"status" varchar(50) DEFAULT 'Active' NOT NULL,
	"createdAt" timestamp DEFAULT now(),
	"updatedAt" timestamp DEFAULT now(),
	CONSTRAINT "staffUsers_userId_unique" UNIQUE("userId"),
	CONSTRAINT "staffUsers_staffId_unique" UNIQUE("staffId")
);
--> statement-breakpoint
CREATE TABLE "usageLog" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"equipmentId" integer NOT NULL,
	"logDate" timestamp NOT NULL,
	"usageHours" numeric(10, 2),
	"operatorName" varchar(100),
	"department" varchar(100),
	"description" text,
	"createdAt" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"emailVerified" boolean NOT NULL,
	"name" text,
	"image" text,
	"createdAt" timestamp NOT NULL,
	"updatedAt" timestamp NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expiresAt" timestamp NOT NULL,
	"createdAt" timestamp,
	"updatedAt" timestamp
);
