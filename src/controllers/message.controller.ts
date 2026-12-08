
import { Request, Response } from "express";
import {
    sendMessage,
    getMessages,
    markMessageAsRead,
    updateLastSeen,
    editMessage,
    deleteMessage
} from "../services/message.service";



// POST /chat/:chatId/message/send
export const sendMessageController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const chatId = Number(req.params.chatId);
        const { senderId, text } = req.body;

        if (!Number.isSafeInteger(chatId) || chatId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid chat ID"
            });
            return;
        }

        if (!Number.isSafeInteger(senderId) || senderId <= 0) {
            res.status(400).json({
                success: false,
                message: "Valid senderId is required"
            });
            return;
        }

        if (
            typeof text !== "string" ||
            text.trim().length === 0 ||
            text.trim().length > 5000
        ) {
            res.status(400).json({
                success: false,
                message: "Message must be between 1 and 5000 characters"
            });
            return;
        }

        const result = await sendMessage(
            chatId,
            senderId,
            text.trim()
        );

        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: result
        });

    } catch (error) {
        const errorMessage =
            error instanceof Error ? error.message : "Something went wrong";

        if (errorMessage.includes("not a member")) {
            res.status(403).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        console.error("Send message error:", error);

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
};


// GET /chat/:chatId/messages?userId=1&limit=50&cursor=...
export const getMessagesController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const chatId = Number(req.params.chatId);
        const userId = Number(req.query.userId);

        const limitValue = req.query.limit;
        const limit = limitValue === undefined ? 50 : Number(limitValue);

        const cursor =
            typeof req.query.cursor === "string"
                ? req.query.cursor
                : undefined;

        if (!Number.isSafeInteger(chatId) || chatId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid chat ID"
            });
            return;
        }

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            res.status(400).json({
                success: false,
                message: "Valid userId query parameter is required"
            });
            return;
        }

        if (
            !Number.isSafeInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            res.status(400).json({
                success: false,
                message: "Limit must be between 1 and 100"
            });
            return;
        }

        const result = await getMessages(
            chatId,
            userId,
            limit,
            cursor
        );

        res.status(200).json({
            success: true,
            message: "Messages fetched successfully",
            data: result.messages,
            pagination: {
                limit,
                nextCursor: result.nextCursor,
                hasMore: result.hasMore
            }
        });

    } catch (error) {
        const errorMessage =
            error instanceof Error ? error.message : "Something went wrong";

        if (errorMessage.includes("not a member")) {
            res.status(403).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        if (errorMessage.includes("Invalid pagination cursor")) {
            res.status(400).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        console.error("Get messages error:", error);

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
};



export const markMessageAsReadController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const chatId = Number(req.params.chatId);
        const messageId = req.params.messageId;
        const { userId } = req.body;

        if (!Number.isSafeInteger(chatId) || chatId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid chat ID"
            });
            return;
        }

        if (
            typeof messageId !== "string" ||
            messageId.trim().length === 0
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid message ID"
            });
            return;
        }

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            res.status(400).json({
                success: false,
                message: "Valid userId is required"
            });
            return;
        }

        await markMessageAsRead(chatId, messageId, userId);

        res.status(200).json({
            success: true,
            message: "Message marked as read successfully"
        });

    } catch (error) {
        const errorMessage =
            error instanceof Error ? error.message : "Something went wrong";

        if (errorMessage.includes("not a member")) {
            res.status(403).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        if (errorMessage === "Message not found") {
            res.status(404).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        console.error("Mark message read error:", error);

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
};



export const updateLastSeenController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const chatId = Number(req.params.chatId);
        const { userId, messageId } = req.body;

        if (!Number.isSafeInteger(chatId) || chatId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid chat ID"
            });
            return;
        }

        if (!Number.isSafeInteger(userId) || userId <= 0) {
            res.status(400).json({
                success: false,
                message: "Valid userId is required"
            });
            return;
        }

        if (
            typeof messageId !== "string" ||
            messageId.trim().length === 0
        ) {
            res.status(400).json({
                success: false,
                message: "Valid messageId is required"
            });
            return;
        }

        await updateLastSeen(chatId, userId, messageId);

        res.status(200).json({
            success: true,
            message: "Last seen updated successfully"
        });

    } catch (error) {
        const errorMessage =
            error instanceof Error ? error.message : "Something went wrong";

        if (errorMessage.includes("not a member")) {
            res.status(403).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        if (errorMessage === "Message not found") {
            res.status(404).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        console.error("Update last seen error:", error);

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
};


export const editMessageController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const chatId = Number(req.params.chatId);
    const userId = Number(req.body.userId);
    const messageId = req.params.messageId;
    const text = req.body.text;

    if (
      !Number.isSafeInteger(chatId) || chatId <= 0 ||
      !Number.isSafeInteger(userId) || userId <= 0 ||
      !messageId ||
      typeof text !== "string" ||
      text.trim().length === 0
    ) {
      res.status(400).json({
        success: false,
        message: "Valid chatId, messageId, userId and text are required"
      });
      return;
    }

    await editMessage(chatId, messageId, userId, text);

    res.status(200).json({
      success: true,
      message: "Message updated successfully"
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";

    const status =
      message === "You can edit only your own messages" ? 403 :
      message === "Message not found" ||
      message === "Chat not found or user is not a member" ? 404 : 500;

    res.status(status).json({
      success: false,
      message
    });
  }
};



export const deleteMessageController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const chatId = Number(req.params.chatId);
    const userId = Number(req.body.userId);
    const messageId = req.params.messageId;

    if (
      !Number.isSafeInteger(chatId) || chatId <= 0 ||
      !Number.isSafeInteger(userId) || userId <= 0 ||
      !messageId
    ) {
      res.status(400).json({
        success: false,
        message: "Valid chatId, messageId and userId are required"
      });
      return;
    }

    await deleteMessage(chatId, messageId, userId);

    res.status(200).json({
      success: true,
      message: "Message deleted successfully"
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";

    const status =
      message === "You can delete only your own messages" ? 403 :
      message === "Message not found" ||
      message === "Chat not found or user is not a member" ? 404 : 500;

    res.status(status).json({
      success: false,
      message
    });
  }
};
