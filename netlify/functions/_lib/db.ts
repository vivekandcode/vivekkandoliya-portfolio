import { MongoClient, type Db } from "mongodb";

// Cached outside the handler so warm invocations reuse the connection.
let clientPromise: Promise<MongoClient> | undefined;

export async function getDb(): Promise<Db> {
  clientPromise ??= new MongoClient(process.env.MONGODB_URI!).connect();
  const client = await clientPromise;
  const dbName = process.env.MONGODB_DB;
  if (!dbName) throw new Error("MONGODB_DB environment variable is not set");
  return client.db(dbName);
}
