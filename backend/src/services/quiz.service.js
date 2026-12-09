import { generateAIResponse } from "./gemini.service.js";

const MAX_QUESTIONS = 50;

export const generateQuizQuestions = async (
    documentText,
    numberOfQuestions,
    difficulty = "medium",
    topic = ""
) => {
    if (!documentText?.trim()) {
        throw new Error("Document text is empty");
    }

    if (
        !Number.isInteger(numberOfQuestions) ||
        numberOfQuestions < 1 ||
        numberOfQuestions > MAX_QUESTIONS
    ) {
        throw new Error(
            `Number of questions must be between 1 and ${MAX_QUESTIONS}`
        );
    }

    const validDifficulties = ["easy", "medium", "hard"];

    if (!validDifficulties.includes(difficulty)) {
        throw new Error("Invalid quiz difficulty");
    }

    const prompt = `
You are an expert quiz generator and programming tutor.

Generate exactly ${numberOfQuestions} multiple-choice questions
from the provided study document.

Quiz Requirements:

- Difficulty: ${difficulty}
- Topic: ${topic.trim() || "Cover important topics from the document"}
- Each question must have exactly 4 options.
- Only one option must be correct.
- Include a clear explanation for every correct answer.
- Questions must test understanding, not just memorization.
- Avoid duplicate or repeated questions.
- Do not use information outside the provided document.

Important:
1. Return exactly ${numberOfQuestions} questions.
2. correctAnswer must be the zero-based index of the correct option.
3. Options must be strings.
4. Do not include markdown or code fences.
5. Return valid JSON only.

Required JSON Format:

{
    "questions": [
        {
            "question": "Question text",
            "options": [
                "Option A",
                "Option B",
                "Option C",
                "Option D"
            ],
            "correctAnswer": 0,
            "explanation": "Explanation of the correct answer"
        }
    ]
}

Study Document:

${documentText}
`;

    const response = await generateAIResponse(prompt);

    try {
        const cleanedResponse = response
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "")
            .trim();

        const parsedResponse = JSON.parse(cleanedResponse);

        if (
            !Array.isArray(parsedResponse.questions) ||
            parsedResponse.questions.length !== numberOfQuestions
        ) {
            throw new Error("AI generated an incorrect number of questions");
        }

        const questions = parsedResponse.questions;

        for (const question of questions) {
            if (
                typeof question.question !== "string" ||
                !question.question.trim() ||
                !Array.isArray(question.options) ||
                question.options.length !== 4 ||
                !question.options.every(
                    (option) =>
                        typeof option === "string" && option.trim()
                ) ||
                !Number.isInteger(question.correctAnswer) ||
                question.correctAnswer < 0 ||
                question.correctAnswer > 3 ||
                typeof question.explanation !== "string" ||
                !question.explanation.trim()
            ) {
                throw new Error("AI generated an invalid question format");
            }
        }

        return questions;
    } catch (error) {
        console.error("Quiz response parsing error:", error.message);
        throw new Error("Failed to generate valid quiz questions");
    }
};
