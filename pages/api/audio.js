// pages/api/audio.js
import { MongoClient } from "mongodb";

let client;

async function connectToDatabase() {
  if (!client) {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
  }
  return client;
}

export default async function handler(req, res) {
  try {
    const client = await connectToDatabase();
    const db = client.db(process.env.MONGODB_DB || "tts_db");
    const col = db.collection(process.env.MONGODB_COLLECTION || "audio_urls");

    const docs = await col.find({}).toArray();
    res.status(200).json({ success: true, data: docs });
  } catch (err) {
    console.error("❌ api/audio error:", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}
