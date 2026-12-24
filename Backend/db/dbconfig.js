const { MongoClient}=require("mongodb");
// let url = ""

const client = new MongoClient(process.env.MONGO_URL || "mongodb://127.0.0.1:27017" )
async function connectDB(){
    await client.connect();
    console.log("monogDb is Connected Successfully");
    const db = client.db("text_db");
    return db
}
module.exports={connectDB};