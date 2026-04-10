"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, logout } = useAuth();
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const [role, setRole] = useState(null);
  const [dashboardPending, setDashboardPending] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);

  const syncRole = () => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || null);
  };

  useEffect(() => {
    syncRole();
    window.addEventListener("storage", syncRole);
    return () => window.removeEventListener("storage", syncRole);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      syncRole();
    } else {
      setRole(null);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    setDashboardPending(false);
    setLogoutPending(false);
  }, [pathname]);

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/auth/login");
    router.prefetch("/auth/register");

    if (role === "employee") {
      router.prefetch("/dashboard/employee");
    }
    if (role === "admin") {
      router.prefetch("/dashboard/admin");
    }
    if (role === "speaker") {
      router.prefetch("/dashboard/speaker");
    }
    if (role === "organizer") {
      router.prefetch("/dashboard/organizer");
    }
  }, [role, router]);

  const handleLogout = () => {
    setLogoutPending(true);
    logout();
    router.push("/");
  };

  const getDashboardRoute = () => {
    if (role === "employee") return "/dashboard/employee";
    if (role === "admin") return "/dashboard/admin";
    if (role === "speaker") return "/dashboard/speaker";
    if (role === "organizer") return "/dashboard/organizer";
    return "/";
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-[#d5e2ec]/80 bg-white/85 backdrop-blur">
      <div className="section-shell flex items-center justify-between py-4">
        <Link href="/main" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#163953]">
          <img
            src="/brand/pyspeaker-logo.svg"
            alt="PySpeaker"
            className="h-7 w-7"
          />
          PySpeaker
        </Link>

        <div className="flex items-center gap-2 text-sm font-semibold text-[#26465d] md:gap-4">
          <Link
            href="/speakers"
            className="nav-link rounded-full px-3 py-2 transition hover:bg-[#f2f7fb] hover:text-[#12344c]"
          >
            Speakers
          </Link>

          <Link
            href="/request-speaker"
            className="nav-link rounded-full px-3 py-2 transition hover:bg-[#f2f7fb] hover:text-[#12344c]"
          >
            Request Speaker
          </Link>

          <Link
            href="/guidelines"
            className="nav-link rounded-full px-3 py-2 transition hover:bg-[#f2f7fb] hover:text-[#12344c]"
          >
            Guidelines
          </Link>

          {!isAuthenticated && (
            <div
              className="relative"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setLoginMenuOpen(false);
                }
              }}
            >
              <button
                type="button"
                className="rounded-full px-3 py-2 transition hover:bg-[#f2f7fb] hover:text-[#12344c]"
                onClick={() => setLoginMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={loginMenuOpen}
              >
                Login
              </button>
              {loginMenuOpen && (
                <div
                  className="absolute right-0 top-full z-40 mt-2 min-w-[180px] rounded-2xl border border-[#d7e4ee] bg-white py-2 text-sm shadow-lg"
                  role="menu"
                >
                  <Link
                    href="/auth/login?role=speaker"
                    className="block px-4 py-2 text-[#26465d] hover:bg-[#f2f7fb]"
                    onClick={() => setLoginMenuOpen(false)}
                  >
                    Speaker Login
                  </Link>
                  <Link
                    href="/auth/login?role=organizer"
                    className="block px-4 py-2 text-[#26465d] hover:bg-[#f2f7fb]"
                    onClick={() => setLoginMenuOpen(false)}
                  >
                    Organizer Login
                  </Link>
                  <Link
                    href="/auth/login?role=employee"
                    className="block px-4 py-2 text-[#26465d] hover:bg-[#f2f7fb]"
                    onClick={() => setLoginMenuOpen(false)}
                  >
                    Employee Login
                  </Link>
                </div>
              )}
            </div>
          )}

          {!isAuthenticated && (
            <Link href="/auth/register" className="btn-primary text-sm">
              Register
            </Link>
          )}

          {isAuthenticated && role && (
            <button
              type="button"
              disabled={dashboardPending}
              onClick={() => {
                setDashboardPending(true);
                router.push(getDashboardRoute());
              }}
              className="btn-secondary text-sm disabled:cursor-not-allowed disabled:opacity-70"
            >
              {dashboardPending
                ? "Opening..."
                : role === "employee"
                  ? "Employee's Dashboard"
                  : role === "admin"
                    ? "Admin Dashboard"
                    : role === "speaker"
                      ? "Speaker's Dashboard"
                      : role === "organizer"
                        ? "Organizer's Dashboard"
                        : "Dashboard"}
            </button>
          )}

          {isAuthenticated && (
            <button
              type="button"
              disabled={logoutPending}
              onClick={handleLogout}
              className="btn-secondary text-sm disabled:cursor-not-allowed disabled:opacity-70"
            >
              {logoutPending ? "Logging out..." : "Logout"}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
