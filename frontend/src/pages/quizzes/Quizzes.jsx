
import {
  ClipboardList,
  Trophy,
  TrendingUp,
  Sparkles,
} from "lucide-react";

import "./Quizzes.css";

const Quizzes = () => {
  const stats = [
    {
      title: "Total Quizzes",
      value: "0",
      icon: ClipboardList,
      color: "purple",
    },
    {
      title: "Completed",
      value: "0",
      icon: Trophy,
      color: "blue",
    },
    {
      title: "Average Score",
      value: "0%",
      icon: TrendingUp,
      color: "orange",
    },
  ];

  return (
    <div className="quizzes-page">
      

      <div className="quizzes-heading">
        <div>
          <h2>Your Quiz Overview</h2>
          <p>Track your learning and quiz performance.</p>
        </div>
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
    </div>
  );
};

export default Quizzes;
