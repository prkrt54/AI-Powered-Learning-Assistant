
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  ClipboardList,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setDashboard(response.data.dashboard);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p>{error}</p>;

  const stats = [
    {
      title: "Total Documents",
      value: dashboard?.totalDocuments ?? 0,
      icon: FileText,
      color: "blue",
      note: "Your learning materials",
    },
    {
      title: "Total Quizzes",
      value: dashboard?.totalQuizzes ?? 0,
      icon: ClipboardList,
      color: "purple",
      note: "Knowledge checks created",
    },
    {
      title: "Average Quiz Score",
      value: `${dashboard?.averageQuizScore ?? 0}%`,
      icon: TrendingUp,
      color: "orange",
      note: "Your learning performance",
    },
  ];

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-content">
          <span className="welcome-tag">
            <Sparkles size={14} />
            YOUR PERSONAL LEARNING SPACE
          </span>

          <h1>
            Welcome back, {user?.name?.split(" ")[0] || "Learner"}!
          </h1>

          <p>
            Keep learning, stay curious, and make progress every day.
            Your next achievement starts here.
          </p>

          <button
            className="welcome-button"
            onClick={() => navigate("/documents")}
          >
            <BookOpen size={17} />
            Explore Documents
            <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="welcome-decoration">
          <div className="welcome-circle circle-one"></div>
          <div className="welcome-circle circle-two"></div>
          <div className="welcome-book">
            <BookOpen size={66} strokeWidth={1.4} />
          </div>
          <Sparkles className="welcome-sparkle" size={25} />
        </div>
      </section>

      <div className="dashboard-heading">
        <div>
          <h2>Your Overview</h2>
          <p>Here's how your learning journey is going.</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className={`stat-card ${stat.color}`} key={stat.title}>
              <div className="stat-card-top">
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={22} />
                </div>
                <span className="stat-indicator">
                  <ArrowUpRight size={15} />
                </span>
              </div>

              <h2>{stat.value}</h2>
              <p className="stat-title">{stat.title}</p>
              <span className="stat-note">{stat.note}</span>
            </div>
          );
        })}
      </div>

      <section className="activity-card">
        <div className="activity-heading">
          <div className="activity-title-group">
            <div className="activity-icon">
              <Clock size={19} />
            </div>
            <div>
              <h2>Recent Activity</h2>
              <p>Your latest learning updates</p>
            </div>
          </div>
        </div>

        <div className="activity-list">
          {dashboard?.recentActivity?.length > 0 ? (
            dashboard.recentActivity.map((activity, index) => (
              <div className="activity-item" key={index}>
                <div className="activity-dot">
                  <FileText size={16} />
                </div>

                <div className="activity-info">
                  <p>{activity.title}</p>
                  <span>
                    {new Date(activity.date).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-activity">
              No recent activity yet. Upload a document to get started!
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
