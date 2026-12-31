import { jwtVerify, createRemoteJWKSet } from "jose";
import { ObjectId } from "mongodb";

// Verify authenticated user
export const verifyToken = (db) => {

    const authUrl = process.env.BETTER_AUTH_URL;

    const JWKS = createRemoteJWKSet(
        new URL(`${authUrl}/api/auth/jwks`)
    );

    const usersCollection = db.collection("users");

    return async (req, res, next) => {

        const authorization = req.headers.authorization;

        // Check if the request contains a token
        if (!authorization?.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication required.",
            });
        }

        const token = authorization.split(" ")[1];

        let userId;

        // Verify JWT token
        try {
            const { payload } = await jwtVerify(token, JWKS, {
                issuer: authUrl,
                audience: "salon-book-api",
                requiredClaims: ["exp", "sub"],
            });

            userId = payload.sub;

            if (!userId) {
                return res.status(401).json({
                    message: "Invalid authentication token.",
                });
            }

        } catch {
            return res.status(401).json({
                message: "Invalid or expired authentication token.",
            });
        }

        try {
            // Support MongoDB ObjectId and string user IDs
            const possibleIds = [userId];

            if (ObjectId.isValid(userId)) {
                possibleIds.push(new ObjectId(userId));
            }

            const user = await usersCollection.findOne({
                _id: { $in: possibleIds },
            });

            if (!user) {
                return res.status(401).json({
                    message: "User not found.",
                });
            }

            // Prevent blocked users from accessing protected APIs
            if (user.isBlocked) {
                return res.status(403).json({
                    message: "Your account has been blocked.",
                });
            }

            // Make authenticated user available to the next middleware
            req.user = user;

            next();

        } catch (error) {
            console.error("User verification failed:", error);

            res.status(500).json({
                message: "Failed to verify user.",
            });
        }
    };
};

// Verify administrator role
export const verifyAdmin = (req, res, next) => {

    if (req.user?.role !== "admin") {
        return res.status(403).json({
            message: "Only administrators can perform this action.",
        });
    }

    next();
};