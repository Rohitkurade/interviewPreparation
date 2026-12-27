import { useLocation, useNavigate } from "react-router-dom";
import { Button, Tooltip } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  darkMode: boolean;
  onToggleTheme: () => void;
}

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: DashboardRoundedIcon },
  { label: "New Interview", path: "/create-interview", icon: AddCircleOutlineRoundedIcon },
  { label: "Resume Match", path: "/resume-match", icon: DescriptionOutlinedIcon },
  { label: "Study Plan", path: "/study-plan", icon: MenuBookRoundedIcon },
];

const Navbar = ({ darkMode, onToggleTheme }: NavbarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isAuthRoute =
    location.pathname === "/login" || location.pathname === "/register";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (isAuthRoute) {
    return (
      <button
        className="theme-pill-btn theme-toggle-floating"
        type="button"
        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        onClick={onToggleTheme}
      >
        {darkMode ? (
          <LightModeRoundedIcon sx={{ fontSize: 18, color: "var(--amber)" }} />
        ) : (
          <DarkModeRoundedIcon sx={{ fontSize: 18, color: "var(--primary)" }} />
        )}
        <span>{darkMode ? "Light" : "Dark"}</span>
      </button>
    );
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <header className="app-navbar">
      <div className="app-navbar-inner">
        <button
          type="button"
          className="brand-mark"
          onClick={() => navigate("/dashboard")}
        >
          <span className="brand-icon">
            <AutoAwesomeRoundedIcon sx={{ fontSize: 19 }} />
          </span>
          <span>Intervexa</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                className={`nav-link-btn ${isActive ? "active" : ""}`}
                onClick={() => navigate(item.path)}
              >
                <Icon sx={{ fontSize: 17 }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="nav-actions">
          <Tooltip title={darkMode ? "Switch to light mode" : "Switch to dark mode"}>
            <button
              className="theme-pill-btn"
              type="button"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              onClick={onToggleTheme}
            >
              {darkMode ? (
                <LightModeRoundedIcon sx={{ fontSize: 18, color: "var(--amber)" }} />
              ) : (
                <DarkModeRoundedIcon sx={{ fontSize: 18, color: "var(--primary)" }} />
              )}
              <span>{darkMode ? "Light" : "Dark"}</span>
            </button>
          </Tooltip>

          {user && (
            <div className="user-pill">
              <span className="user-avatar">{initials}</span>
              <span className="user-name-text">{user.name}</span>
            </div>
          )}

          <Button
            variant="outlined"
            color="error"
            size="small"
            startIcon={<LogoutRoundedIcon sx={{ fontSize: 17 }} />}
            onClick={handleLogout}
            sx={{ borderRadius: "999px", px: 1.8, py: 0.75 }}
          >
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
