import { Router } from "express";
import {
  createGroup,
  deleteGroup,
  getGroups,
  getMessages,
  joinGroup,
  leaveGroup,
  sendMessage,
  uploadImage,
} from "./group.controller.js";
import { authMiddleware } from "../../middlewares/authMiddleware.js";
import { validate } from "../../middlewares/validate.js";
import {
  createGroupSchema,
  sendMessageSchema,
  uploadImageSchema,
} from "../../validators/group.js";

const router = Router();

// Every group action requires a logged-in user.
router.use(authMiddleware);

router.get("/", getGroups);
router.post("/", validate(createGroupSchema), createGroup);
router.post("/upload", validate(uploadImageSchema), uploadImage);

router.get("/:id/messages", getMessages);
router.post("/:id/messages", validate(sendMessageSchema), sendMessage);

router.post("/:id/join", joinGroup);
router.post("/:id/leave", leaveGroup);
router.delete("/:id", deleteGroup);

export default router;
