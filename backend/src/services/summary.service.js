
import { generateAIResponse } from "./gemini.service.js";

const CHUNK_SIZE = 20000;

const splitIntoChunks = (text) => {
    const chunks = [];
    let start = 0;

    while (start < text.length) {
        let end = Math.min(start + CHUNK_SIZE, text.length);

        if (end < text.length) {
            const breakPoint = text.lastIndexOf("\n", end);

            if (breakPoint > start + CHUNK_SIZE / 2) {
                end = breakPoint;
            }
        }

        chunks.push(text.slice(start, end).trim());
        start = end;
    }

    return chunks.filter(Boolean);
};

export const generateDocumentSummary = async (documentText) => {
    if (!documentText || !documentText.trim()) {
        throw new Error("Document text is empty");
    }

    const chunks = splitIntoChunks(documentText);
    const chunkSummaries = [];

    for (let i = 0; i < chunks.length; i++) {
        const prompt = `
You are an expert study assistant.

Summarize the following part of a study document.

Instructions:
1. Identify important topics and concepts.
2. Include key definitions and explanations.
3. Use simple English.
4. Preserve important technical details.
5. Do not add information outside the given content.

Part ${i + 1} of ${chunks.length}:

${chunks[i]}
`;

        const summary = await generateAIResponse(prompt);
        chunkSummaries.push(summary);
    }

    const finalPrompt = `
You are an expert study assistant.

Combine the following section summaries into one
well-structured study summary.

Instructions:
1. Start with a brief overview.
2. Organize important topics using headings.
3. Include key concepts and definitions.
4. Remove repeated information.
5. Use simple English.
6. Do not introduce unsupported facts.

Section Summaries:

${chunkSummaries.join("\n\n")}
`;

    return await generateAIResponse(finalPrompt);
};
