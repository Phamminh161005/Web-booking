import Sidebar from "@/components/agent/Sidebar/page";
import Header from "@/components/agent/Header/page";
import "./agent.css";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="agent-layout">
      <Sidebar />

      <div className="agent-content">
        <Header />

        <div className="agent-page">{children}</div>
      </div>
    </div>
  );
}
