
import {
  Activity,
  Ambulance,
  Building2,
  MapPin,
  AlertTriangle,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Navigation,
  Clock,
} from "lucide-react";

const statistics = [
  {
    title: "Registered Hospitals",
    value: "—",
    description: "Awaiting verified data",
    icon: Building2,
  },
  {
    title: "Available Ambulances",
    value: "—",
    description: "Awaiting verified data",
    icon: Ambulance,
  },
  {
    title: "Accident Records",
    value: "—",
    description: "Awaiting verified data",
    icon: AlertTriangle,
  },
  {
    title: "Districts Covered",
    value: "12",
    description: "Himachal Pradesh",
    icon: MapPin,
  },
];

const modules = [
  { name: "Hospital Management", icon: Building2, status: "Planned" },
  { name: "Ambulance Fleet", icon: Ambulance, status: "Planned" },
  { name: "Accident Analysis", icon: AlertTriangle, status: "Planned" },
  { name: "Hotspot Detection", icon: Activity, status: "Planned" },
  { name: "Ambulance Placement", icon: MapPin, status: "Planned" },
  { name: "Route Optimization", icon: Navigation, status: "Planned" },
];

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <Ambulance size={25} />
          </div>
          <div>
            <h2>SafeRoute AI</h2>
            <span>Emergency Intelligence</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <a href="#dashboard" className="nav-link active">
            <LayoutDashboard size={18} /> Dashboard
          </a>
          <a href="#hospitals" className="nav-link">
            <Building2 size={18} /> Hospitals
          </a>
          <a href="#ambulances" className="nav-link">
            <Ambulance size={18} /> Ambulance Fleet
          </a>
          <a href="#accidents" className="nav-link">
            <AlertTriangle size={18} /> Accident Management
          </a>
          <a href="#map" className="nav-link">
            <MapPin size={18} /> GIS & Live Map
          </a>
          <a href="#routes" className="nav-link">
            <Navigation size={18} /> Route Optimization
          </a>
          <a href="#settings" className="nav-link">
            <Settings size={18} /> Settings
          </a>
        </nav>

        <div className="sidebar-bottom">
          <ShieldCheck size={18} />
          <span>Development Environment</span>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="header">
          <div>
            <p className="eyebrow">HIMACHAL PRADESH, INDIA</p>
            <h1>Emergency Response Dashboard</h1>
            <p className="muted">
              Intelligent ambulance placement and emergency response system
            </p>
          </div>

          <div className="user-avatar">SR</div>
        </header>

        <section className="welcome">
          <div>
            <span className="welcome-tag">SAFEROUTE AI · PHASE 1</span>
            <h2>Smarter emergency response starts here.</h2>
            <p>
              Connecting hospitals, ambulance resources, accident intelligence
              and optimized emergency routes across Himachal Pradesh.
            </p>
            <span className="build-status">
              <span className="status-dot"></span>
              Foundation development in progress
            </span>
          </div>

          <Ambulance className="welcome-ambulance" size={90} />
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <h2>System Overview</h2>
              <p>Operational statistics will appear after verified data integration.</p>
            </div>
          </div>

          <div className="stats-grid">
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <article className="stat-card" key={item.title}>
                  <div className="stat-icon">
                    <Icon size={22} />
                  </div>
                  <p>{item.title}</p>
                  <h3>{item.value}</h3>
                  <span>{item.description}</span>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <h2>Platform Modules</h2>
              <p>Planned development components.</p>
            </div>
          </div>

          <div className="modules-grid">
            {modules.map((module) => {
              const Icon = module.icon;

              return (
                <article className="module-card" key={module.name}>
                  <div className="module-icon">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3>{module.name}</h3>
                    <span>{module.status}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <h2>Infrastructure</h2>
              <p>Development environment components.</p>
            </div>
          </div>

          <div className="infrastructure-grid">
            <div className="infra-card">
              <Activity size={22} />
              <h3>FastAPI Backend</h3>
              <span>Pending setup</span>
            </div>

            <div className="infra-card">
              <Building2 size={22} />
              <h3>PostgreSQL + PostGIS</h3>
              <span>Pending setup</span>
            </div>

            <div className="infra-card">
              <Clock size={22} />
              <h3>AI/ML Engine</h3>
              <span>Planned</span>
            </div>
          </div>
        </section>

        <footer>
          SafeRoute AI · Development Build · Version 0.1.0
        </footer>
      </main>
    </div>
  );
}

export default App;