import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  // Say which database this is (host and name only, never the password), so it can be compared with the
  // one the deployed app uses.
  const u = new URL(url);
  console.log(`Database: ${u.hostname}:${u.port || "5432"}${u.pathname}`);

  const sql = postgres(url, { max: 1, prepare: process.env.DATABASE_PREPARE !== "false" });
  await migrate(drizzle(sql), { migrationsFolder: "./drizzle" });

  // Check the result instead of trusting the message.
  const [applied] = await sql`select count(*)::int as n from drizzle.__drizzle_migrations`;
  const col = await sql`
    select 1 from information_schema.columns
    where table_name = 'invoices' and column_name = 'invitation_id'`;
  console.log(`Migrations recorded: ${applied.n}`);
  console.log(`invoices.invitation_id: ${col.length > 0 ? "EXISTS" : "MISSING"}`);
  await sql.end();
  if (col.length === 0) throw new Error("The migration ran but invoices.invitation_id is still missing in this database.");
  console.log("Migrations applied.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
