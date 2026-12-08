
import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        title: {
            type: String,
            required: [true, "Document title is required"],
            trim: true,
            maxlength: [150, "Title cannot exceed 150 characters"],
        },

        originalName: {
            type: String,
            required: true,
        },

        fileUrl: {
            type: String,
            required: true,
        },

        storageFileId: {
            type: String,
            required: true,
        },

        fileSize: {
            type: Number,
            required: true,
        },

        mimeType: {
            type: String,
            default: "application/pdf",
        },

        extractedText: {
            type: String,
            default: "",
        },

        pageCount: {
            type: Number,
            default: 0,
        },

        processingStatus: {
            type: String,
            enum: ["pending", "processing", "completed", "failed"],
            default: "pending",
        },
    },
    {
        timestamps: true,
    }
);

// Optimize user's document listing
documentSchema.index({ user: 1, createdAt: -1 });

const Document = mongoose.model("Document", documentSchema);

export default Document;
