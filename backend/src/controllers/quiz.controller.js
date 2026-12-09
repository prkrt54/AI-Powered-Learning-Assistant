import Document from "../models/document.model.js";
import Quiz from "../models/quiz.model.js";
import { generateQuizQuestions } from "../services/quiz.service.js";
import QuizAttempt from "../models/quizAttempt.model.js";

export const generateQuiz = async (req, res) => {
    try {
        const { documentId } = req.params;
        const {
            numberOfQuestions,
            difficulty = "medium",
            topic = "",
        } = req.body;

        if (!/^[0-9a-fA-F]{24}$/.test(documentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID",
            });
        }

        const questionCount = Number(numberOfQuestions);

        if (
            !Number.isInteger(questionCount) ||
            questionCount < 1 ||
            questionCount > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Number of questions must be between 1 and 50",
            });
        }

        if (!["easy", "medium", "hard"].includes(difficulty)) {
            return res.status(400).json({
                success: false,
                message: "Difficulty must be easy, medium, or hard",
            });
        }

        if (
            typeof topic !== "string" ||
            topic.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Topic must be a string of at most 100 characters",
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            user: req.user.id,
        }).select("title extractedText");

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        if (!document.extractedText?.trim()) {
            return res.status(400).json({
                success: false,
                message: "No extracted text available in this document",
            });
        }

        const questions = await generateQuizQuestions(
            document.extractedText,
            questionCount,
            difficulty,
            topic.trim()
        );

        const quizTitle = topic.trim()
            ? `${topic.trim()} Quiz`
            : `${document.title} Quiz`;

        const quiz = await Quiz.create({
            user: req.user.id,
            document: document._id,
            title: quizTitle,
            difficulty,
            questions,
        });

        return res.status(201).json({
            success: true,
            message: "Quiz generated successfully",
            quiz: {
                id: quiz._id,
                documentId: document._id,
                title: quiz.title,
                difficulty: quiz.difficulty,
                totalQuestions: quiz.questions.length,
                createdAt: quiz.createdAt,
            },
        });
    } catch (error) {
        console.error("Generate quiz error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate quiz",
        });
    }
};


export const getQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find({
            user: req.user.id,
        })
            .populate("document", "title")
            .select("-questions")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: quizzes.length,
            quizzes,
        });
    } catch (error) {
        console.error("Get quizzes error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch quizzes",
        });
    }
};


export const getQuizById = async (req, res) => {
    try {
        const { quizId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(quizId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID",
            });
        }

        const quiz = await Quiz.findOne({
            _id: quizId,
            user: req.user.id,
        })
            .select("-questions.correctAnswer -questions.explanation")
            .populate("document", "title");

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        return res.status(200).json({
            success: true,
            quiz,
        });
    } catch (error) {
        console.error("Get quiz error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch quiz",
        });
    }
};


export const startQuizAttempt = async (req, res) => {
    try {
        const { quizId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(quizId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID",
            });
        }

        const quiz = await Quiz.findOne({
            _id: quizId,
            user: req.user.id,
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        const attempt = await QuizAttempt.create({
            user: req.user.id,
            quiz: quiz._id,
            totalQuestions: quiz.questions.length,
            answers: [],
            status: "in-progress",
        });

        return res.status(201).json({
            success: true,
            message: "Quiz attempt started successfully",
            attempt: {
                id: attempt._id,
                quizId: quiz._id,
                totalQuestions: attempt.totalQuestions,
                status: attempt.status,
                startedAt: attempt.createdAt,
            },
            questions: quiz.questions.map((question, index) => ({
                questionId: question._id,
                question: question.question,
                options: question.options,
                questionNumber: index + 1,
            })),
        });
    } catch (error) {
        console.error("Start quiz attempt error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to start quiz attempt",
        });
    }
};


export const saveQuizAnswers = async (req, res) => {
    try {
        const { attemptId } = req.params;
        const { answers } = req.body;

        if (!/^[0-9a-fA-F]{24}$/.test(attemptId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attempt ID",
            });
        }

        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide answers",
            });
        }

        const attempt = await QuizAttempt.findOne({
            _id: attemptId,
            user: req.user.id,
        });

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Quiz attempt not found",
            });
        }

        if (attempt.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "This quiz attempt is already completed",
            });
        }

        const quiz = await Quiz.findOne({
            _id: attempt.quiz,
            user: req.user.id,
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        const validQuestionIds = new Set(
            quiz.questions.map((question) => question._id.toString())
        );

        const submittedQuestionIds = new Set();

        for (const answer of answers) {
            if (
                !answer.questionId ||
                !/^[0-9a-fA-F]{24}$/.test(answer.questionId) ||
                !validQuestionIds.has(answer.questionId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid question ID",
                });
            }

            if (submittedQuestionIds.has(answer.questionId)) {
                return res.status(400).json({
                    success: false,
                    message: "Duplicate question answers are not allowed",
                });
            }

            submittedQuestionIds.add(answer.questionId);

            if (
                answer.selectedAnswer !== null &&
                (!Number.isInteger(answer.selectedAnswer) ||
                    answer.selectedAnswer < 0 ||
                    answer.selectedAnswer > 3)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Selected answer must be between 0 and 3 or null",
                });
            }
        }

        for (const answer of answers) {
            const existingAnswer = attempt.answers.find(
                (item) =>
                    item.questionId.toString() === answer.questionId
            );

            if (existingAnswer) {
                existingAnswer.selectedAnswer = answer.selectedAnswer;
            } else {
                attempt.answers.push({
                    questionId: answer.questionId,
                    selectedAnswer: answer.selectedAnswer,
                });
            }
        }

        await attempt.save();

        return res.status(200).json({
            success: true,
            message: "Quiz answers saved successfully",
            savedAnswers: attempt.answers,
        });
    } catch (error) {
        console.error("Save quiz answers error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to save quiz answers",
        });
    }
};


