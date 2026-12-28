import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, CalendarCheck, ChartNoAxesCombined, CircleDollarSign, GraduationCap, LayoutDashboard, LogOut, MessageSquare, Settings, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/students", label: "Students", icon: GraduationCap, roles: ["admin", "teacher"] },
  { to: "/teachers", label: "Teachers", icon: Users, roles: ["admin"] },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck, roles: ["admin", "teacher", "student", "parent"] },
  { to: "/fees", label: "Fees", icon: CircleDollarSign, roles: ["admin", "parent"] },
  { to: "/academics", label: "Academics", icon: BookOpen, roles: ["admin", "teacher", "student"] },
  { to: "/reports", label: "Reports", icon: ChartNoAxesCombined, roles: ["admin", "teacher"] },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/settings", label: "Settings", icon: Settings }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">S</span><span>School<span className="brand-light">Sphere</span></span></div>
      <div className="school-label">SCHOOL MANAGEMENT</div>
      <nav className="nav-list">
        {links.filter(link => !link.roles || link.roles.includes(user?.role)).map(({ to, label, icon: Icon }) =>
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18}/><span>{label}</span></NavLink>
        )}
      </nav>
      <div className="sidebar-bottom"><div className="profile-mini"><div className="avatar">{name.charAt(0) || "U"}</div><div><strong>{name || "User"}</strong><small>{user?.role}</small></div></div><button className="logout" onClick={() => { logout(); navigate("/login"); }} aria-label="Log out"><LogOut size={18}/></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div><span className="eyebrow">WORKSPACE</span><strong>Academic Session 2026–27</strong></div><div className="top-user"><span className="status-dot"/><span>{name}</span><span className="role-chip">{user?.role}</span></div></header>
      <div className="page-content"><Outlet /></div>
    </main>
  </div>;
}
