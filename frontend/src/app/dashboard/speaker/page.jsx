"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import {
  ChipSelect,
  ScaleButtons,
  YesNoToggle,
} from "@/components/feedback/FeedbackControls";

function formatDate(value) {
  if (!value) return "--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString();
}

function statusBadge(status) {
  const label = (status || "pending").toLowerCase();
  if (label === "accepted") return "bg-[#e8f3fc] text-[#1f4f72]";
  if (label === "rejected") return "bg-[#ffe9ec] text-[#8d2437]";
  return "bg-[#f2f8fd] text-[#2f77a9]";
}

const lectureCatalog = [
  {
    title: "Python for ML Beginners",
    abstract: "A practical introduction to machine learning concepts with beginner-friendly Python demos.",
  },
  {
    title: "Neural Networks from Scratch",
    abstract: "Build a simple neural network step-by-step to understand forward and backward passes.",
  },
  {
    title: "Computer Vision Projects with YOLO",
    abstract: "Apply YOLO models to real-world vision tasks and understand deployment workflows.",
  },
  {
    title: "Real-time Object Detection",
    abstract: "Optimize object detection pipelines for live video streams and edge devices.",
  },
  {
    title: "Model Deployment with FastAPI",
    abstract: "Serve ML models with FastAPI, including inference endpoints, validation, and monitoring tips.",
  },
  {
    title: "Streamlit for AI Apps",
    abstract: "Build interactive AI demos quickly using Streamlit components and best practices.",
  },
];

