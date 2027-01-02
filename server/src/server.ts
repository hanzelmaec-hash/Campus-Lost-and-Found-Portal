
import "dotenv/config";
import fs from "fs";
import express from "express";
import cors from "cors";
import { db } from "./config/database";
import itemRoutes from "./routes/item.routes";
import claimRoutes from "./routes/claim.routes";
import { notFound, errorHandler } from "./middleware/error.middleware";
import dashboardRoutes from "./routes/dashboard.routes";
import returnReportRoutes from "./routes/returnReport.routes";


console.log("Folder:", process.cwd());
console.log(".env exists:", fs.existsSync(".env"));
console.log("DB_NAME:", process.env.DB_NAME);

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Item API routes
app.use("/api/items", itemRoutes);

// Claim API routes
app.use("/api/claims", claimRoutes);
app.use("/api/return-reports", returnReportRoutes);

// Dashboard API routes
app.use("/api/dashboard", dashboardRoutes);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Campus Lost & Found API is running!"
    });
});

// Handle unknown routes
app.use(notFound);

// Centralized error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
    try {
        const connection = await db.getConnection();

        console.log("MySQL Database Connected!");

        connection.release();

        const PORT = Number(process.env.PORT) || 5000;

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
    }
};

startServer();
