import { useEffect, useState } from "react";
import {
  ClipboardList,
  Trophy,
  TrendingUp,
  Sparkles,
  LoaderCircle,
  FileText,
  Crown,
} from "lucide-react";

import api from "../../services/api";
import "./Quizzes.css";

const Quizzes = () => {
  const [documents, setDocuments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState([]);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState("");
  const [numberOfQuestions, setNumberOfQuestions] = useState("10");
  const [difficulty, setDifficulty] = useState("medium");
  const [topic, setTopic] = useState("");
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [activeAttempt, setActiveAttempt] = useState(null);
  const [startingQuiz, setStartingQuiz] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [historyResult, setHistoryResult] = useState(null);
  const [loadingHistoryResult, setLoadingHistoryResult] = useState(false);

  const fetchQuizData = async () => {
    setLoading(true);
    setError("");

    try {
      const [documentsResponse, quizzesResponse, attemptsResponse] =
        await Promise.all([
          api.get("/documents"),
          api.get("/quizzes"),
          api.get("/quizzes/attempts"),
        ]);

      setDocuments(documentsResponse.data.documents || []);
      setQuizzes(quizzesResponse.data.quizzes || []);
      setAttempts(attemptsResponse.data.attempts || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load quiz data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizData();
  }, []);

  const completedAttempts = attempts.filter(
    (attempt) => attempt.status === "completed",
  );

  const averageScore = completedAttempts.length
    ? (
        completedAttempts.reduce(
          (total, attempt) => total + (attempt.percentage || 0),
          0,
        ) / completedAttempts.length
      ).toFixed(1)
    : 0;

  const bestScore = completedAttempts.length
    ? Math.max(...completedAttempts.map((attempt) => attempt.percentage || 0))
    : 0;

  const stats = [
    {
      title: "Total Quizzes",
      value: quizzes.length,
      icon: ClipboardList,
      color: "purple",
    },
    {
      title: "Completed",
      value: completedAttempts.length,
      icon: Trophy,
      color: "blue",
    },
    {
      title: "Average Score",
      value: `${averageScore}%`,
      icon: TrendingUp,
      color: "orange",
    },
    {
      title: "Best Score",
      value: `${bestScore}%`,
      icon: Crown,
      color: "green",
    },
  ];

  const closeGenerateModal = () => {
    setIsGenerateModalOpen(false);
  };

  const handleGenerateQuiz = async () => {
    if (!selectedDocument) {
      setError("Please select a PDF document.");
      return;
    }

    setGeneratingQuiz(true);
    setError("");

    try {
      const response = await api.post(
        `/quizzes/documents/${selectedDocument}/generate`,
        {
          numberOfQuestions: Number(numberOfQuestions),
          difficulty,
          topic: topic.trim(),
        },
      );

      setIsGenerateModalOpen(false);
      setSelectedDocument("");
      setNumberOfQuestions("10");
      setDifficulty("medium");
      setTopic("");

      await fetchQuizData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate quiz.");
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleStartQuiz = async (quiz) => {
    try {
      setStartingQuiz(true);
      setError("");

      setActiveQuiz(quiz);

      const response = await api.post(`/quizzes/${quiz._id}/attempts`);

      setActiveAttempt(response.data.attempt);
      setQuizQuestions(response.data.questions || []);
    } catch (err) {
      setActiveQuiz(null);
      setError(
        err.response?.data?.message ||
          "Failed to start quiz. Please try again.",
      );
    } finally {
      setStartingQuiz(false);
    }
  };

  const handleAnswerSelect = (questionId, optionIndex) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeAttempt) return;

    try {
      setSubmittingQuiz(true);
      setError("");

      const answers = quizQuestions.map((question) => ({
        questionId: question.questionId,
        selectedAnswer: selectedAnswers[question.questionId] ?? null,
      }));

      await api.patch(`/quizzes/attempts/${activeAttempt.id}/answers`, {
        answers,
      });

      const response = await api.post(
        `/quizzes/attempts/${activeAttempt.id}/submit`,
      );

      setQuizResult(response.data.result);
      await fetchQuizData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit quiz. Please try again.",
      );
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleViewHistoryResult = async (attemptId) => {
    try {
      setLoadingHistoryResult(true);
      setError("");

      const response = await api.get(`/quizzes/attempts/${attemptId}/result`);

      setHistoryResult(response.data.result);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load quiz review.");
    } finally {
      setLoadingHistoryResult(false);
    }
  };

  return (
    <div className="quizzes-page">
      <div className="quizzes-heading">
        <div>
          <h2>Your Quiz Overview</h2>
          <p>Track your learning and quiz performance.</p>
        </div>
        <button
          className="generate-quiz-btn"
          onClick={() => setIsGenerateModalOpen(true)}
        >
          <Sparkles size={18} />
          Generate New Quiz
        </button>
      </div>

      <div className="quiz-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="quiz-stat-card" key={stat.title}>
              <div className={`quiz-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
            </div>
          );
        })}
      </div>

      {/* Active Quiz Interface */}
      {activeQuiz && !quizResult && quizQuestions.length > 0 && (
        <div className="active-quiz-section">
          <div className="active-quiz-header">
            <div>
              <h2>{activeQuiz.title}</h2>
              <p>
                Question {currentQuestionIndex + 1} of {quizQuestions.length}
              </p>
            </div>

            <button
              className="quiz-exit-btn"
              onClick={() => {
                setActiveQuiz(null);
                setActiveAttempt(null);
                setQuizQuestions([]);
              }}
            >
              Exit Quiz
            </button>
          </div>

          <div className="quiz-progress-track">
            <div
              className="quiz-progress-fill"
              style={{
                width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%`,
              }}
            />
          </div>

          <div className="active-question-card">
            <span className="question-number">
              QUESTION {currentQuestionIndex + 1}
            </span>

            <h3>{quizQuestions[currentQuestionIndex].question}</h3>

            <div className="quiz-options-list">
              {quizQuestions[currentQuestionIndex].options.map(
                (option, index) => {
                  const questionId =
                    quizQuestions[currentQuestionIndex].questionId;

                  return (
                    <button
                      key={index}
                      className={`quiz-option ${
                        selectedAnswers[questionId] === index ? "selected" : ""
                      }`}
                      onClick={() => handleAnswerSelect(questionId, index)}
                    >
                      <span className="quiz-option-letter">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                },
              )}
            </div>
          </div>

          <div className="quiz-navigation">
            <button
              className="quiz-previous-btn"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              Previous
            </button>

            {currentQuestionIndex === quizQuestions.length - 1 ? (
              <button
                className="quiz-submit-btn"
                onClick={handleSubmitQuiz}
                disabled={submittingQuiz}
              >
                {submittingQuiz ? "Submitting..." : "Submit Quiz"}
              </button>
            ) : (
              <button className="quiz-next-btn" onClick={handleNextQuestion}>
                Next Question
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quiz Result */}
      {quizResult && (
        <div className="quiz-result-section">
          <div className="quiz-result-icon">
            <Trophy size={38} />
          </div>

          <h2>Quiz Completed!</h2>
          <p className="quiz-result-subtitle">
            Great job! Here is your quiz performance.
          </p>

          <div className="quiz-result-score">
            <h3>{quizResult.percentage}%</h3>
            <p>Your Score</p>
          </div>

          <div className="quiz-result-stats">
            <div>
              <h3>{quizResult.score}</h3>
              <p>Correct Answers</p>
            </div>

            <div>
              <h3>{quizResult.totalQuestions}</h3>
              <p>Total Questions</p>
            </div>
          </div>

          <div className="quiz-review-section">
            <h3>Question-wise Review</h3>

            {quizResult.answers?.map((answer, index) => (
              <div
                className={`quiz-review-card ${
                  answer.isCorrect ? "correct" : "incorrect"
                }`}
                key={answer.questionId}
              >
                <div className="quiz-review-header">
                  <span>Question {index + 1}</span>
                  <span>{answer.isCorrect ? "Correct" : "Incorrect"}</span>
                </div>

                <h4>{answer.question}</h4>

                <p>
                  Your Answer:{" "}
                  <strong>
                    {answer.selectedAnswer !== null
                      ? answer.options[answer.selectedAnswer]
                      : "Not Answered"}
                  </strong>
                </p>

                <p>
                  Correct Answer:{" "}
                  <strong>{answer.options[answer.correctAnswer]}</strong>
                </p>

                {answer.explanation && (
                  <p className="quiz-review-explanation">
                    Explanation: {answer.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <button
            className="quiz-result-btn"
            onClick={() => {
              setActiveQuiz(null);
              setActiveAttempt(null);
              setQuizQuestions([]);
              setSelectedAnswers({});
              setCurrentQuestionIndex(0);
              setQuizResult(null);
            }}
          >
            Back to Quizzes
          </button>
        </div>
      )}

      {/* Quiz List */}
      {!activeQuiz && (
        <div className="quiz-list-section">
          <div className="quiz-list-heading">
            <div>
              <h2>Your Generated Quizzes</h2>
              <p>Continue learning with your AI-generated quizzes.</p>
            </div>
          </div>

          {loading ? (
            <p className="quiz-loading">Loading quizzes...</p>
          ) : quizzes.length === 0 ? (
            <div className="quiz-empty-state">
              <ClipboardList size={38} />
              <h3>No quizzes yet</h3>
              <p>Generate your first quiz from your uploaded PDF notes.</p>
            </div>
          ) : (
            <div className="quiz-list-grid">
              {quizzes.map((quiz) => (
                <div className="quiz-list-card" key={quiz._id}>
                  <div className="quiz-card-top">
                    <div className="quiz-card-icon">
                      <ClipboardList size={22} />
                    </div>
                    <span className={`quiz-difficulty ${quiz.difficulty}`}>
                      {quiz.difficulty}
                    </span>
                  </div>

                  <h3>{quiz.title}</h3>
                  <p className="quiz-source">
                    <FileText size={14} />
                    {quiz.document?.title || "Uploaded PDF"}
                  </p>

                  <div className="quiz-card-info">
                    <span>{quiz.totalQuestions} Questions</span>
                  </div>

                  <button
                    className="start-quiz-btn"
                    onClick={() => handleStartQuiz(quiz)}
                    disabled={startingQuiz}
                  >
                    {startingQuiz ? (
                      <>
                        <LoaderCircle size={15} className="quiz-spinner" />
                        Starting...
                      </>
                    ) : (
                      "Start Quiz"
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quiz History */}
      {!activeQuiz && !quizResult && (
        <div className="quiz-history-section">
          <div className="quiz-history-heading">
            <h2>Recent Quiz Attempts</h2>
            <p>Review your previous quiz performance.</p>
          </div>

          {completedAttempts.length === 0 ? (
            <div className="quiz-history-empty">
              <p>No completed quiz attempts yet.</p>
            </div>
          ) : (
            <div className="quiz-history-list">
              {completedAttempts.map((attempt) => (
                <div
                  className="quiz-history-card"
                  key={attempt._id}
                  onClick={() => handleViewHistoryResult(attempt._id)}
                >
                  <div>
                    <h3>{attempt.quiz?.title || "Quiz Attempt"}</h3>
                    <p>
                      {new Date(
                        attempt.completedAt || attempt.createdAt,
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="quiz-history-score">
                    <strong>{attempt.percentage}%</strong>
                    <span>
                      {attempt.score}/{attempt.totalQuestions} Correct
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* History Attempt Review */}
      {historyResult && (
        <div className="quiz-result-section history-review-result">
          <h2>Quiz Attempt Review</h2>
          <p className="quiz-result-subtitle">{historyResult.quizTitle}</p>

          <div className="quiz-result-score">
            <h3>{historyResult.percentage}%</h3>
            <p>Your Score</p>
          </div>

          <div className="quiz-result-stats">
            <div>
              <h3>{historyResult.score}</h3>
              <p>Correct Answers</p>
            </div>
            <div>
              <h3>{historyResult.totalQuestions}</h3>
              <p>Total Questions</p>
            </div>
          </div>

          <div className="quiz-review-section">
            <h3>Question-wise Review</h3>

            {historyResult.answers?.map((answer, index) => (
              <div
                className={`quiz-review-card ${
                  answer.isCorrect ? "correct" : "incorrect"
                }`}
                key={answer.questionId}
              >
                <div className="quiz-review-header">
                  <span>Question {index + 1}</span>
                  <span>{answer.isCorrect ? "Correct" : "Incorrect"}</span>
                </div>

                <h4>{answer.question}</h4>

                <p>
                  Your Answer:{" "}
                  <strong>
                    {answer.selectedAnswer !== null
                      ? answer.options[answer.selectedAnswer]
                      : "Not Answered"}
                  </strong>
                </p>

                <p>
                  Correct Answer:{" "}
                  <strong>{answer.options[answer.correctAnswer]}</strong>
                </p>

                {answer.explanation && (
                  <p className="quiz-review-explanation">
                    Explanation: {answer.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <button
            className="quiz-result-btn"
            onClick={() => setHistoryResult(null)}
          >
            Back to Quiz History
          </button>
        </div>
      )}

      {loadingHistoryResult && (
        <p className="quiz-loading">Loading quiz review...</p>
      )}

      {isGenerateModalOpen && (
        <div className="quiz-modal-overlay">
          <div className="quiz-modal">
            <div className="quiz-modal-header">
              <div>
                <h2>Generate New Quiz</h2>
                <p>Create an AI-powered quiz from your PDF notes.</p>
              </div>

              <button className="quiz-modal-close" onClick={closeGenerateModal}>
                ×
              </button>
            </div>

            <div className="quiz-modal-body">
              <label>Select PDF Document</label>

              <select
                value={selectedDocument}
                onChange={(e) => setSelectedDocument(e.target.value)}
              >
                <option value="" disabled>
                  Choose a document
                </option>

                {documents.map((document) => (
                  <option key={document._id} value={document._id}>
                    {document.title}
                  </option>
                ))}
              </select>
              <div className="quiz-form-group">
                <label>Number of Questions</label>
                <select
                  value={numberOfQuestions}
                  onChange={(e) => setNumberOfQuestions(e.target.value)}
                >
                  <option value="5">5 Questions</option>
                  <option value="10">10 Questions</option>
                  <option value="15">15 Questions</option>
                  <option value="20">20 Questions</option>
                </select>
              </div>

              <div className="quiz-form-group">
                <label>Difficulty Level</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div className="quiz-form-group">
                <label>Topic (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. OOPs, Inheritance, SQL Joins"
                  maxLength={100}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
                <small>
                  Leave blank to generate questions from the entire PDF.
                </small>
              </div>
            </div>
            <div className="quiz-modal-footer">
              <button
                type="button"
                className="quiz-cancel-btn"
                onClick={closeGenerateModal}
              >
                Cancel
              </button>

              <button
                type="button"
                className="generate-quiz-btn"
                onClick={handleGenerateQuiz}
                disabled={generatingQuiz}
              >
                {generatingQuiz ? (
                  <>
                    <LoaderCircle size={17} className="quiz-spinner" />
                    Generating Quiz...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Generate Quiz
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quizzes;
