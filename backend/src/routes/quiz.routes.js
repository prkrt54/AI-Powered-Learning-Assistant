import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { generateQuiz, getQuizzes, getQuizById, startQuizAttempt, saveQuizAnswers, submitQuizAttempt, getQuizAttemptResult, getQuizAttempts, getAllQuizAttempts, deleteQuiz } from "../controllers/quiz.controller.js";

const router = express.Router();

router.post(
    "/documents/:documentId/generate",
    protect,
    generateQuiz
);
router.get("/", protect, getQuizzes);
router.get(
    "/attempts",
    protect,
    getAllQuizAttempts
);
router.get("/:quizId", protect, getQuizById);
router.post("/:quizId/attempts", protect, startQuizAttempt);
router.patch(
    "/attempts/:attemptId/answers",
    protect,
    saveQuizAnswers
);
router.post(
    "/attempts/:attemptId/submit",
    protect,
    submitQuizAttempt
);
router.get(
    "/attempts/:attemptId/result",
    protect,
    getQuizAttemptResult
);
router.get(
    "/:quizId/attempts",
    protect,
    getQuizAttempts
);
router.delete("/:quizId", protect, deleteQuiz);


export default router;
