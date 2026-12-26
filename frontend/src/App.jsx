
import { useState } from "react";
import {
  Activity, Ambulance, Building2, Map, MapPin, AlertTriangle,
  BrainCircuit, Route, BarChart3, Settings, Users, Search,
  Bell, Menu, X, Clock, ShieldCheck, TrendingUp, ChevronRight
} from "lucide-react";
import "./index.css";

const navigation = [
  { name: "Dashboard", icon: BarChart3 },
  { name: "Live Map & GIS", icon: Map },
  { name: "Hospitals", icon: Building2 },
  { name: "Ambulance Fleet", icon: Ambulance },
  { name: "Accident Management", icon: AlertTriangle },
  { name: "Hotspot Detection", icon: MapPin },
  { name: "Ambulance Placement", icon: BrainCircuit },
  { name: "Emergency Dispatch", icon: Activity },
  { name: "Route Optimization", icon: Route },
  { name: "Analytics & Reports", icon: TrendingUp },
];

const modules = [
  {
    title: "Hospital Management",
    description: "Manage hospital locations, facilities and emergency services.",
    icon: Building2,
    color: "blue",
    status: "Foundation",
  },
  {
    title: "Ambulance Fleet",
    description: "Manage ambulance locations, availability and capabilities.",
    icon: Ambulance,
    color: "green",
    status: "Foundation",
  },
  {
    title: "Accident Analysis",
    description: "Review accident records and identify regional patterns.",
    icon: AlertTriangle,
    color: "orange",
    status: "Data required",
  },
  {
    title: "Hotspot Detection",
    description: "Identify accident-prone areas using spatial analysis.",
    icon: MapPin,
    color: "purple",
    status: "Planned",
  },
  {
    title: "Optimal Placement",
    description: "Find suitable ambulance deployment locations.",
    icon: BrainCircuit,
    color: "cyan",
    status: "Planned",
  },
  {
    title: "Route Optimization",
    description: "Calculate efficient routes for emergency response.",
    icon: Route,
    color: "pink",
    status: "Planned",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Activity size={24} /></div>
          <div>
            <h2>SafeRoute <span>AI</span></h2>
            <p>Emergency Intelligence</p>
          </div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="nav-list">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.name}</span>
                {activePage === item.name && <span className="active-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot" />
            <div>
              <strong>Development Mode</strong>
              <small>Local environment</small>
            </div>
          </div>
          <button className="nav-item">
            <Settings size={18} />
            <span>Settings</span>
          </button>
          <div className="sidebar-footer">SAFEROUTE AI · HIMACHAL PRADESH</div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>
            <div>
              <p className="breadcrumb">Workspace / {activePage}</p>
              <h1>{activePage === "Dashboard" ? "Emergency Response Dashboard" : activePage}</h1>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="location-chip"><MapPin size={15} /> Himachal Pradesh</div>
            <button className="icon-button" aria-label="Search"><Search size={19} /></button>
            <button className="icon-button notification" aria-label="Notifications">
              <Bell size={19} /><span />
            </button>
            <div className="user-avatar">SA</div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-banner">
            <div className="welcome-text">
              <span className="eyebrow">INTELLIGENT EMERGENCY MANAGEMENT</span>
              <h2>Smarter emergency response<br />starts here.</h2>
              <p>Monitor emergency resources, analyze accident patterns and support faster response across Himachal Pradesh.</p>
              <button className="primary-button" onClick={() => setActivePage("Live Map & GIS")}>
                Explore GIS Map <ChevronRight size={17} />
              </button>
            </div>
            <div className="banner-visual">
              <div className="visual-ring ring-one" />
              <div className="visual-ring ring-two" />
              <div className="visual-center"><Activity size={42} /></div>
              <div className="visual-pin pin-one"><MapPin size={18} /></div>
              <div className="visual-pin pin-two"><Ambulance size={18} /></div>
              <div className="visual-pin pin-three"><Building2 size={18} /></div>
            </div>
          </section>

          <div className="section-heading">
            <div>
              <h2>Platform Overview</h2>
              <p>Verified operational statistics will appear here after data integration.</p>
            </div>
            <span className="demo-label">DATA NOT CONNECTED</span>
          </div>

          <section className="stats-grid">
            <StatCard icon={Building2} title="Hospitals" value="—" note="Awaiting verification" color="blue" />
            <StatCard icon={Ambulance} title="Ambulances" value="—" note="Fleet data pending" color="green" />
            <StatCard icon={AlertTriangle} title="Accident Records" value="—" note="Verified records pending" color="orange" />
            <StatCard icon={MapPin} title="Districts" value="12" note="Himachal Pradesh" color="purple" />
          </section>

          <section className="modules-section">
            <div className="section-heading">
              <div>
                <h2>Core Platform Modules</h2>
                <p>Manage resources and access SafeRoute AI capabilities.</p>
              </div>
              <button className="text-button" onClick={() => setActivePage("Analytics & Reports")}>
                View analytics <ChevronRight size={16} />
              </button>
            </div>

            <div className="modules-grid">
              {modules.map((module) => {
                const Icon = module.icon;
                return (
                  <button
                    className="module-card"
                    key={module.title}
                    onClick={() => setActivePage(module.title)}
                  >
                    <div className={`module-icon ${module.color}`}><Icon size={21} /></div>
                    <div className="module-status">{module.status}</div>
                    <h3>{module.title}</h3>
                    <p>{module.description}</p>
                    <div className="module-link">Open module <ChevronRight size={15} /></div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bottom-grid">
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>System Infrastructure</h3>
                  <p>Development components and integration status</p>
                </div>
                <ShieldCheck size={20} className="panel-icon" />
              </div>
              <div className="infrastructure-list">
                <Infrastructure name="React + Vite Frontend" status="Running" good />
                <Infrastructure name="FastAPI Backend" status="Not connected" />
                <Infrastructure name="PostgreSQL + PostGIS" status="Not connected" />
                <Infrastructure name="AI / ML Services" status="Planned" />
              </div>
            </div>

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Project Activity</h3>
                  <p>Development milestones</p>
                </div>
                <Clock size={20} className="panel-icon" />
              </div>
              <div className="activity-list">
                <ActivityItem title="Frontend initialized" detail="React + Vite environment" done />
                <ActivityItem title="Dashboard interface" detail="Current development stage" done />
                <ActivityItem title="Backend integration" detail="FastAPI setup pending" />
                <ActivityItem title="Database integration" detail="PostGIS setup pending" />
              </div>
            </div>
          </section>

          <footer className="page-footer">
            <span>SafeRoute AI · Intelligent Emergency Response Platform</span>
            <span>Prototype · Not for live emergency dispatch</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, title, value, note, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icon size={21} /></div>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function Infrastructure({ name, status, good }) {
  return (
    <div className="infrastructure-row">
      <span className="infra-name">{name}</span>
      <span className={`infra-status ${good ? "good" : ""}`}>
        <span />{status}
      </span>
    </div>
  );
}

function ActivityItem({ title, detail, done }) {
  return (
    <div className="activity-item">
      <div className={`activity-marker ${done ? "done" : ""}`}>
        {done ? "✓" : "·"}
      </div>
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
    </div>
  );
}

export default App;
