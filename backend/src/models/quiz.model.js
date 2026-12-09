import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: true,
            trim: true,
        },

        options: {
            type: [String],
            required: true,
            validate: {
                validator: (options) => options.length === 4,
                message: "Each question must have exactly 4 options",
            },
        },

        correctAnswer: {
            type: Number,
            required: true,
            min: 0,
            max: 3,
        },

        explanation: {
            type: String,
            required: true,
            trim: true,
        },
    }
);

const quizSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        document: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },

        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "medium",
        },

        questions: {
            type: [questionSchema],
            required: true,
            validate: {
                validator: (questions) => questions.length > 0,
                message: "Quiz must contain at least one question",
            },
},
    },
    {
        timestamps: true,
    }
);

quizSchema.index({ user: 1, document: 1, createdAt: -1 });

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;
