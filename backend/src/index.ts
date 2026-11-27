import { createApp } from "./app.js";
import { migrate, pool } from "./db/index.js";
import { env, mailEnabled } from "./env.js";

await migrate();

const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`API listening on :${env.PORT} (email ${mailEnabled ? "on" : "off"})`);
});

async function shutdown() {
  server.close();
  await pool.end();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
