-- CreateTable
CREATE TABLE "Theme" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "authorId" TEXT NOT NULL,
    "colors" TEXT NOT NULL,
    "fonts" TEXT,
    "preview" TEXT,
    "price" INTEGER NOT NULL DEFAULT 0,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "downloads" INTEGER NOT NULL DEFAULT 0,
    "rating" REAL NOT NULL DEFAULT 0,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Theme_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ThemePurchase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "themeId" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ThemePurchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ThemePurchase_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "imageUrl" TEXT,
    "displayName" TEXT,
    "bio" TEXT,
    "customStatus" TEXT,
    "status" TEXT NOT NULL DEFAULT 'offline',
    "themeColor" TEXT,
    "bannerUrl" TEXT,
    "location" TEXT,
    "socialLinks" TEXT,
    "privacyLevel" TEXT NOT NULL DEFAULT 'FRIENDS_ONLY',
    "isFounder" BOOLEAN NOT NULL DEFAULT false,
    "isEarlySupporter" BOOLEAN NOT NULL DEFAULT false,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "premiumTier" TEXT,
    "premiumExpiry" DATETIME,
    "storageUsed" INTEGER NOT NULL DEFAULT 0,
    "storageLimit" INTEGER NOT NULL DEFAULT 2048,
    "badges" TEXT,
    "steamUrl" TEXT,
    "spotifyUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("bannerUrl", "bio", "createdAt", "customStatus", "displayName", "email", "id", "imageUrl", "isEarlySupporter", "isFounder", "isPremium", "location", "password", "privacyLevel", "socialLinks", "spotifyUrl", "status", "steamUrl", "themeColor", "updatedAt", "username") SELECT "bannerUrl", "bio", "createdAt", "customStatus", "displayName", "email", "id", "imageUrl", "isEarlySupporter", "isFounder", "isPremium", "location", "password", "privacyLevel", "socialLinks", "spotifyUrl", "status", "steamUrl", "themeColor", "updatedAt", "username" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Theme_authorId_idx" ON "Theme"("authorId");

-- CreateIndex
CREATE INDEX "ThemePurchase_userId_idx" ON "ThemePurchase"("userId");

-- CreateIndex
CREATE INDEX "ThemePurchase_themeId_idx" ON "ThemePurchase"("themeId");

-- CreateIndex
CREATE UNIQUE INDEX "ThemePurchase_userId_themeId_key" ON "ThemePurchase"("userId", "themeId");
