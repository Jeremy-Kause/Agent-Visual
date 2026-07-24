/*
  Warnings:

  - The primary key for the `RegistryTool` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `RegistryTool` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.

*/
-- CreateTable
CREATE TABLE "FlowTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "nodes" TEXT NOT NULL,
    "edges" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_RegistryTool" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "command" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_RegistryTool" ("command", "createdAt", "id", "name", "type") SELECT "command", "createdAt", "id", "name", "type" FROM "RegistryTool";
DROP TABLE "RegistryTool";
ALTER TABLE "new_RegistryTool" RENAME TO "RegistryTool";
CREATE UNIQUE INDEX "RegistryTool_name_key" ON "RegistryTool"("name");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
