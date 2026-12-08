
import pool from "../config/database";
import { RowDataPacket } from "mysql2";
import { firestore } from "../config/firebase";
import {
    FieldValue,
    Timestamp
} from "firebase-admin/firestore";


// MySQL chat member interface
interface ChatMemberRow extends RowDataPacket {
    user_id: number;
}

// Firestore message document structure
interface MessageDocument {
    senderId: number;
    text: string;
    createdAt: Timestamp | null;
}

// Message response structure
export interface ChatMessage {
    messageId: string;
    senderId: number;
    text: string;
    createdAt: string | null;
}

// Get messages response structure
interface GetMessagesResult {
    messages: ChatMessage[];
    nextCursor: string | null;
    hasMore: boolean;
}


// ==========================================
// 1. SEND MESSAGE
// ==========================================

export const sendMessage = async (
    chatId: number,
    senderId: number,
    text: string
): Promise<{ messageId: string }> => {

    // Check whether sender belongs to this chat
    const [members] = await pool.execute<ChatMemberRow[]>(
        `SELECT user_id
         FROM chat_members
         WHERE chat_id = ? AND user_id = ?`,
        [chatId, senderId]
    );

    if (members.length === 0) {
        throw new Error("Chat not found or user is not a member");
    }

    // Save message in Firebase Firestore
    const messagesRef = firestore
        .collection("chats")
        .doc(String(chatId))
        .collection("messages");

    const messageDoc = await messagesRef.add({
        senderId,
        text: text.trim(),
        createdAt: FieldValue.serverTimestamp()
    });

    return {
        messageId: messageDoc.id
    };
};


// ==========================================
// 2. GET MESSAGES WITH PAGINATION
// ==========================================

export const getMessages = async (
    chatId: number,
    userId: number,
    limit: number,
    cursor?: string
): Promise<GetMessagesResult> => {

    // Verify chat membership
    const [members] = await pool.execute<ChatMemberRow[]>(
        `SELECT user_id
         FROM chat_members
         WHERE chat_id = ? AND user_id = ?`,
        [chatId, userId]
    );

    if (members.length === 0) {
        throw new Error("Chat not found or user is not a member");
    }

    // Get messages collection
    const messagesRef = firestore
        .collection("chats")
        .doc(String(chatId))
        .collection("messages");

    // Sort messages by creation time
    let query = messagesRef
        .orderBy("createdAt", "asc")
        .orderBy("__name__", "asc")
        .limit(limit + 1);

    // Apply pagination cursor
    if (cursor) {
        const cursorSnapshot = await messagesRef.doc(cursor).get();

        if (!cursorSnapshot.exists) {
            throw new Error("Invalid pagination cursor");
        }

        query = query.startAfter(cursorSnapshot);
    }

    const snapshot = await query.get();

    // Check whether more messages are available
    const hasMore = snapshot.docs.length > limit;

    // Return only requested number of messages
    const pageDocs = snapshot.docs.slice(0, limit);

    // Format messages
    const messages: ChatMessage[] = pageDocs.map((doc) => {

        const data = doc.data() as MessageDocument;

        return {
            messageId: doc.id,
            senderId: data.senderId,
            text: data.text,
            createdAt: data.createdAt
                ? data.createdAt.toDate().toISOString()
                : null
        };
    });

    return {
        messages,
        nextCursor: hasMore
            ? pageDocs[pageDocs.length - 1].id
            : null,
        hasMore
    };
};



// read message
export const markMessageAsRead = async (
    chatId: number,
    messageId: string,
    userId: number
): Promise<void> => {

    // Check whether user belongs to this chat
    const [members] = await pool.execute<ChatMemberRow[]>(
        `SELECT user_id
         FROM chat_members
         WHERE chat_id = ? AND user_id = ?`,
        [chatId, userId]
    );

    if (members.length === 0) {
        throw new Error("Chat not found or user is not a member");
    }

    // Find the message in Firestore
    const messageRef = firestore
        .collection("chats")
        .doc(String(chatId))
        .collection("messages")
        .doc(messageId);

    const messageSnapshot = await messageRef.get();

    if (!messageSnapshot.exists) {
        throw new Error("Message not found");
    }

    // Save read receipt for this user
    await messageRef
        .collection("readReceipts")
        .doc(String(userId))
        .set({
            userId,
            readAt: FieldValue.serverTimestamp()
        });
};


// last seen

export const updateLastSeen = async (
    chatId: number,
    userId: number,
    messageId: string
): Promise<void> => {

    // Check whether user belongs to this chat
    const [members] = await pool.execute<ChatMemberRow[]>(
        `SELECT user_id
         FROM chat_members
         WHERE chat_id = ? AND user_id = ?`,
        [chatId, userId]
    );

    if (members.length === 0) {
        throw new Error("Chat not found or user is not a member");
    }

    // Verify that the message exists
    const messageRef = firestore
        .collection("chats")
        .doc(String(chatId))
        .collection("messages")
        .doc(messageId);

    const messageSnapshot = await messageRef.get();

    if (!messageSnapshot.exists) {
        throw new Error("Message not found");
    }

    // Update user's last seen information
    await firestore
        .collection("chats")
        .doc(String(chatId))
        .collection("lastSeen")
        .doc(String(userId))
        .set({
            userId,
            lastSeenMessageId: messageId,
            updatedAt: FieldValue.serverTimestamp()
        });
};



export const editMessage = async (
  chatId: number,
  messageId: string,
  userId: number,
  newText: string
): Promise<void> => {
  // Check whether the user belongs to this chat
  const [members] = await pool.execute<ChatMemberRow[]>(
    `SELECT user_id FROM chat_members
     WHERE chat_id = ? AND user_id = ?`,
    [chatId, userId]
  );

  if (members.length === 0) {
    throw new Error("Chat not found or user is not a member");
  }

  const messageRef = firestore
    .collection("chats")
    .doc(String(chatId))
    .collection("messages")
    .doc(messageId);

  const messageDoc = await messageRef.get();

  if (!messageDoc.exists) {
    throw new Error("Message not found");
  }

  const messageData = messageDoc.data();

  if (Number(messageData?.senderId) !== userId) {
    throw new Error("You can edit only your own messages");
  }

  await messageRef.update({
    text: newText.trim(),
    editedAt: FieldValue.serverTimestamp()
  });
};



export const deleteMessage = async (
  chatId: number,
  messageId: string,
  userId: number
): Promise<void> => {
  // Check chat membership
  const [members] = await pool.execute<ChatMemberRow[]>(
    `SELECT user_id FROM chat_members
     WHERE chat_id = ? AND user_id = ?`,
    [chatId, userId]
  );

  if (members.length === 0) {
    throw new Error("Chat not found or user is not a member");
  }

  const messageRef = firestore
    .collection("chats")
    .doc(String(chatId))
    .collection("messages")
    .doc(messageId);

  const messageDoc = await messageRef.get();

  if (!messageDoc.exists) {
    throw new Error("Message not found");
  }

  const messageData = messageDoc.data();

  if (Number(messageData?.senderId) !== userId) {
    throw new Error("You can delete only your own messages");
  }

  // Delete message and its read receipts
  const receipts = await messageRef.collection("readReceipts").get();

  const batch = firestore.batch();

  receipts.docs.forEach(receipt => {
    batch.delete(receipt.ref);
  });

  batch.delete(messageRef);

  await batch.commit();
};
