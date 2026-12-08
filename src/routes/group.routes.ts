
import { Router } from "express";
import {
  createGroupController,
  addGroupMembersController,
  removeGroupMemberController,
  getGroupDetailsController
} from "../controllers/group.controller";

const router = Router();

router.post("/group/create", createGroupController);
router.post("/:chatId/members", addGroupMembersController);
router.delete("/:chatId/members/:userId", removeGroupMemberController);
router.get("/:chatId/details", getGroupDetailsController);

export default router;
