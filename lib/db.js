import { Pool, types } from "pg";

// Las columnas DATE se dejan como texto "AAAA-MM-DD". Por defecto pg las pasa a
// Date en la zona horaria del servidor, y el día se corre en otras zonas.
types.setTypeParser(types.builtins.DATE, (value) => value);

const globalForPg = globalThis;

const pool =
  globalForPg.pgPool ??
  new Pool({ connectionString: process.env.DATABASE_URL });

if (process.env.NODE_ENV !== "production") globalForPg.pgPool = pool;

export default pool;
