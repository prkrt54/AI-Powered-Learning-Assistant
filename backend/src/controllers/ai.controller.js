import Document from "../models/document.model.js";
import { generateDocumentSummary } from "../services/summary.service.js";
import { explainDocumentConcept } from "../services/explanation.service.js";
import Chat from "../models/chat.model.js";
import { generateChatResponse } from "../services/chat.service.js";

export const generateSummary = async (req, res) => {
    try {
        const { documentId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(documentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID",
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            user: req.user.id,
        }).select("title extractedText");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        if (!document.extractedText?.trim()) {
            return res.status(400).json({
                success: false,
                message: "No extracted text available for this document",
            });
        }

        const summary = await generateDocumentSummary(
            document.extractedText
        );

        return res.status(200).json({
            success: true,
            message: "Document summary generated successfully",
            summary: {
                documentId: document._id,
                documentTitle: document.title,
                content: summary,
            },
        });
    } catch (error) {
        console.error("Generate summary error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate document summary",
        });
    }
};


export const explainConcept = async (req, res) => {
    try {
        const { documentId } = req.params;
        const { topic } = req.body;

        if (!/^[0-9a-fA-F]{24}$/.test(documentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID",
            });
        }

        if (typeof topic !== "string" || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a topic to explain",
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            user: req.user.id,
        }).select("title extractedText");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        if (!document.extractedText?.trim()) {
            return res.status(400).json({
                success: false,
                message: "No extracted text available",
            });
        }

        const explanation = await explainDocumentConcept(
            document.extractedText,
            topic.trim()
        );

        return res.status(200).json({
            success: true,
            message: "Concept explained successfully",
            explanation: {
                documentId: document._id,
                documentTitle: document.title,
                topic: topic.trim(),
                content: explanation,
            },
        });
    } catch (error) {
        console.error("Explain concept error:", error.message);

        const isNotFound = error.message.includes(
            "was not found in this document"
        );

        return res.status(isNotFound ? 404 : 500).json({
            success: false,
            message: isNotFound
                ? error.message
                : "Failed to explain the concept",
        });
    }
};


export const createChat = async (req, res) => {
    try {
        const { documentId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(documentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID",
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            user: req.user.id,
        }).select("_id title");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        const chat = await Chat.create({
            user: req.user.id,
            document: document._id,
            title: "New Chat",
            messages: [],
        });

        return res.status(201).json({
            success: true,
            message: "Chat created successfully",
            chat: {
                id: chat._id,
                documentId: document._id,
                documentTitle: document.title,
                title: chat.title,
                messages: chat.messages,
                createdAt: chat.createdAt,
            },
        });
    } catch (error) {
        console.error("Create chat error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to create chat",
        });
    }
};


export const sendChatMessage = async (req, res) => {
    try {
        const { documentId, chatId } = req.params;
        const { message } = req.body;

        if (
            !/^[0-9a-fA-F]{24}$/.test(documentId) ||
            !/^[0-9a-fA-F]{24}$/.test(chatId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid document or chat ID",
            });
        }

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.trim().length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Message must be between 1 and 2000 characters",
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            user: req.user.id,
        }).select("title extractedText");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        const chat = await Chat.findOne({
            _id: chatId,
            document: documentId,
            user: req.user.id,
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found",
            });
        }

        if (!document.extractedText?.trim()) {
            return res.status(400).json({
                success: false,
                message: "No extracted text available in this document",
            });
        }

        const userMessage = message.trim();

        const aiResponse = await generateChatResponse(
            document.extractedText,
            userMessage,
            chat.messages
        );

        chat.messages.push(
            {
                role: "user",
                content: userMessage,
            },
            {
                role: "assistant",
                content: aiResponse,
            }
        );

        if (chat.messages.length === 2) {
            chat.title = userMessage.slice(0, 100);
        }

        await chat.save();

        return res.status(200).json({
            success: true,
            message: "Response generated successfully",
            chat: {
                id: chat._id,
                title: chat.title,
                messages: chat.messages.slice(-2),
            },
        });
    } catch (error) {
        console.error("Send chat message error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate chat response",
        });
    }
};


export const getDocumentChats = async (req, res) => {
    try {
        const { documentId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(documentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID",
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            user: req.user.id,
        }).select("_id");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        const chats = await Chat.find({
            user: req.user.id,
            document: documentId,
        })
            .select("title createdAt updatedAt")
            .sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            count: chats.length,
            chats,
        });
    } catch (error) {
        console.error("Get document chats error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch chat history",
        });
    }
};


export const getChatById = async (req, res) => {
    try {
        const { chatId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(chatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat ID",
            });
        }

        const chat = await Chat.findOne({
            _id: chatId,
            user: req.user.id,
        })
            .populate("document", "title")
            .select("-user");

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Chat fetched successfully",
            chat,
        });
    } catch (error) {
        console.error("Get chat error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch chat",
        });
    }
};


export const deleteChat = async (req, res) => {
    try {
        const { chatId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(chatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat ID",
            });
        }

        const chat = await Chat.findOne({
            _id: chatId,
            user: req.user.id,
        });

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found",
            });
        }

        await chat.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Chat deleted successfully",
        });
    } catch (error) {
        console.error("Delete chat error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete chat",
        });
    }
};
