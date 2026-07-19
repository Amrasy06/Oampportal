-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_tbl_schedule" (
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
    "Urgent" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "tbl_schedule_RegistrationID_fkey" FOREIGN KEY ("RegistrationID") REFERENCES "tbl_registration" ("ID") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_tbl_schedule" ("BroadbandSetupPhoto", "FiberDropPhoto", "FiberReady", "InstallationID", "InstallationStatus", "ONUBehaviorPhoto", "ONUSerialNumber", "ONUSerialPhoto", "PPPOE_Password", "PPPOE_Username", "RegistrationID", "RouterSerialNumber", "RouterSerialPhoto", "ScheduledDate", "VLAN_ID") SELECT "BroadbandSetupPhoto", "FiberDropPhoto", "FiberReady", "InstallationID", "InstallationStatus", "ONUBehaviorPhoto", "ONUSerialNumber", "ONUSerialPhoto", "PPPOE_Password", "PPPOE_Username", "RegistrationID", "RouterSerialNumber", "RouterSerialPhoto", "ScheduledDate", "VLAN_ID" FROM "tbl_schedule";
DROP TABLE "tbl_schedule";
ALTER TABLE "new_tbl_schedule" RENAME TO "tbl_schedule";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
