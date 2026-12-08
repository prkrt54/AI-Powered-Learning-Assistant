import { generateAIResponse } from "./gemini.service.js";

const createChunks = (text, chunkSize = 2500) => {
    const chunks = [];

    for (let start = 0; start < text.length; start += chunkSize) {
        chunks.push(text.slice(start, start + chunkSize));
    }

    return chunks;
};

const findRelevantContent = (documentText, topic) => {
    const chunks = createChunks(documentText);

    const keywords = topic
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length > 2);

    const scoredChunks = chunks.map((chunk) => {
        const content = chunk.toLowerCase();

        const score = keywords.reduce((total, keyword) => {
            const matches = content.match(
                new RegExp(
                    keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    "g"
                )
            );

            return total + (matches ? matches.length : 0);
        }, 0);

        return { chunk, score };
    });

    return scoredChunks
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map((item) => item.chunk)
        .join("\n\n");
};

export const explainDocumentConcept = async (
    documentText,
    topic
) => {
    if (!documentText?.trim()) {
        throw new Error("Document text is empty");
    }

    if (!topic?.trim()) {
        throw new Error("Please provide a topic to explain");
    }

    const relevantContent = findRelevantContent(
        documentText,
        topic
    );

    if (!relevantContent) {
        throw new Error(
            "The requested topic was not found in this document"
        );
    }

    const prompt = `
You are an expert programming tutor.

Explain the requested topic using ONLY the provided study material.

Topic: ${topic}

Instructions:
1. Explain the concept in simple English.
2. Start with a clear definition.
3. Explain how it works.
4. Include important points and examples from the material.
5. Use headings and bullet points.
6. Explain technical terms in beginner-friendly language.
7. Do not invent information that is not supported by the material.

Relevant Document Content:

${relevantContent}
`;

    return await generateAIResponse(prompt);
};
