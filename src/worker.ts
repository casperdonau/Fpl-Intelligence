import { initDb, closeDb } from "./db.js";
import { refreshAll } from "./collectors.js";

const started=Date.now();
try {
  await initDb();
  const result=await refreshAll();
  console.log(JSON.stringify({job:"hourly-refresh",result,elapsedMs:Date.now()-started}));
  if(!result.ok) process.exitCode=1;
} catch(error) {
  console.error("Hourly refresh failed",error);
  process.exitCode=1;
} finally {
  await closeDb();
}
