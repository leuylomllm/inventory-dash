import {
  BarChart3,
  Bell,
  ChevronDown,
  FolderOpen,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  Truck,
  User,
  X,
} from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const menuItems = [
  { icon: BarChart3, path: "/", label: "Dashboard", roles: ["admin"] },
  { icon: Package, path: "/products", label: "Products", roles: ["admin", "staff", "customer"] },
  { icon: FolderOpen, path: "/categories", label: "Categories", roles: ["admin"] },
  { icon: ShoppingCart, path: "/order", label: "Orders", roles: ["admin", "staff", "customer"] },
  { icon: Truck, path: "/supplier", label: "Suppliers", roles: ["admin"] },
  { icon: User, path: "/user", label: "Users", roles: ["admin"] },
  { icon: User, path: "/profile", label: "Profile", roles: ["admin", "staff", "customer"] },
];

const menuGroups = [
  { label: "Main", paths: ["/", "/products", "/order"] },
  { label: "Management", paths: ["/categories", "/supplier", "/user", "/profile"] },
];

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePath, setActivePath] = useState(location.pathname);

  const handleNavigate = (path: string) => {
    setActivePath(path);
    navigate(path);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const userRole = user?.role_name || "";
  const filteredMenuItems = menuItems.filter((item) => item.roles.includes(userRole));

  const getGroupItems = (paths: string[]) =>
    filteredMenuItems.filter((item) => paths.includes(item.path));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Syne:wght@600;700&display=swap');

        .ims-shell * { box-sizing: border-box; }

        .ims-shell {
          --sidebar-bg: #0f1117;
          --sidebar-border: rgba(255,255,255,0.07);
          --accent: #6C63FF;
          --accent-soft: rgba(108,99,255,0.12);
          --accent-glow: rgba(108,99,255,0.28);
          --body-bg: #F6F7FB;
          --card-bg: #ffffff;
          --border: #E8E9F0;
          --text-dark: #1A1B2E;
          --text-mid: #5A5D7A;
          --text-muted-sidebar: #8B8FA8;
          --text-dim-sidebar: #555870;
          --green: #22C55E;
          --red: #EF4444;
          font-family: 'DM Sans', sans-serif;
        }

        /* Sidebar nav item active accent bar */
        .ims-nav-item-active::before {
          content: '';
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 35px;
          background: var(--accent);
          border-radius: 0 3px 3px 0;
        }
      `}</style>

      <div
        className="ims-shell"
        style={{
          height: "100vh",
          display: "flex",
          background: "var(--body-bg)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* ── SIDEBAR ── */}
        <aside
          style={{
            width: 250,
            background: "var(--sidebar-bg)",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            borderRight: "1px solid var(--sidebar-border)",
            position: "fixed" as const,
            top: 0,
            left: 0,
            bottom: 0,
            zIndex: 50,
            transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
            transition: "transform 0.25s ease",
          }}
          className="lg:!transform-none lg:!static"
        >
          {/* Brand */}
          <div
            style={{
              padding: "20px 18px 16px",
              borderBottom: "1px solid var(--sidebar-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Package size={18} color="#fff" />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'Syne', sans-serif",
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#fff",
                    lineHeight: 1.1,
                  }}
                >
                  Inventory MS
                </div>
                <div style={{ fontSize: 10, color: "var(--text-dim-sidebar)", marginTop: 1 }}>
                  Management System
                </div>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-muted-sidebar)",
                cursor: "pointer",
                padding: 4,
                display: "flex",
                alignItems: "center",
              }}
              className="lg:hidden"
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: "14px 10px", overflowY: "auto" as const }}>
            {menuGroups.map((group) => {
              const items = getGroupItems(group.paths);
              if (items.length === 0) return null;
              return (
                <div key={group.label} style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      fontSize: 9,
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase" as const,
                      color: "var(--text-dim-sidebar)",
                      padding: "6px 8px 4px",
                    }}
                  >
                    {group.label}
                  </div>
                  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" as const, gap: 2 }}>
                    {items.map((item) => {
                      const isActive = activePath === item.path;
                      return (
                        <li key={item.path}>
                          <button
                            onClick={() => handleNavigate(item.path)}
                            className={isActive ? "ims-nav-item-active border-l-2 border-l-gray-400" : ""}
                            style={{
                              width: "100%",
                              display: "flex",
                              alignItems: "center",
                              gap: 9,
                              padding: "8px 10px",
                              borderRadius: 8,
                              border: isActive
                                ? "1px solid var(--accent-glow)"
                                : "1px solid transparent",
                              background: isActive ? "var(--accent-soft)" : "transparent",
                              color: isActive ? "#fff" : "var(--text-muted-sidebar)",
                              fontSize: 15,
                              fontWeight: 500,
                              cursor: "pointer",
                              fontFamily: "'DM Sans', sans-serif",
                              textAlign: "left" as const,
                              position: "relative" as const,
                              transition: "all 0.15s",
                            }}
                          >
                            <item.icon size={15} />
                            {item.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>

          {/* Footer */}
          <div
            style={{
              padding: "12px 10px 16px",
              borderTop: "1px solid var(--sidebar-border)",
              display: "flex",
              flexDirection: "column" as const,
              gap: 6,
            }}
          >
            <button
              onClick={handleLogout}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                padding: "9px",
                borderRadius: 8,
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.15)",
                color: "#F87171",
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              <LogOut size={13} />
              Logout
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "6px",
                borderRadius: 6,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid var(--sidebar-border)",
              }}
            >
              <div
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: "var(--green)",
                }}
              />
              <span style={{ fontSize: 10, color: "var(--text-dim-sidebar)" }}>
                Version 1.0.0
              </span>
            </div>
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              zIndex: 40,
            }}
            className="lg:hidden"
          />
        )}

        {/* ── RIGHT SIDE ── */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column" as const,
            overflow: "hidden",
            marginLeft: 0,
          }}
          className="lg:ml-[228px]"
        >
          {/* Header */}
          <header
            style={{
              height: 60,
              background: "var(--card-bg)",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 24px",
              flexShrink: 0,
              position: "sticky" as const,
              top: 0,
              zIndex: 30,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {/* Mobile menu button */}
              <button
                onClick={() => setSidebarOpen(true)}
                style={{
                  background: "var(--body-bg)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--text-mid)",
                  cursor: "pointer",
                  padding: "6px 8px",
                  display: "flex",
                  alignItems: "center",
                }}
                className="lg:hidden"
              >
                <Menu size={18} />
              </button>

              <div>
                <div
                  style={{
                    fontFamily: "'Syne', sans-serif",
                    fontSize: 17,
                    fontWeight: 700,
                    color: "var(--text-dark)",
                    lineHeight: 1.1,
                  }}
                >
                  {filteredMenuItems.find((item) => item.path === activePath)?.label || "Dashboard"}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-mid)", marginTop: 1 }}>
                  Welcome back, {user?.username || userRole}!
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {/* Search */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  background: "var(--body-bg)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  padding: "6px 12px",
                  color: "var(--text-mid)",
                  fontSize: 12,
                  cursor: "pointer",
                }}
                className="hidden md:flex"
              >
                <Search size={13} />
                Search...
              </div>

              {/* Bell */}
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: "var(--body-bg)",
                  border: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  position: "relative" as const,
                  color: "var(--text-mid)",
                }}
              >
                <Bell size={15} />
                <span
                  style={{
                    position: "absolute",
                    top: 7,
                    right: 7,
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "var(--red)",
                    border: "1.5px solid var(--card-bg)",
                  }}
                />
              </div>

              {/* Avatar */}
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                {userRole.charAt(0).toUpperCase()}
              </div>

              <ChevronDown size={14} color="var(--text-mid)" />
            </div>
          </header>

          {/* Page Content */}
          <main style={{ flex: 1, overflowY: "auto" as const }}>
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
};

export default Layout;