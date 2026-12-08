import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

export const extractPDFData = async (fileBuffer) => {
    try {
        // Basic PDF signature validation
        const pdfSignature = fileBuffer
            .subarray(0, 5)
            .toString("ascii");

        if (pdfSignature !== "%PDF-") {
            throw new Error("Invalid PDF file");
        }

        // Extract PDF content
        const pdfData = await pdfParse(fileBuffer);

        const extractedText = pdfData.text.trim();

        if (!extractedText) {
            throw new Error("No readable text found in PDF");
        }

        return {
            extractedText,
            pageCount: pdfData.numpages,
        };

    } catch (error) {
        console.error("PDF extraction error:", error.message);
        throw error;
    }
};
