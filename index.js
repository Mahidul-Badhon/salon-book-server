import express from "express";
import { MongoClient } from "mongodb";
import cors from "cors";
import "dotenv/config";

import serviceRoutes from "./routes/service.routes.js";


const app = express();

const PORT = process.env.PORT || 8000;


app.use(cors());

app.use(express.json());


// MongoDB Client
const client = new MongoClient(process.env.DB_URI);


// Connect to MongoDB
export async function connectToMongoDB() {

    try {

        await client.connect();

        console.log("You successfully connected to MongoDB!");

        return client;

    } catch (err) {

        console.dir(err);

        throw err;

    }

}


const mongoClient = await connectToMongoDB();

const db = mongoClient.db("salon-book");


// Root Route
app.get("/", (req, res) => {

    res.send("SalonBook Server is running!");

});


// Service Routes
app.use("/services", serviceRoutes(db));



// Start Server
app.listen(PORT, () => {

    console.log(`Server is running at ${PORT}`);

});