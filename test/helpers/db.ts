import { db } from '../../src/data/db'

export async function resetDb() {
  localStorage.clear()
  await Promise.all(db.tables.map((table) => table.clear()))
}
