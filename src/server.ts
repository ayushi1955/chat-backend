import dotenv from "dotenv";
import app from "./app";
import { connectDB } from "./config/database";
import { verifyFirebase } from "./config/firebase";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
    try {
        await connectDB();
        await verifyFirebase();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();