
import Document from "../models/document.model.js";
import Chat from "../models/chat.model.js";
import Quiz from "../models/quiz.model.js";
import QuizAttempt from "../models/quizAttempt.model.js";

import {
    uploadDocument,
    deleteDocument as deleteStorageFile,
} from "../services/storage.service.js";

import { extractPDFData } from "../services/pdf.service.js";

// Upload PDF
export const uploadPDF = async (req, res) => {
    let uploadedFile = null;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF file",
            });
        }

        const { extractedText, pageCount } =
            await extractPDFData(req.file.buffer);

        uploadedFile = await uploadDocument(req.file);

        const document = await Document.create({
            user: req.user.id,
            title:
                req.body.title?.trim() ||
                req.file.originalname.replace(/\.pdf$/i, ""),
            originalName: req.file.originalname,
            fileUrl: uploadedFile.fileUrl,
            storageFileId: uploadedFile.fileId,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            extractedText,
            pageCount,
            processingStatus: "completed",
        });

        return res.status(201).json({
            success: true,
            message: "PDF uploaded successfully",
            document: {
                id: document._id,
                title: document.title,
                originalName: document.originalName,
                fileUrl: document.fileUrl,
                fileSize: document.fileSize,
                pageCount: document.pageCount,
                processingStatus: document.processingStatus,
                createdAt: document.createdAt,
            },
        });
    } catch (error) {
        if (uploadedFile?.fileId) {
            try {
                await deleteStorageFile(uploadedFile.fileId);
            } catch (cleanupError) {
                console.error(
                    "ImageKit cleanup failed:",
                    cleanupError.message
                );
            }
        }

        console.error("PDF upload error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to upload PDF",
        });
    }
};

// Get all documents
export const getDocuments = async (req, res) => {
    try {
        const documents = await Document.find({
            user: req.user.id,
        })
            .select("-extractedText")
            .sort({ createdAt: -1 });

        // Find quizzes associated with these documents
        const quizzes = await Quiz.find({
            user: req.user.id,
            document: { $in: documents.map((doc) => doc._id) },
        }).select("document");

        // Count quizzes for each document
        const quizCountMap = {};

        quizzes.forEach((quiz) => {
            const documentId = quiz.document.toString();

            quizCountMap[documentId] =
                (quizCountMap[documentId] || 0) + 1;
        });

        // Attach quiz count to each document
        const documentsWithQuizCount = documents.map((document) => ({
            ...document.toObject(),
            quizCount: quizCountMap[document._id.toString()] || 0,
        }));

        return res.status(200).json({
            success: true,
            count: documents.length,
            documents: documentsWithQuizCount,
        });
    } catch (error) {
        console.error("Get documents error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch documents",
        });
    }
};

// Get document by ID
export const getDocumentById = async (req, res) => {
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
        }).select("-extractedText -storageFileId -user -__v");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        return res.status(200).json({
            success: true,
            document,
        });
    } catch (error) {
        console.error("Get document error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch document",
        });
    }
};

// Delete document and associated data
export const deleteDocument = async (req, res) => {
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
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        // Find quizzes associated with this document
        const quizzes = await Quiz.find({
            document: document._id,
            user: req.user.id,
        }).select("_id");

        const quizIds = quizzes.map((quiz) => quiz._id);

        // Delete associated quiz attempts
        await QuizAttempt.deleteMany({
            quiz: { $in: quizIds },
            user: req.user.id,
        });

        // Delete associated quizzes
        await Quiz.deleteMany({
            document: document._id,
            user: req.user.id,
        });

        // Delete associated AI chats
        await Chat.deleteMany({
            document: document._id,
            user: req.user.id,
        });

        // Delete PDF from ImageKit
        await deleteStorageFile(document.storageFileId);

        // Delete document from MongoDB
        await document.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Document and all associated data deleted successfully",
        });
    } catch (error) {
        console.error("Delete document error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete document",
        });
    }
};

// Update document title
export const updateDocument = async (req, res) => {
    try {
        const { documentId } = req.params;
        const { title } = req.body;

        if (!/^[0-9a-fA-F]{24}$/.test(documentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID",
            });
        }

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Document title is required",
            });
        }

        if (title.trim().length > 150) {
            return res.status(400).json({
                success: false,
                message: "Title cannot exceed 150 characters",
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            user: req.user.id,
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        document.title = title.trim();
        await document.save();

        return res.status(200).json({
            success: true,
            message: "Document title updated successfully",
            document: {
                id: document._id,
                title: document.title,
                updatedAt: document.updatedAt,
            },
        });
    } catch (error) {
        console.error("Update document error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update document",
        });
    }
};

// Search documents
export const searchDocuments = async (req, res) => {
    try {
        const { search } = req.query;

        if (
            typeof search !== "string" ||
            !search.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Search query is required",
            });
        }

        const documents = await Document.find({
            user: req.user.id,
            title: {
                $regex: search.trim(),
                $options: "i",
            },
        })
            .select("-extractedText")
            .sort({ createdAt: -1 });

        const quizzes = await Quiz.find({
            user: req.user.id,
            document: { $in: documents.map((doc) => doc._id) },
        }).select("document");

        const quizCountMap = {};

        quizzes.forEach((quiz) => {
            const documentId = quiz.document.toString();

            quizCountMap[documentId] =
                (quizCountMap[documentId] || 0) + 1;
        });

        const documentsWithQuizCount = documents.map((document) => ({
            ...document.toObject(),
            quizCount: quizCountMap[document._id.toString()] || 0,
        }));

        return res.status(200).json({
            success: true,
            count: documents.length,
            documents: documentsWithQuizCount,
        });
    } catch (error) {
        console.error("Search documents error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to search documents",
        });
    }
};