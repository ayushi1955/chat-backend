
import { Request, Response } from "express";
import { createOrGetChat } from "../services/chat.service";

export const createChat = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { userAId, userBId } = req.body;

        // Validate input
        if (
            !Number.isSafeInteger(userAId) ||
            !Number.isSafeInteger(userBId) ||
            userAId <= 0 ||
            userBId <= 0
        ) {
            res.status(400).json({
                success: false,
                message: "Valid userAId and userBId are required"
            });
            return;
        }

        const result = await createOrGetChat(userAId, userBId);

        res.status(result.created ? 201 : 200).json({
            success: true,
            message: result.created
                ? "Chat created successfully"
                : "Existing chat found",
            chatId: result.chatId
        });

    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Internal server error";

        const statusCode =
            message.includes("do not exist") ||
            message.includes("themselves")
                ? 400
                : 500;

        res.status(statusCode).json({
            success: false,
            message
        });
    }
};
