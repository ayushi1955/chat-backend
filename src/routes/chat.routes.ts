
import { Router } from "express";

import { createChat } from "../controllers/chat.controller";

import {
    sendMessageController,
    getMessagesController,
    markMessageAsReadController,
    updateLastSeenController,
    editMessageController,
    deleteMessageController
} from "../controllers/message.controller";

const router = Router();

// Create a new 1-to-1 chat
router.post("/create", createChat);

// Send a message
router.post("/:chatId/message/send", sendMessageController);

// Get chat messages
router.get("/:chatId/messages", getMessagesController);

// Read chat messages
router.post("/:chatId/message/:messageId/read", markMessageAsReadController);

// update last seen
router.post("/:chatId/lastseen", updateLastSeenController);

// edit chat
router.put("/:chatId/message/:messageId/edit", editMessageController);

// delete chat
router.delete("/:chatId/message/:messageId", deleteMessageController);

export default router;
