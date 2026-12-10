import { Bell, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./Header.css";

const Header = () => {
  const { user } = useAuth();

  return (
    <header className="dashboard-header">
      <div className="header-spacer"></div>

      <div className="header-right">
        <button className="notification-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-user">
          <div className="header-avatar">
            <UserRound size={19} />
          </div>

          <div className="header-user-info">
            <span className="header-user-name">
              {user?.name || "User"}
            </span>
            <span className="header-user-email">
              {user?.email || ""}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;