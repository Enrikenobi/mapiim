import { PGlite } from '@electric-sql/pglite';
import { postgis } from '@electric-sql/pglite-postgis';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const db = await PGlite.create('./.banco-local', { extensions: { postgis } });
const server = new PGLiteSocketServer({ db, port: 55432, maxConnections: 12, host: '127.0.0.1' });
await server.start();
console.log('Banco local em 127.0.0.1:55432');
process.once('SIGINT', async () => {
  await server.stop();
  await db.close();
});
