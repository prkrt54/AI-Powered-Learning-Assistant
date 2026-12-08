import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import { uploadPDF, getDocuments, getDocumentById, deleteDocument, updateDocument, searchDocuments } from "../controllers/document.controller.js";

const router = express.Router();

// Upload PDF
router.post(
    "/upload",
    protect,
    upload.single("document"),
    uploadPDF
);

router.get("/", protect, getDocuments);
router.get("/search", protect, searchDocuments);
router.get("/:documentId", protect, getDocumentById);
router.delete("/:documentId", protect, deleteDocument);
router.patch("/:documentId", protect, updateDocument);


export default router;
