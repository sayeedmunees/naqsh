import { DatabaseSync } from "node:sqlite";

// Run the repository's SQL against local SQLite without an Android runtime.
export function connect(path) {
  // Require the app to enable foreign keys on every connection.
  const db = new DatabaseSync(path, { enableForeignKeyConstraints: false });
  return {
    close: () => db.close(),
    execAsync: (sql) => db.exec(sql),
    getFirstAsync: (sql, ...args) => db.prepare(sql).get(...args) ?? null,
    getAllAsync: (sql, ...args) => db.prepare(sql).all(...args),
    runAsync: (sql, ...args) => db.prepare(sql).run(...args),
    async withTransactionAsync(task) {
      db.exec("BEGIN");
      try {
        await task();
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}
