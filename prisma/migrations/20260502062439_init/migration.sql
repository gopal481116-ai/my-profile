-- CreateTable
CREATE TABLE "Trade" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "prevSymbol" TEXT,
    "prevQuantity" INTEGER,
    "prevBuyRate" REAL,
    "prevBuyValue" REAL,
    "prevSellRate" REAL,
    "prevSellValue" REAL,
    "prevRealizedPnL" REAL,
    "symbol" TEXT,
    "quantity" INTEGER,
    "buyRate" REAL,
    "buyValue" REAL,
    "sellRate" REAL,
    "sellValue" REAL,
    "adjustedPnL" REAL,
    "realizedPnL" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
