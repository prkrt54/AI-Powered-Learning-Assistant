import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  ClipboardList,
  UserRound,
  LogOut,
  BrainCircuit,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Sidebar.css";

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <BrainCircuit size={23} />
        <span>AI Learning Assistant</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className="sidebar-link">
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/documents" className="sidebar-link">
          <FileText size={18} />
          <span>Documents</span>
        </NavLink>

        <NavLink to="/quizzes" className="sidebar-link">
          <ClipboardList size={18} />
          <span>Quizzes</span>
        </NavLink>

        <NavLink to="/profile" className="sidebar-link">
          <UserRound size={18} />
          <span>Profile</span>
        </NavLink>
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  );
};

export default Sidebar;