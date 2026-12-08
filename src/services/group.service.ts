
import pool from "../config/database";
import { RowDataPacket, ResultSetHeader } from "mysql2";

interface UserRow extends RowDataPacket {
    id: number;
}

export interface CreateGroupResult {
    chatId: number;
    groupName: string;
    createdBy: number;
    memberIds: number[];
}

export const createGroup = async (
    groupName: string,
    createdBy: number,
    memberIds: number[]
): Promise<CreateGroupResult> => {

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Combine creator and members, removing duplicates
        const allMemberIds = [
            ...new Set([createdBy, ...memberIds])
        ];

        // Validate that all users exist
        const placeholders = allMemberIds.map(() => "?").join(",");

        const [users] = await connection.execute<UserRow[]>(
            `SELECT id FROM users WHERE id IN (${placeholders})`,
            allMemberIds
        );

        const existingIds = new Set(
            users.map(user => Number(user.id))
        );

        const missingIds = allMemberIds.filter(
            id => !existingIds.has(id)
        );

        if (missingIds.length > 0) {
            throw new Error(
                `User(s) not found: ${missingIds.join(", ")}`
            );
        }

        // Create group chat
        const [chatResult] = await connection.execute<ResultSetHeader>(
            `INSERT INTO chats
             (chat_type, group_name, created_by)
             VALUES (?, ?, ?)`,
            ["group", groupName.trim(), createdBy]
        );

        const chatId = chatResult.insertId;

        // Add all members
        for (const userId of allMemberIds) {

            const role = userId === createdBy ? "admin" : "member";

            await connection.execute(
                `INSERT INTO chat_members
                 (chat_id, user_id, role)
                 VALUES (?, ?, ?)`,
                [chatId, userId, role]
            );
        }

        await connection.commit();

        return {
            chatId,
            groupName: groupName.trim(),
            createdBy,
            memberIds: allMemberIds
        };

    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();
    }
};



export const addGroupMembers = async (
    chatId: number,
    adminId: number,
    memberIds: number[]
): Promise<number[]> => {

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Check whether chat exists and is a group
        const [chats] = await connection.execute<RowDataPacket[]>(
            `SELECT id
             FROM chats
             WHERE id = ? AND chat_type = 'group'`,
            [chatId]
        );

        if (chats.length === 0) {
            throw new Error("Group chat not found");
        }

        // Check admin permission
        const [admins] = await connection.execute<RowDataPacket[]>(
            `SELECT id
             FROM chat_members
             WHERE chat_id = ?
             AND user_id = ?
             AND role = 'admin'`,
            [chatId, adminId]
        );

        if (admins.length === 0) {
            throw new Error("Only group admins can add members");
        }

        // Remove duplicate IDs
        const uniqueMemberIds = [...new Set(memberIds)];

        // Validate users exist
        const placeholders = uniqueMemberIds.map(() => "?").join(",");

        const [users] = await connection.execute<UserRow[]>(
            `SELECT id
             FROM users
             WHERE id IN (${placeholders})`,
            uniqueMemberIds
        );

        const existingIds = new Set(
            users.map(user => Number(user.id))
        );

        const missingIds = uniqueMemberIds.filter(
            id => !existingIds.has(id)
        );

        if (missingIds.length > 0) {
            throw new Error(
                `User(s) not found: ${missingIds.join(", ")}`
            );
        }

        // Check existing group members
        const [existingMembers] = await connection.execute<RowDataPacket[]>(
            `SELECT user_id
             FROM chat_members
             WHERE chat_id = ?`,
            [chatId]
        );

        const existingMemberIds = new Set(
            existingMembers.map(
                (member: RowDataPacket) => Number(member.user_id)
            )
        );

        const newMemberIds = uniqueMemberIds.filter(
            id => !existingMemberIds.has(id)
        );

        // Insert new members
        for (const userId of newMemberIds) {
            await connection.execute(
                `INSERT INTO chat_members
                 (chat_id, user_id, role)
                 VALUES (?, ?, 'member')`,
                [chatId, userId]
            );
        }

        await connection.commit();

        return newMemberIds;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};



export const removeGroupMember = async (
  chatId: number,
  adminId: number,
  userId: number
): Promise<void> => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Check whether the group exists
    const [groups] = await connection.execute<RowDataPacket[]>(
      `SELECT id FROM chats WHERE id = ? AND chat_type = 'group'`,
      [chatId]
    );

    if (groups.length === 0) {
      throw new Error("Group chat not found");
    }

    // Check admin permission
    const [admins] = await connection.execute<RowDataPacket[]>(
      `SELECT id FROM chat_members
       WHERE chat_id = ? AND user_id = ? AND role = 'admin'`,
      [chatId, adminId]
    );

    if (admins.length === 0) {
      throw new Error("Only group admins can remove members");
    }

    // Check whether the target user is a member
    const [members] = await connection.execute<RowDataPacket[]>(
      `SELECT id, role FROM chat_members
       WHERE chat_id = ? AND user_id = ?`,
      [chatId, userId]
    );

    if (members.length === 0) {
      throw new Error("User is not a member of this group");
    }

    // Prevent removing the last admin
    if (members[0].role === "admin") {
      const [adminCount] = await connection.execute<RowDataPacket[]>(
        `SELECT id FROM chat_members
         WHERE chat_id = ? AND role = 'admin'`,
        [chatId]
      );

      if (adminCount.length <= 1) {
        throw new Error("Cannot remove the last group admin");
      }
    }

    // Remove member
    await connection.execute(
      `DELETE FROM chat_members
       WHERE chat_id = ? AND user_id = ?`,
      [chatId, userId]
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};



interface GroupDetailsRow extends RowDataPacket {
  id: number;
  group_name: string | null;
  created_by: number | null;
  created_at: Date;
  user_id: number;
  name: string;
  email: string;
  role: "admin" | "member";
}

export const getGroupDetails = async (chatId: number) => {
  const [rows] = await pool.execute<GroupDetailsRow[]>(
    `SELECT
       c.id,
       c.group_name,
       c.created_by,
       c.created_at,
       u.id AS user_id,
       u.name,
       u.email,
       cm.role
     FROM chats c
     LEFT JOIN chat_members cm ON c.id = cm.chat_id
     LEFT JOIN users u ON cm.user_id = u.id
     WHERE c.id = ? AND c.chat_type = 'group'
     ORDER BY cm.joined_at ASC`,
    [chatId]
  );

  if (rows.length === 0) {
    throw new Error("Group chat not found");
  }

  return {
    chatId: rows[0].id,
    groupName: rows[0].group_name,
    createdBy: rows[0].created_by,
    createdAt: rows[0].created_at,
    members: rows
      .filter(row => row.user_id !== null)
      .map(row => ({
        userId: Number(row.user_id),
        name: row.name,
        email: row.email,
        role: row.role
      }))
  };
};



