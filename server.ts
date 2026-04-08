/**
 * server.ts — Custom Next.js server with cron scheduler.
 *
 * This replaces `next start` / `next dev` as the entry point.
 * It starts Next.js AND runs the 12-hour job sync cron.
 *
 * Usage:
 *   npm run server        (production)
 *   npm run server:dev    (development)
 *
 * Based on Next.js 16 custom server pattern from docs.
 */

import { createServer } from 'http';
import next from 'next';
import { startScheduler } from './lib/scheduler';

const port = parseInt(process.env.PORT || '3000', 10);
const dev = process.env.NODE_ENV !== 'production';

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    handle(req, res);
  }).listen(port, () => {
    console.log(`\n🤖 Remote IT Job Hunter Agent`);
    console.log(`   Next.js ${dev ? 'dev' : 'prod'} server → http://localhost:${port}`);
    console.log(`   Cron scheduler: every 12 hours (08:00 and 20:00)`);
    console.log(`   Initial sync will run in 5 seconds...\n`);

    // Start the 12-hour cron job
    startScheduler();
  });
});
