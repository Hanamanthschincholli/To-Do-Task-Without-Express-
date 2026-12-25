const { MongoClient } = require("mongodb");

const mongoUrl = process.env.MONGO_URL;

if (!mongoUrl) {
    throw new Error("MONGO_URL environment variable is missing!");
}

const client = new MongoClient(mongoUrl);

async function connectDB() {
    await client.connect();

    console.log("MongoDB Connected Successfully");

    const db = client.db("text_db");
    return db;
}

module.exports = { connectDB };