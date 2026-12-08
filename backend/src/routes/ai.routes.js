import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { generateSummary, explainConcept, createChat, sendChatMessage, getDocumentChats, getChatById, deleteChat } from "../controllers/ai.controller.js";

const router = express.Router();

router.post(
    "/documents/:documentId/summary",
    protect,
    generateSummary
);

router.post(
    "/documents/:documentId/explain",
    protect,
    explainConcept
);

router.post(
    "/documents/:documentId/chats",
    protect,
    createChat
);

router.post(
    "/documents/:documentId/chats/:chatId/messages",
    protect,
    sendChatMessage
);

router.get(
    "/documents/:documentId/chats",
    protect,
    getDocumentChats
);

router.get(
    "/chats/:chatId",
    protect,
    getChatById
);

router.delete(
    "/chats/:chatId",
    protect,
    deleteChat
);

export default router;
