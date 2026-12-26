
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Ambulance,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crosshair,
  FileText,
  Hospital,
  LayoutDashboard,
  Map,
  MapPin,
  Menu,
  Navigation,
  Radio,
  Route,
  Search,
  Settings,
  ShieldCheck,
  Siren,
  Truck,
  Users,
  X,
  Zap,
} from "lucide-react";

import GISMap from "./GISMap";
import "./index.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Live Map & GIS", icon: Map },
  { name: "Hospitals", icon: Hospital },
  { name: "Ambulance Fleet", icon: Ambulance },
  { name: "Accident Management", icon: AlertTriangle },
  { name: "Hotspot Detection", icon: Crosshair },
  { name: "Ambulance Placement", icon: Truck },
  { name: "Emergency Dispatch", icon: Siren },
  { name: "Route Optimization", icon: Route },
  { name: "Analytics & Reports", icon: BarChart3 },
];

const modules = [
  {
    title: "Live Map & GIS",
    description: "Explore hospitals, districts and emergency locations.",
    icon: Map,
    color: "blue",
  },
  {
    title: "Hospital Management",
    description: "Manage hospital locations and emergency facilities.",
    icon: Hospital,
    color: "green",
  },
  {
    title: "Ambulance Fleet",
    description: "Monitor ambulance availability and fleet information.",
    icon: Ambulance,
    color: "purple",
  },
  {
    title: "Accident Management",
    description: "Manage and analyze road accident records.",
    icon: AlertTriangle,
    color: "orange",
  },
  {
    title: "Hotspot Detection",
    description: "Identify accident-prone locations using ML.",
    icon: Crosshair,
    color: "red",
  },
  {
    title: "Ambulance Placement",
    description: "Analyze optimal ambulance coverage locations.",
    icon: Truck,
    color: "cyan",
  },
  {
    title: "Emergency Dispatch",
    description: "Simulate emergency ambulance dispatch.",
    icon: Siren,
    color: "pink",
  },
  {
    title: "Route Optimization",
    description: "Explore optimized routes to emergency locations.",
    icon: Navigation,
    color: "indigo",
  },
  {
    title: "Analytics & Reports",
    description: "View project analytics and performance reports.",
    icon: BarChart3,
    color: "yellow",
  },
];

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={21} />
      </div>

      <div className="stat-details">
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{subtitle}</span>
      </div>
    </div>
  );
}

