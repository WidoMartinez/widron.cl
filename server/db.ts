import Database from 'better-sqlite3';

const db = new Database('media.db', { verbose: console.log });

// Crear tabla de medios si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    src TEXT NOT NULL,
    alt TEXT NOT NULL,
    type TEXT NOT NULL,
    videoUrl TEXT,
    span TEXT DEFAULT 'col-span-1 row-span-1',
    sortOrder INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Asegurarse de que la columna exista si la tabla ya fue creada
try {
  db.exec('ALTER TABLE media ADD COLUMN sortOrder INTEGER DEFAULT 0');
} catch (e) {
  // Ya existe
}

export default db;
