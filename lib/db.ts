import { Pool } from 'pg';
export const db = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 15000,
  idleTimeoutMillis: 10000, enableChannelBinding: true
}) : null;
db?.on('error', () => console.error('A conexão ociosa com o PostgreSQL foi encerrada.'));
