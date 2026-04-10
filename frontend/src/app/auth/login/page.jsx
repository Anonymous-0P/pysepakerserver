"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const requestedRole = searchParams.get("role");
  const verified = searchParams.get("verified");
  const roleLabel = requestedRole
    ? `${requestedRole.charAt(0).toUpperCase()}${requestedRole.slice(1)} Login`
    : null;

  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/dashboard/admin");
    router.prefetch("/dashboard/employee");
    router.prefetch("/dashboard/organizer");
    router.prefetch("/dashboard/speaker");
  }, [router]);

  useEffect(() => {
    if (!verified) return;
    if (verified === "1") {
      setNotice({
        type: "success",
        message: "Email verified successfully. You can log in now.",
      });
    } else if (verified === "0") {
      setNotice({
        type: "error",
        message: "Verification link is invalid or expired. Please register again.",
      });
    }
  }, [verified]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice(null);

    try {
      const res = await login({
        username: form.username,
        password: form.password,
      });

      // Always return to the main website after login.
      router.push("/");
    } catch (err) {
      console.error(err.response?.data || err);
      setError(err.response?.data?.error || "Invalid username or password");
      setSubmitting(false);
    }
  };

  return (
    <section className="section-shell py-10">
      <div className="mx-auto max-w-md surface-card p-7 md:p-8">
        <h1 className="text-3xl font-extrabold text-[#12364f]">
          {roleLabel || "Welcome back"}
        </h1>

        <p className="mt-2 text-sm text-[#4a6a81]">
          Sign in to manage speaker requests and submissions.
        </p>

        {notice && (
          <p
            className={`mt-4 rounded-xl border px-3 py-2 text-sm ${
              notice.type === "success"
                ? "border-[#bfe3d2] bg-[#effaf4] text-[#1b5b3c]"
                : "border-[#f3c4c7] bg-[#fff4f5] text-[#8d2437]"
            }`}
          >
            {notice.message}
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-[#bfd8ec] bg-[#edf6ff] px-3 py-2 text-sm text-[#1f4f72]">
            {error}
          </p>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              className="field"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                className="field pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4a6a81] hover:text-[#1f4f72]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.58 10.58A2 2 0 0 0 12 14a2 2 0 0 0 1.42-.58" />
                    <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c5 0 8.27 3.11 10 7-0.65 1.45-1.46 2.63-2.42 3.58" />
                    <path d="M6.61 6.61C4.5 7.85 2.9 9.68 2 12c1.73 3.89 5 7 10 7 1.18 0 2.28-.17 3.29-.49" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="mt-5 text-sm text-[#4a6a81]">
          New here?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-[#1f4f72] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
