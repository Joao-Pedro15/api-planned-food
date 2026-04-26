-- CreateTable
CREATE TABLE "water_goals" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nutritionPlanId" TEXT NOT NULL,
    "dailyGoalMl" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "water_goals_nutritionPlanId_fkey" FOREIGN KEY ("nutritionPlanId") REFERENCES "nutrition_plans" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "water_intakes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "waterGoalId" TEXT NOT NULL,
    "amountMl" REAL NOT NULL,
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "water_intakes_waterGoalId_fkey" FOREIGN KEY ("waterGoalId") REFERENCES "water_goals" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "water_goals_nutritionPlanId_key" ON "water_goals"("nutritionPlanId");
