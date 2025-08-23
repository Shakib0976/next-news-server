const express = require('express')
const cors = require('cors')
const app = express()
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config()


// middleware
app.use(express.json());
app.use(cors())




const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@clustershakibwebcraft.lm1t8cs.mongodb.net/?retryWrites=true&w=majority&appName=ClusterShakibWebCraft`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();


        const db = client.db("next-news-project");
        const newsCollection = db.collection("news")



        //  GET all news
        app.get("/news", async (req, res) => {
            const news = await newsCollection.find().toArray();
            res.send(news);
        });

        //  POST new news

        app.post("/news", async (req, res) => {
            try {
                const newCoffee = req.body;
                const result = await newsCollection.insertOne(newCoffee);
                res.status(201).send(result);
            } catch (error) {
                console.error(error);
                res.status(500).send({ message: "Error adding coffee" });
            }
        });


        const { ObjectId } = require("mongodb");

        // GET single coffee
        // GET single news by ID
        app.get("/news/:id", async (req, res) => {
            try {
                const { id } = req.params;

                // Check if valid MongoDB ObjectId
                if (ObjectId.isValid(id)) {
                    const query = { _id: new ObjectId(id) };
                    const newsItem = await newsCollection.findOne(query);

                    if (!newsItem) {
                        return res.status(404).send({ message: "News item not found" });
                    }

                    res.send(newsItem);
                } else {
                    // In case _id was stored as string instead of ObjectId
                    const newsItem = await newsCollection.findOne({ _id: id });
                    if (!newsItem) {
                        return res.status(404).send({ message: "News item not found" });
                    }
                    res.send(newsItem);
                }
            } catch (error) {
                console.error("Error fetching news:", error);
                res.status(500).send({ message: "Server error" });
            }
        });




        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
