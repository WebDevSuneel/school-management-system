import { ArrowUpRight, CalendarDays, GraduationCap, IndianRupee, Users, UserRoundCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const stats = [
  { label: "Total students", value: "1,248", change: "+8.2%", icon: GraduationCap, tone: "blue" },
  { label: "Teaching staff", value: "86", change: "+3 this month", icon: Users, tone: "violet" },
  { label: "Attendance today", value: "94.6%", change: "+1.4%", icon: UserRoundCheck, tone: "green" },
  { label: "Fees collected", value: "₹8.4L", change: "This month", icon: IndianRupee, tone: "amber" }
];

export default function Dashboard() {
  const { user } = useAuth();
  const first = user?.firstName || "there";
  return <div className="dashboard">
    <div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Good morning, {first} <span className="wave">✦</span></h1><p>Here’s what’s happening at your school today.</p></div><button className="date-button"><CalendarDays size={17}/> December 24, 2026</button></div>
    <div className="welcome-banner"><div><span className="banner-kicker">SCHOOL AT A GLANCE</span><h2>Make every school day count.</h2><p>Manage your school operations from one connected workspace.</p></div><div className="banner-symbol"><GraduationCap size={74}/></div></div>
    <div className="section-heading"><div><h3>Key performance</h3><p>Snapshot of your school operations</p></div><span className="subtle-tag">DEMO DATA</span></div>
    <div className="stats-grid">{stats.map(({label,value,change,icon:Icon,tone}) => <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon size={20}/></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-change">{change}</span></article>)}</div>
    <div className="bottom-grid"><section className="content-card"><div className="card-heading"><div><h3>Today’s schedule</h3><p>Upcoming school activities</p></div><button className="text-btn">View calendar <ArrowUpRight size={15}/></button></div>{[["08:30 AM","Morning assembly","Main courtyard"],["10:15 AM","Science – Grade 8","Laboratory 02"],["12:00 PM","Parent-teacher meeting","Conference room"]].map(item=><div className="schedule-row" key={item[0]}><span className="schedule-time">{item[0]}</span><div className="schedule-dot"/><div className="schedule-info"><strong>{item[1]}</strong><small>{item[2]}</small></div></div>)}</section>
    <section className="content-card quick-card"><div className="card-heading"><div><h3>Quick actions</h3><p>Common administrative tasks</p></div></div><div className="quick-actions"><button><span className="quick-icon blue"><GraduationCap/></span><span><strong>Add student</strong><small>Register a new student</small></span><ArrowUpRight size={16}/></button><button><span className="quick-icon green"><UserRoundCheck/></span><span><strong>Mark attendance</strong><small>Record daily attendance</small></span><ArrowUpRight size={16}/></button><button><span className="quick-icon amber"><IndianRupee/></span><span><strong>Collect fees</strong><small>Record a fee payment</small></span><ArrowUpRight size={16}/></button></div></section></div>
    <p className="demo-disclaimer">This dashboard currently uses illustrative demo metrics. Live figures will be connected to the API as each module is implemented.</p>
  </div>;
}
