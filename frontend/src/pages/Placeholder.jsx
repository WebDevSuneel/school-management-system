import { Construction } from "lucide-react";
import { useLocation } from "react-router-dom";

const labels = {
  students: "Student management", teachers: "Teacher management", attendance: "Attendance",
  fees: "Fees & payments", academics: "Academics", reports: "Reports & analytics",
  messages: "Communication", settings: "School settings"
};
export default function Placeholder() {
  const { pathname } = useLocation();
  const key = pathname.split("/")[1];
  return <div className="placeholder-page"><div className="placeholder-icon"><Construction size={28}/></div><span className="eyebrow">MODULE IN DEVELOPMENT</span><h1>{labels[key] || "School module"}</h1><p>This feature will be implemented in its own module with database models, API endpoints, validation and role-specific screens.</p><div className="module-note"><strong>Implementation pattern</strong><span>Model → Service → Controller → Route → React page</span></div></div>;
}
