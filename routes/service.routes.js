import express from "express";

const serviceRoutes = (db) => {

    const router = express.Router();

    const servicesCollection = db.collection("services");


    // GET all active services
    router.get("/", async (req, res) => {

        try {

            const services = await servicesCollection
                .find({ status: "active" })
                .toArray();

            res.status(200).json(services);

        } catch (error) {

            console.error("Failed to fetch services:", error);

            res.status(500).json({
                message: "Failed to fetch services."
            });

        }

    });


    return router;

};

export default serviceRoutes;