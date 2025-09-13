// scripts/seed.js
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Please set MONGODB_URI in environment.");
  process.exit(1);
}

const client = new MongoClient(uri);

async function main() {
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || "tts_db");
    const col = db.collection(process.env.MONGODB_COLLECTION || "audio_urls");

    // Remove old seeded records for idempotency
    await col.deleteMany({ __seed: true });

    // ✅ Use URLs from your public/audio folder
    const englishUrl = "http://localhost:3000/audio/english.mp3";
    const arabicUrl  = "http://localhost:3000/audio/arabic.mp3";

    const docs = [
      { language: "english", url: englishUrl, __seed: true },
      { language: "arabic",  url: arabicUrl,  __seed: true }
    ];

    const r = await col.insertMany(docs);
    console.log("Inserted seed docs:", r.insertedCount);
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main();
