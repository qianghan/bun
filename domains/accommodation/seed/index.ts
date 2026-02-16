// Seed database entry point
// Currently data is served in-memory from data.ts.
// This module is reserved for when bun:sqlite is used directly.

export function seedDatabase() {
  // Data is already available in-memory via imports from ./data.ts
  // When using bun:sqlite, this function would insert data into SQLite tables.
  console.log("Database seed: using in-memory data");
}
