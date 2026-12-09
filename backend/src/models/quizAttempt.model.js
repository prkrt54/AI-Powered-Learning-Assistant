import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
    {
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },

        selectedAnswer: {
            type: Number,
            min: 0,
            max: 3,
            default: null,
        },
    },
    {
        _id: false,
    }
);

const quizAttemptSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true,
        },

        answers: {
            type: [answerSchema],
            default: [],
        },

        score: {
            type: Number,
            default: 0,
            min: 0,
        },

        totalQuestions: {
            type: Number,
            required: true,
            min: 1,
        },

        percentage: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },

        status: {
            type: String,
            enum: ["in-progress", "completed"],
            default: "in-progress",
        },

        completedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

quizAttemptSchema.index({ user: 1, quiz: 1, createdAt: -1 });

const QuizAttempt = mongoose.model(
    "QuizAttempt",
    quizAttemptSchema
);

export default QuizAttempt;
