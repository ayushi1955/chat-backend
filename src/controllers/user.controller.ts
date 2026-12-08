
import { Request, Response } from "express";
import { getUserChats } from "../services/chat.service";

export const getUserChatsController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {
        const userId = Number(req.params.userId);

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
            return;
        }

        const chats = await getUserChats(userId);

        res.status(200).json({
            success: true,
            message: "User chats fetched successfully",
            data: chats
        });

    } catch (error) {

        console.error("Get user chats error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch user chats"
        });
    }
};
