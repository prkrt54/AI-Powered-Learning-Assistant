import multer from "multer";
import path from "path";

// Store uploaded file temporarily in memory
const storage = multer.memoryStorage();

// Allow only PDF files
const fileFilter = (req, file, cb) => {
    const isPdfMimeType = file.mimetype === "application/pdf";
    const isPdfExtension =
        path.extname(file.originalname).toLowerCase() === ".pdf";

    if (isPdfMimeType && isPdfExtension) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed"), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
        files: 1,
    },
});

export default upload;
