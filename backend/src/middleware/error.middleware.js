const notFound = (req, res, next) => {
    const error = new Error(
        `Route not found: ${req.method} ${req.originalUrl}`
    );

    res.status(404);
    next(error);
};

const errorHandler = (error, req, res, next) => {
    let statusCode = res.statusCode === 200
        ? 500
        : res.statusCode;

    let message = error.message || "Internal server error";

    // MongoDB invalid ObjectId
    if (error.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // MongoDB duplicate key
    if (error.code === 11000) {
        statusCode = 409;
        message = "Resource already exists";
    }

    // Mongoose validation error
    if (error.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(error.errors)
            .map((item) => item.message)
            .join(", ");
    }

    // Invalid file type
    if (error.message === "Only PDF files are allowed") {
            statusCode = 400;
            message = error.message;
    }

    // Multer file upload errors
    if (error.name === "MulterError") {
        statusCode = 400;

        if (error.code === "LIMIT_FILE_SIZE") {
            message = "File size cannot exceed 10 MB";
        } else if (error.code === "LIMIT_FILE_COUNT") {
            message = "Only one file can be uploaded at a time";
        } else if (error.code === "LIMIT_UNEXPECTED_FILE") {
            message = "Unexpected file field";
        } else {
            message = error.message;
        }
    }

    if (statusCode >= 500) {
        console.error("Server error:", error);
        message = "Internal server error";
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
};

export { notFound, errorHandler };
