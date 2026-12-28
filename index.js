import express from "express"
import { MongoClient, ObjectId } from 'mongodb';
import cors from "cors"
import 'dotenv/config'
import { jwtVerify, createRemoteJWKSet } from "jose";


const app = express()
const PORT = process.env.PORT || 8000
app.use(cors())
app.use(express.json())

const client = new MongoClient(process.env.DB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}


const mongoClient = await connectToMongoDB()

const db = mongoClient.db("salon-book")

app.listen(PORT, () =>{
    console.log(`server is running at ${PORT}`)
})