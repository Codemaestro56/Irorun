import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { MeiliSearch } from "meilisearch";

async function main() {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const meili = new MeiliSearch({ host: process.env.MEILI_HOST!, apiKey: process.env.MEILI_MASTER_KEY });
  const idx = meili.index("judgments");
  await idx.updateSettings({
    searchableAttributes: ["title", "citation", "judge", "subject", "headnote", "body"],
    filterableAttributes: ["court", "year", "subject", "judge"],
    sortableAttributes: ["year"],
  });
  const { data, error } = await db.from("judgments").select("id,title,citation,court,year,judge,subject,headnote,body");
  if (error) throw error;
  await idx.addDocuments(data ?? []);
  console.log(`Indexed ${data?.length ?? 0} judgments`);
}
main().catch((e) => { console.error(e); process.exit(1); });
