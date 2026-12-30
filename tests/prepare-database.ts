import { connect } from "../db/connect.mjs";
import { migrate } from "../db/migrate.mjs";

export default async function prepareDatabase() {
  const { DATABASE_URL, TEST_DATABASE_URL } = process.env;
  if (!TEST_DATABASE_URL || TEST_DATABASE_URL === DATABASE_URL) {
    throw new Error("Set TEST_DATABASE_URL to a separate database. The tests empty it.");
  }
  const client = await connect(TEST_DATABASE_URL);
  await migrate(client);
  await client.end();
}
