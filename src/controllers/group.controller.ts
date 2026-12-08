
import { Request, Response } from "express";
import { createGroup, addGroupMembers, removeGroupMember, getGroupDetails } from "../services/group.service";

export const createGroupController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {
        const { groupName, createdBy, memberIds } = req.body;

        // Validate group name
        if (
            typeof groupName !== "string" ||
            groupName.trim().length === 0 ||
            groupName.trim().length > 150
        ) {
            res.status(400).json({
                success: false,
                message: "Group name must be between 1 and 150 characters"
            });
            return;
        }

        // Validate creator ID
        if (
            !Number.isSafeInteger(createdBy) ||
            createdBy <= 0
        ) {
            res.status(400).json({
                success: false,
                message: "Valid createdBy user ID is required"
            });
            return;
        }

        // Validate member IDs
        if (
            !Array.isArray(memberIds) ||
            memberIds.some(
                (id: unknown) =>
                    typeof id !== "number" ||
                    !Number.isSafeInteger(id) ||
                    id <= 0
            )
        ) {
            res.status(400).json({
                success: false,
                message: "memberIds must be an array of valid user IDs"
            });
            return;
        }

        const result = await createGroup(
            groupName,
            createdBy,
            memberIds
        );

        res.status(201).json({
            success: true,
            message: "Group created successfully",
            data: result
        });

    } catch (error) {

        const errorMessage =
            error instanceof Error
                ? error.message
                : "Something went wrong";

        if (errorMessage.includes("User(s) not found")) {
            res.status(404).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        console.error("Create group error:", error);

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
};



export const addGroupMembersController = async (
    req: Request,
    res: Response
): Promise<void> => {

    try {
        const chatId = Number(req.params.chatId);
        const { adminId, memberIds } = req.body;

        if (!Number.isSafeInteger(chatId) || chatId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid chat ID"
            });
            return;
        }

        if (!Number.isSafeInteger(adminId) || adminId <= 0) {
            res.status(400).json({
                success: false,
                message: "Valid adminId is required"
            });
            return;
        }

        if (
            !Array.isArray(memberIds) ||
            memberIds.length === 0 ||
            memberIds.some(
                (id: unknown) =>
                    typeof id !== "number" ||
                    !Number.isSafeInteger(id) ||
                    id <= 0
            )
        ) {
            res.status(400).json({
                success: false,
                message: "memberIds must contain valid user IDs"
            });
            return;
        }

        const addedMembers = await addGroupMembers(
            chatId,
            adminId,
            memberIds
        );

        res.status(200).json({
            success: true,
            message: "Group members added successfully",
            data: {
                chatId,
                addedMembers
            }
        });

    } catch (error) {

        const errorMessage =
            error instanceof Error
                ? error.message
                : "Something went wrong";

        if (errorMessage === "Group chat not found") {
            res.status(404).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        if (
            errorMessage === "Only group admins can add members"
        ) {
            res.status(403).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        if (errorMessage.includes("User(s) not found")) {
            res.status(404).json({
                success: false,
                message: errorMessage
            });
            return;
        }

        console.error("Add group members error:", error);

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
};



export const removeGroupMemberController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const chatId = Number(req.params.chatId);
    const userId = Number(req.params.userId);
    const adminId = Number(req.body.adminId);

    if (
      !Number.isSafeInteger(chatId) || chatId <= 0 ||
      !Number.isSafeInteger(userId) || userId <= 0 ||
      !Number.isSafeInteger(adminId) || adminId <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Valid chatId, userId and adminId are required"
      });
      return;
    }

    await removeGroupMember(chatId, adminId, userId);

    res.status(200).json({
      success: true,
      message: "Group member removed successfully"
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";

    const status =
      message === "Only group admins can remove members" ? 403 :
      message === "Group chat not found" ||
      message === "User is not a member of this group" ? 404 :
      message === "Cannot remove the last group admin" ? 400 : 500;

    res.status(status).json({
      success: false,
      message
    });
  }
};



export const getGroupDetailsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const chatId = Number(req.params.chatId);

    if (!Number.isSafeInteger(chatId) || chatId <= 0) {
      res.status(400).json({
        success: false,
        message: "Valid chatId is required"
      });
      return;
    }

    const group = await getGroupDetails(chatId);

    res.status(200).json({
      success: true,
      data: group
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";

    res.status(message === "Group chat not found" ? 404 : 500).json({
      success: false,
      message
    });
  }
};