export const submitQuizAttempt = async (req, res) => {
    try {
        const { attemptId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(attemptId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attempt ID",
            });
        }

        const attempt = await QuizAttempt.findOne({
            _id: attemptId,
            user: req.user.id,
        });

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Quiz attempt not found",
            });
        }

        if (attempt.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "Quiz attempt is already submitted",
            });
        }

        const quiz = await Quiz.findOne({
            _id: attempt.quiz,
            user: req.user.id,
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        let score = 0;

        const results = quiz.questions.map((question) => {
            const userAnswer = attempt.answers.find(
                (answer) =>
                    answer.questionId.toString() ===
                    question._id.toString()
            );

            const selectedAnswer = userAnswer
                ? userAnswer.selectedAnswer
                : null;

            const isCorrect =
                selectedAnswer === question.correctAnswer;

            if (isCorrect) {
                score++;
            }

            return {
                questionId: question._id,
                question: question.question,
                options: question.options,
                selectedAnswer,
                correctAnswer: question.correctAnswer,
                isCorrect,
                explanation: question.explanation,
            };
        });

        const totalQuestions = quiz.questions.length;

        const percentage = Number(
            ((score / totalQuestions) * 100).toFixed(2)
        );

        attempt.score = score;
        attempt.totalQuestions = totalQuestions;
        attempt.percentage = percentage;
        attempt.status = "completed";
        attempt.completedAt = new Date();

        await attempt.save();

        return res.status(200).json({
            success: true,
            message: "Quiz submitted successfully",
            result: {
                attemptId: attempt._id,
                quizTitle: quiz.title,
                score,
                totalQuestions,
                percentage,
                status: attempt.status,
                completedAt: attempt.completedAt,
                answers: results,
            },
        });
    } catch (error) {
        console.error("Submit quiz error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to submit quiz",
        });
    }
};

export const getQuizAttemptResult = async (req, res) => {
    try {
        const { attemptId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(attemptId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attempt ID",
            });
        }

        const attempt = await QuizAttempt.findOne({
            _id: attemptId,
            user: req.user.id,
        });

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Quiz attempt not found",
            });
        }

        if (attempt.status !== "completed") {
            return res.status(400).json({
                success: false,
                message: "Quiz attempt is not completed yet",
            });
        }

        const quiz = await Quiz.findOne({
            _id: attempt.quiz,
            user: req.user.id,
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        const results = quiz.questions.map((question) => {
            const userAnswer = attempt.answers.find(
                (answer) =>
                    answer.questionId.toString() ===
                    question._id.toString()
            );

            const selectedAnswer = userAnswer
                ? userAnswer.selectedAnswer
                : null;

            return {
                questionId: question._id,
                question: question.question,
                options: question.options,
                selectedAnswer,
                correctAnswer: question.correctAnswer,
                isCorrect: selectedAnswer === question.correctAnswer,
                explanation: question.explanation,
            };
        });

        return res.status(200).json({
            success: true,
            result: {
                attemptId: attempt._id,
                quizTitle: quiz.title,
                score: attempt.score,
                totalQuestions: attempt.totalQuestions,
                percentage: attempt.percentage,
                status: attempt.status,
                completedAt: attempt.completedAt,
                answers: results,
            },
        });
    } catch (error) {
        console.error("Get quiz result error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch quiz result",
        });
    }
};

export const getQuizAttempts = async (req, res) => {
    try {
        const { quizId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(quizId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID",
            });
        }

        const quiz = await Quiz.findOne({
            _id: quizId,
            user: req.user.id,
        }).select("_id title");

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        const attempts = await QuizAttempt.find({
            quiz: quizId,
            user: req.user.id,
        })
            .select("score totalQuestions percentage status createdAt completedAt")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            quiz: {
                id: quiz._id,
                title: quiz.title,
            },
            count: attempts.length,
            attempts,
        });
    } catch (error) {
        console.error("Get quiz attempts error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch quiz attempts",
        });
    }
};

export const getAllQuizAttempts = async (req, res) => {
    try {
        const attempts = await QuizAttempt.find({
            user: req.user.id,
        })
            .populate("quiz", "title difficulty")
            .select("-answers -user -__v")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: attempts.length,
            attempts,
        });
    } catch (error) {
        console.error("Get all quiz attempts error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch quiz attempts",
        });
    }
};
export const deleteQuiz = async (req, res) => {
    try {
        const { quizId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(quizId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID",
            });
        }

        const quiz = await Quiz.findOne({
            _id: quizId,
            user: req.user.id,
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        await QuizAttempt.deleteMany({
            quiz: quiz._id,
            user: req.user.id,
        });

        await quiz.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Quiz and its attempts deleted successfully",
        });
    } catch (error) {
        console.error("Delete quiz error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete quiz",
        });
    }
};