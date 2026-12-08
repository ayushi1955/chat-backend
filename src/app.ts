
import express from "express";
import cors from "cors";

import chatRoutes from "./routes/chat.routes";
import userRoutes from "./routes/user.routes";
import groupRoutes from "./routes/group.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Chat Backend API is running!"
    });
});

app.use("/chat", chatRoutes);
app.use("/user", userRoutes);
app.use("/chat", groupRoutes);

export default app;
