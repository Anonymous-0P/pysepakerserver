"use client";

import { useState } from "react";
import Link from "next/link";
import { registerUser } from "../../../services/authService";
import FormStatus from "@/components/forms/FormStatus";

export default function RegisterPage() {
  const fieldLabels = {
    username: "Username",
    email: "Email",
    password: "Password",
    role: "Role",
    organizer_community_affiliation: "Community affiliation",
    organizer_community_name: "Community name",
  };
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "organizer",
    organizer_community_affiliation: "",
    organizer_community_name: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      if (name === "role") {
        return {
          ...prev,
          role: value,
          organizer_community_affiliation:
            value === "organizer" ? prev.organizer_community_affiliation : "",
          organizer_community_name:
            value === "organizer" ? prev.organizer_community_name : "",
        };
      }
      if (name === "organizer_community_affiliation") {
        return {
          ...prev,
          organizer_community_affiliation: value,
          organizer_community_name:
            value === "yes" ? prev.organizer_community_name : "",
        };
      }
      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setLoading(true);

    try {
      if (form.role === "organizer") {
        if (form.organizer_community_affiliation !== "yes") {
          setStatus({
            type: "error",
            message: "Organizers must be affiliated with a Python community.",
          });
          setLoading(false);
          return;
        }
        if (!form.organizer_community_name.trim()) {
          setStatus({
            type: "error",
            message: "Please enter the name of your Python community.",
          });
          setLoading(false);
          return;
        }
      }
      await registerUser(form);
      setStatus({
        type: "success",
        message: "Registration successful. Please check your email to verify your account.",
      });
    } catch (err) {
      const normalizeMessages = (value) => {
        if (!value) return [];
        if (Array.isArray(value)) return value.filter(Boolean);
        if (typeof value === "string") return [value];
        if (typeof value === "object") {
          return Object.values(value).flatMap((item) => normalizeMessages(item));
        }
        return [];
      };

      const buildDetailsMessage = (details) => {
        if (!details || typeof details !== "object") return "";
        const parts = [];
        Object.entries(details).forEach(([field, messages]) => {
          const normalized = normalizeMessages(messages);
          if (!normalized.length) return;
          if (field === "non_field_errors") {
            parts.push(...normalized);
            return;
          }
          const label = fieldLabels[field] || field;
          normalized.forEach((message) => {
            parts.push(`${label}: ${message}`);
          });
        });
        return parts.join(" | ");
      };

      const data = err?.response?.data;
      const detailsMessage = buildDetailsMessage(data?.details);
      const fallbackMessage = data?.error || data?.detail || "Registration failed";

      setStatus({
        type: "error",
        message: detailsMessage || fallbackMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-shell py-10">
      <div className="mx-auto max-w-md surface-card p-7 md:p-8">
        <h1 className="text-3xl font-extrabold text-[#12364f]">Create account</h1>
        <p className="mt-2 text-sm text-[#4a6a81]">
          Join PySpeaker and start requesting or sharing Python talks.
        </p>

        <div className="mt-4">
          <FormStatus status={status} />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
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

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              Register As
            </label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="field"
              required
            >
              <option value="organizer">Organizer</option>
              <option value="speaker">Speaker</option>
            </select>
          </div>

          {form.role === "organizer" && (
            <>
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
                  Are you affiliated with any Python community?
                </label>
                <select
                  name="organizer_community_affiliation"
                  value={form.organizer_community_affiliation}
                  onChange={handleChange}
                  className="field"
                  required
                >
                  <option value="">Select option</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              {form.organizer_community_affiliation === "yes" && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
                    Community name*
                  </label>
                  <input
                    type="text"
                    name="organizer_community_name"
                    value={form.organizer_community_name}
                    onChange={handleChange}
                    className="field"
                    required
                    placeholder="Enter community name"
                  />
                </div>
              )}
            </>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="mt-5 text-sm text-[#4a6a81]">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-semibold text-[#1f4f72] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}
