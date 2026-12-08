
import pool from "../config/database";
import { RowDataPacket, ResultSetHeader } from "mysql2";

interface ChatRow extends RowDataPacket {
  id: number;
}


export const createOrGetChat = async (
  userAId: number,
  userBId: number
): Promise<{ chatId: number; isNew: boolean }> => {
  if (userAId === userBId) {
    throw new Error("Users must be different");
  }

  const firstUserId = Math.min(userAId, userBId);
  const secondUserId = Math.max(userAId, userBId);

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingChats] = await connection.execute<ChatRow[]>(
      `SELECT id FROM chats
       WHERE chat_type = 'private'
       AND participant_one_id = ?
       AND participant_two_id = ?
       LIMIT 1
       FOR UPDATE`,
      [firstUserId, secondUserId]
    );

    if (existingChats.length > 0) {
      await connection.commit();
      return {
        chatId: Number(existingChats[0].id),
        isNew: false
      };
    }

    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO chats
       (chat_type, participant_one_id, participant_two_id)
       VALUES ('private', ?, ?)`,
      [firstUserId, secondUserId]
    );

    const chatId = Number(result.insertId);

    await connection.execute(
      `INSERT INTO chat_members (chat_id, user_id, role)
       VALUES (?, ?, 'member'), (?, ?, 'member')`,
      [chatId, firstUserId, chatId, secondUserId]
    );

    await connection.commit();

    return { chatId, isNew: true };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

