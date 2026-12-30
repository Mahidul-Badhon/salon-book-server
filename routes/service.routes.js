import express from "express";
import { ObjectId } from "mongodb";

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

    // Get individual service by ID
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid service ID.",
            });
        }

        const service = await servicesCollection.findOne({
            _id: new ObjectId(id),
            status: "active",
        });

        // Check whether the service exists
        if (!service) {
            return res.status(404).json({
                message: "Service not found or unavailable.",
            });
        }

        res.status(200).json(service);

    } catch (error) {
        console.error("Failed to fetch service:", error);

        res.status(500).json({
            message: "Failed to fetch service details.",
        });
    }
});


    return router;

};

export default serviceRoutes;