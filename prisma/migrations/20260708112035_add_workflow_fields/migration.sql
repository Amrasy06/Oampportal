-- CreateTable
CREATE TABLE "tbl_package_plans" (
    "PlanID" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "PlanName" TEXT NOT NULL,
    "PriceMonthly" REAL NOT NULL,
    "ContractDuration" INTEGER NOT NULL,
    "SpeedUpDown" TEXT NOT NULL,
    "Description" TEXT
);

-- CreateTable
CREATE TABLE "tbl_development" (
    "BuildingID" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "BuildingName" TEXT NOT NULL,
    "TotalBlocks" INTEGER NOT NULL,
    "NumberOfFloors" INTEGER NOT NULL,
    "Address" TEXT,
    "GeneralNameLayout" TEXT
);

-- CreateTable
CREATE TABLE "tbl_registration" (
    "ID" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "CustomerType" TEXT NOT NULL,
    "ClientName" TEXT NOT NULL,
    "IC_PassportNumber" TEXT NOT NULL,
    "ContactNumber" TEXT NOT NULL,
    "EmailAddress" TEXT,
    "UnitNumber" TEXT,
    "FloorNumber" TEXT,
    "BlockNumber" TEXT,
    "BuildingID" INTEGER,
    "PlanID" INTEGER NOT NULL,
    "IC_Upload_Link" TEXT,
    "Bill_Upload_Link" TEXT,
    CONSTRAINT "tbl_registration_BuildingID_fkey" FOREIGN KEY ("BuildingID") REFERENCES "tbl_development" ("BuildingID") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "tbl_registration_PlanID_fkey" FOREIGN KEY ("PlanID") REFERENCES "tbl_package_plans" ("PlanID") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tbl_schedule" (
    "InstallationID" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "RegistrationID" INTEGER NOT NULL,
    "ScheduledDate" DATETIME,
    "PPPOE_Username" TEXT,
    "PPPOE_Password" TEXT,
    "VLAN_ID" INTEGER,
    "InstallationStatus" TEXT NOT NULL DEFAULT 'Pending Installation',
    "FiberReady" TEXT,
    "FiberDropPhoto" TEXT,
    "ONUSerialNumber" TEXT,
    "ONUBehaviorPhoto" TEXT,
    "ONUSerialPhoto" TEXT,
    "RouterSerialNumber" TEXT,
    "BroadbandSetupPhoto" TEXT,
    "RouterSerialPhoto" TEXT,
    CONSTRAINT "tbl_schedule_RegistrationID_fkey" FOREIGN KEY ("RegistrationID") REFERENCES "tbl_registration" ("ID") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_package_plans_PlanName_key" ON "tbl_package_plans"("PlanName");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_registration_IC_PassportNumber_key" ON "tbl_registration"("IC_PassportNumber");
