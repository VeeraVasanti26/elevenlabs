// lib/mongodb.js
import { MongoClient } from "mongodb";

let cachedClient = null;

export async function connectToDatabase(uri) {
  if (!uri) throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
  if (cachedClient) return cachedClient;
  const client = new MongoClient(uri, {});

  await client.connect();
  cachedClient = client;
  return client;
}