function Infrastructure() {
  const services = [
    { name: "Frontend Application", status: "Operational" },
    { name: "GIS Map Service", status: "Under Development" },
    { name: "Backend API", status: "Not Connected" },
    { name: "PostgreSQL + PostGIS", status: "Not Connected" },
    { name: "ML Prediction Engine", status: "Under Development" },
  ];

  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <h3>System Infrastructure</h3>
          <p>Project component status</p>
        </div>
        <Settings size={19} />
      </div>

      <div className="infrastructure-list">
        {services.map((service) => (
          <div className="infrastructure-item" key={service.name}>
            <div className="infra-name">
              <span className="infra-dot" />
              <span>{service.name}</span>
            </div>

            <span className="infra-status">{service.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityPanel() {
  const activities = [
    {
      title: "Dashboard initialized",
      description: "SafeRoute AI frontend is running.",
      time: "Project setup",
      icon: CheckCircle2,
    },
    {
      title: "GIS module preparation",
      description: "Himachal Pradesh district map integration.",
      time: "In progress",
      icon: MapPin,
    },
    {
      title: "Data integration pending",
      description: "Official hospital and ambulance data required.",
      time: "Pending",
      icon: FileText,
    },
  ];

  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <h3>Recent Activity</h3>
          <p>Project development updates</p>
        </div>
        <Activity size={19} />
      </div>

      <div className="activity-list">
        {activities.map((item, index) => {
          const Icon = item.icon;

          return (
            <div className="activity-item" key={index}>
              <div className="activity-icon">
                <Icon size={17} />
              </div>

              <div className="activity-content">
                <h4>{item.title}</h4>
                <p>{item.description}</p>
                <span>{item.time}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Dashboard({ setActivePage }) {
  return (
    <div className="dashboard-content">
      <div className="welcome-banner">
        <div className="welcome-text">
          <span className="welcome-label">
            <Zap size={13} /> EMERGENCY INTELLIGENCE PLATFORM
          </span>

          <h1>Welcome to SafeRoute AI</h1>

          <p>
            AI-powered ambulance intelligence, accident analysis and
            emergency response planning for Himachal Pradesh.
          </p>

          <button
            className="banner-button"
            onClick={() => setActivePage("Live Map & GIS")}
          >
            Explore GIS Map <ArrowRight size={16} />
          </button>
        </div>

        <div className="banner-illustration">
          <div className="banner-circle">
            <Ambulance size={75} strokeWidth={1.2} />
          </div>
          <div className="banner-pulse">
            <Activity size={28} />
          </div>
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>Platform Overview</h2>
          <p>Current project data and infrastructure overview</p>
        </div>
        <span className="live-indicator">
          <span /> Development Mode
        </span>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Hospitals"
          value="—"
          subtitle="Data integration pending"
          icon={Hospital}
          color="blue"
        />

        <StatCard
          title="Ambulances"
          value="—"
          subtitle="Fleet data unverified"
          icon={Ambulance}
          color="green"
        />

        <StatCard
          title="Accident Records"
          value="—"
          subtitle="Verified records pending"
          icon={AlertTriangle}
          color="orange"
        />

        <StatCard
          title="Districts Covered"
          value="12"
          subtitle="Himachal Pradesh"
          icon={MapPin}
          color="purple"
        />
      </div>

      <div className="section-heading modules-heading">
        <div>
          <h2>Platform Modules</h2>
          <p>Explore the SafeRoute AI capabilities</p>
        </div>
      </div>

      <div className="modules-grid">
        {modules.map((module) => {
          const Icon = module.icon;

          return (
            <button
              className="module-card"
              key={module.title}
              onClick={() => setActivePage(
                module.title === "Hospital Management"
                  ? "Hospitals"
                  : module.title
              )}
            >
              <div className={`module-icon ${module.color}`}>
                <Icon size={22} />
              </div>

              <div className="module-card-text">
                <h3>{module.title}</h3>
                <p>{module.description}</p>
              </div>

              <ArrowUpRight className="module-arrow" size={17} />
            </button>
          );
        })}
      </div>

      <div className="bottom-grid">
        <Infrastructure />
        <ActivityPanel />
      </div>

      <div className="dashboard-footer">
        <ShieldCheck size={15} />
        SafeRoute AI · Himachal Pradesh · Development Version
      </div>
    </div>
  );
}

function PlaceholderPage({ page }) {
  const current = navigation.find((item) => item.name === page);
  const Icon = current?.icon || Activity;

  return (
    <div className="dashboard-content">
      <div className="section-heading">
        <div>
          <h2>{page}</h2>
          <p>SafeRoute AI project module</p>
        </div>
      </div>

      <div className="panel" style={{ padding: 30 }}>
        <div className="module-icon blue">
          <Icon size={30} />
        </div>

        <h2 style={{ marginTop: 18 }}>{page}</h2>

        <p style={{ color: "#718096", marginTop: 8 }}>
          This module is planned for a future development phase.
          Its functionality will be connected as the backend and
          verified datasets become available.
        </p>

        <div style={{ marginTop: 20 }}>
          <span className="infra-status">Under Development</span>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openPage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">
            <Activity size={25} />
          </div>

          <div className="brand-text">
            <h2>SafeRoute <span>AI</span></h2>
            <p>Emergency Intelligence</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {activePage === item.name && (
                  <span className="nav-active-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-emergency">
            <div className="emergency-icon">
              <Radio size={19} />
            </div>
            <div>
              <h4>SafeRoute AI</h4>
              <p>Development environment</p>
            </div>
          </div>

          <div className="sidebar-version">
            <span>Version 1.0.0</span>
            <span>© 2026</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              <span>SafeRoute AI</span>
              <span>/</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-search">
              <Search size={16} />
              <span>Search modules...</span>
            </div>

            <button className="notification-button">
              <Bell size={19} />
              <span />
            </button>

            <div className="profile">
              <div className="profile-avatar">SA</div>
              <div className="profile-text">
                <strong>Administrator</strong>
                <span>Project Admin</span>
              </div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        {activePage === "Live Map & GIS" ? (
          <GISMap />
        ) : activePage === "Dashboard" ? (
          <Dashboard setActivePage={openPage} />
        ) : (
          <PlaceholderPage page={activePage} />
        )}
      </main>
    </div>
  );
}

export default App;
