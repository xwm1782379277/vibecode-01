-- CreateTable
CREATE TABLE "VaultSource" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "repoUrl" TEXT NOT NULL,
    "branch" TEXT NOT NULL DEFAULT 'main',
    "rootPath" TEXT NOT NULL DEFAULT '',
    "config" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "VaultFile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vaultId" INTEGER NOT NULL,
    "path" TEXT NOT NULL,
    "sha" TEXT,
    "contentHash" TEXT NOT NULL,
    "rawContent" TEXT NOT NULL,
    "lastModified" DATETIME,
    "syncedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VaultFile_vaultId_fkey" FOREIGN KEY ("vaultId") REFERENCES "VaultSource" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Note" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vaultId" INTEGER NOT NULL,
    "fileId" INTEGER NOT NULL,
    "path" TEXT NOT NULL,
    "folder" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "noteType" TEXT NOT NULL,
    "frontmatterJson" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "tagsJson" TEXT NOT NULL,
    "headingsJson" TEXT NOT NULL,
    "tasksJson" TEXT NOT NULL,
    "createdValue" TEXT,
    "updatedValue" TEXT,
    "contentHash" TEXT NOT NULL,
    "syncedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Note_vaultId_fkey" FOREIGN KEY ("vaultId") REFERENCES "VaultSource" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Note_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "VaultFile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "NoteLink" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vaultId" INTEGER NOT NULL,
    "fromNoteId" INTEGER NOT NULL,
    "toNoteId" INTEGER,
    "rawTarget" TEXT NOT NULL,
    "displayText" TEXT,
    "resolvedPath" TEXT,
    "linkType" TEXT NOT NULL DEFAULT 'wikilink',
    CONSTRAINT "NoteLink_fromNoteId_fkey" FOREIGN KEY ("fromNoteId") REFERENCES "Note" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "NoteLink_toNoteId_fkey" FOREIGN KEY ("toNoteId") REFERENCES "Note" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SyncRun" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vaultId" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME,
    "changedFiles" INTEGER NOT NULL DEFAULT 0,
    "warningsJson" TEXT NOT NULL DEFAULT '[]',
    CONSTRAINT "SyncRun_vaultId_fkey" FOREIGN KEY ("vaultId") REFERENCES "VaultSource" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "VaultFile_vaultId_path_key" ON "VaultFile"("vaultId", "path");

-- CreateIndex
CREATE UNIQUE INDEX "Note_fileId_key" ON "Note"("fileId");

-- CreateIndex
CREATE UNIQUE INDEX "Note_vaultId_path_key" ON "Note"("vaultId", "path");
