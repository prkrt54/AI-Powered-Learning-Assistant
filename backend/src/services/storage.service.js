
import imagekit from "../config/imagekit.js";

export const uploadDocument = async (file) => {
    try {
        const uploadedFile = await imagekit.upload({
            file: file.buffer,
            fileName: file.originalname,
            folder: "/learning-assistant/documents",
            useUniqueFileName: true,
        });

        return {
            fileUrl: uploadedFile.url,
            fileId: uploadedFile.fileId,
            fileName: uploadedFile.name,
        };
    } catch (error) {
        console.error("ImageKit upload error:", error.message);
        throw new Error("Failed to upload document");
    }
};

export const deleteDocument = async (fileId) => {
    try {
        await imagekit.deleteFile(fileId);
    } catch (error) {
        console.error("ImageKit delete error:", error.message);
        throw new Error("Failed to delete document from storage");
    }
};
