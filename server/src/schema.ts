import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Whole-collection state documents, mirroring the original app's
// /api/state contract (keys: users, houses, bills, incomes,
// expenseRequests, categories, auditLogs, cashSettlements, systemConfig,
// announcements, bankBalanceEntries). Each row holds one collection as
// JSON so cross-collection handlers keep their original semantics.
export const appState = sqliteTable("app_state", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
