const { MongoClient } = require('mongodb');

async function run() {
  const client = new MongoClient("mongodb://127.0.0.1:27017");
  await client.connect();
  const db = client.db("passwordManager");
  const col = db.collection("passwords");
  const docs = await col.find().toArray();
  console.log(docs);
  client.close();
}

run();
