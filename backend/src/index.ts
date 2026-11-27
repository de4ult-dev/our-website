import { createApp } from "./app.js";
import { migrate, pool } from "./db/index.js";
import { seedContent } from "./content/store.js";
import { revalidateSite } from "./lib/revalidate.js";
import { env, mailEnabled } from "./env.js";

await migrate();
await seedContent();

const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`API listening on :${env.PORT} (email ${mailEnabled ? "on" : "off"})`);
});

// The website is built without the API, so ask it to load the real content once both are up.
setTimeout(revalidateSite, 15_000).unref();

async function shutdown() {
  server.close();
  await pool.end();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