export default function SpeakerDashboard() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    organizer_support_rating: 0,
    communication_clarity_rating: 0,
    venue_ready: null,
    venue_issues: [],
    schedule_rating: 0,
    host_coordination_rating: 0,
    speak_again: null,
    highlight_tags: [],
    host_experience: "",
    organizer_experience: "",
    institute_experience: "",
    comments: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/requests/speaker/");
        setRequests(res.data || []);
        if (res.data?.length) {
          setSelected(res.data[0]);
        }
      } catch (err) {
        const status = err?.response?.status;
        const message = err?.response?.data?.error || "";
        if (status === 401 || status === 403 || status === 404) {
          setAccessDenied(true);
          if (message.toLowerCase().includes("not approved")) {
            router.push("/speakers/becomespeaker?status=pending");
            return;
          }
          router.push("/");
          return;
        }
        console.error("Failed to load speaker requests", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const openFeedbackModal = () => {
    setIsFeedbackOpen(true);
  };

  const closeFeedbackModal = () => {
    setIsFeedbackOpen(false);
  };

  const handleSubmitFeedback = async () => {
    if (!selected) return;
    try {
      await api.post("/feedback/speaker/", {
        speaker_request_id: selected.id,
        organizer_support_rating: feedbackForm.organizer_support_rating || null,
        communication_clarity_rating: feedbackForm.communication_clarity_rating || null,
        venue_ready: feedbackForm.venue_ready,
        venue_issues: feedbackForm.venue_issues,
        schedule_rating: feedbackForm.schedule_rating || null,
        host_coordination_rating: feedbackForm.host_coordination_rating || null,
        speak_again: feedbackForm.speak_again,
        highlight_tags: feedbackForm.highlight_tags,
        host_experience: feedbackForm.host_experience,
        organizer_experience: feedbackForm.organizer_experience,
        institute_experience: feedbackForm.institute_experience,
        comments: feedbackForm.comments,
      });
      setFeedbackForm({
        organizer_support_rating: 0,
        communication_clarity_rating: 0,
        venue_ready: null,
        venue_issues: [],
        schedule_rating: 0,
        host_coordination_rating: 0,
        speak_again: null,
        highlight_tags: [],
        host_experience: "",
        organizer_experience: "",
        institute_experience: "",
        comments: "",
      });
      setIsFeedbackOpen(false);
    } catch (err) {
      console.error("Failed to submit speaker feedback", err);
    }
  };

  const recentActivity = useMemo(() => requests.slice(0, 4), [requests]);

  if (accessDenied) {
    return null;
  }

  return (
    <section className="section-shell py-8 md:py-12">
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#2f77a9]">
          Speaker Workspace
        </p>
        <h1 className="text-4xl font-extrabold text-[#12364f] md:text-5xl">
          Speaker Dashboard
        </h1>
        <p className="mt-3 max-w-3xl text-[#486980]">
          Track your invitations, review event details, and keep a record of your past talks.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="surface-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#12364f]">All Time Talks</h2>
            <span className="text-sm text-[#4a6a81]">
              {lectureCatalog.length} total
            </span>
          </div>
          <div className="space-y-3">
            {lectureCatalog.map((lecture, index) => (
              <div
                key={lecture.title}
                className="w-full rounded-2xl border border-[#d7e4ee] bg-white px-5 py-4 text-left"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2f77a9]">
                  Lecture {index + 1}
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#12364f]">
                  {lecture.title}
                </h3>
                <p className="mt-2 text-sm text-[#4a6a81]">
                  {lecture.abstract}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="surface-card p-6">
            <h2 className="text-lg font-bold text-[#12364f]">Talk Details</h2>
            {!selected && <p className="mt-4 text-[#4a6a81]">Select a talk to see details.</p>}

            {selected && (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-bold text-[#12364f]">
                      {selected.event_title}
                    </h3>
                    <p className="mt-2 text-sm text-[#4a6a81]">
                      Organizer: {selected.organizer_name || "--"}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] ${statusBadge(selected.status)}`}>
                    {selected.status || "pending"}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 text-sm text-[#45657b]">
                  <p><b>Date:</b> {formatDate(selected.start_date)} to {formatDate(selected.end_date)}</p>
                  <p><b>Location:</b> {selected.city || "--"}{selected.state ? `, ${selected.state}` : ""}{selected.country ? `, ${selected.country}` : ""}</p>
                  <p><b>Lecture:</b> {selected.lecture || "--"} ({selected.lecture_language || "--"})</p>
                  <p><b>Talk Format:</b> {selected.talk_format || "--"}</p>
                  <p><b>Host:</b> {selected.host_name || "--"} ({selected.host_type || "--"})</p>
                  <p><b>Duration:</b> {selected.duration_days ? `${selected.duration_days} day(s)` : "--"}</p>
                </div>

                <div className="mt-5">
                  <p className="text-sm font-semibold text-[#1f3d56]">Description</p>
                  <p className="mt-2 text-sm text-[#4a6a81]">
                    {selected.description || selected.reason || "No description provided."}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={openFeedbackModal}
                    className="rounded-full bg-[#1f4f72] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#16384f]"
                  >
                    Speaker Feedback Form
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="surface-card p-6">
            <h2 className="text-lg font-bold text-[#12364f]">Recent Activity</h2>
            {loading && <p className="mt-3 text-[#4a6a81]">Loading activity...</p>}
            {!loading && recentActivity.length === 0 && (
              <p className="mt-3 text-[#4a6a81]">No recent activity yet.</p>
            )}
            {!loading && recentActivity.length > 0 && (
              <div className="mt-3 space-y-3">
                {recentActivity.map((item) => (
                  <div key={item.id} className="rounded-xl border border-[#e3edf5] bg-[#f8fbfe] px-4 py-3 text-sm text-[#24465e]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{item.event_title}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge(item.status)}`}>
                        {item.status || "pending"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#5a788e]">
                      {formatDate(item.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <SpeakerFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={closeFeedbackModal}
        feedbackForm={feedbackForm}
        setFeedbackForm={setFeedbackForm}
        onSubmit={handleSubmitFeedback}
      />
    </section>
  );
}

function SpeakerFeedbackModal({ isOpen, onClose, feedbackForm, setFeedbackForm, onSubmit }) {
  if (!isOpen) return null;

  const requiredChecks = [
    feedbackForm.organizer_support_rating > 0,
    feedbackForm.communication_clarity_rating > 0,
    feedbackForm.venue_ready !== null,
    feedbackForm.schedule_rating > 0,
    feedbackForm.host_coordination_rating > 0,
    feedbackForm.speak_again !== null,
  ];
  const completedCount = requiredChecks.filter(Boolean).length;
  const totalCount = requiredChecks.length;
  const progress = Math.round((completedCount / totalCount) * 100);
  const canSubmit = completedCount === totalCount;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 px-4 py-10">
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-[#12364f]">Speaker Feedback</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-[#4a6a81] hover:bg-[#f2f7fb]"
          >
            Close
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[#e3edf5] bg-[#f8fbfe] p-4">
          <div className="flex flex-wrap items-center justify-between text-sm text-[#45657b]">
            <span className="font-semibold text-[#1f4f72]">Completion</span>
            <span>{completedCount} / {totalCount}</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-white">
            <div
              className="h-2 rounded-full bg-[#1f4f72] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#5a788e]">
            Quick feedback helps organizers improve the next session.
          </p>
        </div>

        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">
              Organizer support quality
            </p>
            <p className="mt-1 text-xs text-[#5a788e]">
              How supportive was the organizer before and during the event?
            </p>
            <div className="mt-3">
              <ScaleButtons
                value={feedbackForm.organizer_support_rating}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, organizer_support_rating: value }))
                }
                ariaLabel="Organizer support rating"
                options={[
                  { value: 1, label: "1 - Poor" },
                  { value: 2, label: "2" },
                  { value: 3, label: "3 - Ok" },
                  { value: 4, label: "4" },
                  { value: 5, label: "5 - Excellent" },
                ]}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">
              Communication clarity
            </p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Were instructions and updates clear and timely?
            </p>
            <div className="mt-3">
              <ScaleButtons
                value={feedbackForm.communication_clarity_rating}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, communication_clarity_rating: value }))
                }
                ariaLabel="Communication clarity rating"
                options={[
                  { value: 1, label: "1 - Unclear" },
                  { value: 2, label: "2" },
                  { value: 3, label: "3 - Average" },
                  { value: 4, label: "4" },
                  { value: 5, label: "5 - Excellent" },
                ]}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">
              Venue and tech readiness
            </p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Was the venue fully ready for your session?
            </p>
            <div className="mt-3">
              <YesNoToggle
                value={feedbackForm.venue_ready}
                onChange={(value) => setFeedbackForm((prev) => ({ ...prev, venue_ready: value }))}
              />
            </div>
            {feedbackForm.venue_ready === false && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2f77a9]">
                  What went wrong?
                </p>
                <div className="mt-2">
                  <ChipSelect
                    value={feedbackForm.venue_issues}
                    onChange={(value) => setFeedbackForm((prev) => ({ ...prev, venue_issues: value }))}
                    options={["Audio", "Projector", "Internet", "Stage", "Seating", "Timing"]}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Schedule organization</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Did the event run on time and keep the flow smooth?
            </p>
            <div className="mt-3">
              <ScaleButtons
                value={feedbackForm.schedule_rating}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, schedule_rating: value }))
                }
                ariaLabel="Schedule organization rating"
                options={[
                  { value: 1, label: "1 - Poor" },
                  { value: 2, label: "2" },
                  { value: 3, label: "3 - Ok" },
                  { value: 4, label: "4" },
                  { value: 5, label: "5 - Great" },
                ]}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Host coordination</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              How well did the host/MC coordinate your session?
            </p>
            <div className="mt-3">
              <ScaleButtons
                value={feedbackForm.host_coordination_rating}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, host_coordination_rating: value }))
                }
                ariaLabel="Host coordination rating"
                options={[
                  { value: 1, label: "1 - Poor" },
                  { value: 2, label: "2" },
                  { value: 3, label: "3 - Ok" },
                  { value: 4, label: "4" },
                  { value: 5, label: "5 - Great" },
                ]}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">
              Would you speak again for this organizer?
            </p>
            <div className="mt-3">
              <YesNoToggle
                value={feedbackForm.speak_again}
                onChange={(value) => setFeedbackForm((prev) => ({ ...prev, speak_again: value }))}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">What went well?</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Select all highlights that stood out.
            </p>
            <div className="mt-3">
              <ChipSelect
                value={feedbackForm.highlight_tags}
                onChange={(value) => setFeedbackForm((prev) => ({ ...prev, highlight_tags: value }))}
                options={[
                  "Team support",
                  "Audience engagement",
                  "Logistics",
                  "Content alignment",
                  "Hospitality",
                  "Promotion",
                ]}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Additional notes</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Optional notes for the organizer. 200 characters max.
            </p>
            <textarea
              rows={3}
              maxLength={200}
              value={feedbackForm.comments}
              onChange={(e) =>
                setFeedbackForm((prev) => ({ ...prev, comments: e.target.value }))
              }
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
            />
          </div>

          <div className="rounded-2xl border border-dashed border-[#d7e4ee] bg-[#fbfdff] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2f77a9]">
              Optional detail
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1f4f72]">
              Internal notes for your own record
            </p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <label className="block text-xs font-semibold text-[#1f4f72]">
                Host experience
                <textarea
                  rows={2}
                  value={feedbackForm.host_experience}
                  onChange={(e) =>
                    setFeedbackForm((prev) => ({ ...prev, host_experience: e.target.value }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
                />
              </label>
              <label className="block text-xs font-semibold text-[#1f4f72]">
                Organizer experience
                <textarea
                  rows={2}
                  value={feedbackForm.organizer_experience}
                  onChange={(e) =>
                    setFeedbackForm((prev) => ({ ...prev, organizer_experience: e.target.value }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
                />
              </label>
              <label className="block text-xs font-semibold text-[#1f4f72] md:col-span-2">
                Institute experience
                <textarea
                  rows={2}
                  value={feedbackForm.institute_experience}
                  onChange={(e) =>
                    setFeedbackForm((prev) => ({ ...prev, institute_experience: e.target.value }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-sm font-semibold text-[#4a6a81] hover:bg-[#f2f7fb]"
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-full bg-[#1f4f72] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#16384f] disabled:cursor-not-allowed disabled:opacity-70"
            onClick={onSubmit}
            disabled={!canSubmit}
            aria-disabled={!canSubmit}
          >
            Submit Feedback
          </button>
        </div>
      </div>
    </div>
  );
}
