import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import { runIngest } from "../src/lib/ingest/pipeline";
import { CONNECTORS } from "../src/lib/ingest/connectors";

// Usage: npm run ingest -- dummyjson --limit 10      (connectors: dummyjson, jsonplaceholder, courtlistener)
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--"));
const li = args.indexOf("--limit"); const limit = li > -1 ? Number(args[li + 1]) : 10;
const qi = args.indexOf("--query"); const query = qi > -1 ? args[qi + 1] : undefined;
if (!id || !CONNECTORS[id]) { console.error(`Usage: npm run ingest -- <${Object.keys(CONNECTORS).join("|")}> [--limit 10] [--query "text"]`); process.exit(1); }
runIngest(id, { limit, query, runBy: "cli" }).then((s) => {
  console.log(JSON.stringify(s, null, 2));
  process.exit(s.status === "failed" ? 1 : 0);
});
