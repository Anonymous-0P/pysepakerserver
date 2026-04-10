"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import {
  ChipSelect,
  RangeSlider,
  ScaleButtons,
  YesNoToggle,
} from "@/components/feedback/FeedbackControls";
import FormStatus from "@/components/forms/FormStatus";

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

function formatAffiliation(value) {
  if (value === "yes") return "Yes";
  if (value === "no") return "No";
  return value || "--";
}

const fieldGroups = [
  {
    title: "Event & Lecture",
    fields: [
      { key: "event_title", label: "Event title" },
      { key: "lecture", label: "Lecture title" },
      { key: "lecture_language", label: "Lecture language" },
      {
        key: "talk_format",
        label: "Talk format",
        type: "select",
        options: [
          { value: "in_person", label: "In person" },
          { value: "virtual", label: "Virtual" },
        ],
      },
      { key: "duration_days", label: "Duration (days)", type: "number" },
      { key: "audience_size", label: "Audience size", type: "number" },
      { key: "reason", label: "Reason", type: "textarea" },
      { key: "description", label: "Abstract / Description", type: "textarea" },
    ],
  },
  {
    title: "Organizer & Contact",
    fields: [
      { key: "organizer_name", label: "Organizer name" },
      { key: "organizer_email", label: "Organizer email", type: "email" },
      { key: "contact_name", label: "Contact name" },
      { key: "contact_email", label: "Contact email", type: "email" },
    ],
  },
  {
    title: "Host & Community",
    fields: [
      { key: "host_name", label: "Host name" },
      { key: "host_type", label: "Host type" },
      { key: "python_community", label: "Python community" },
      { key: "current_location", label: "Current location" },
    ],
  },
  {
    title: "Schedule & Location",
    fields: [
      { key: "start_date", label: "Start date", type: "date" },
      { key: "end_date", label: "End date", type: "date" },
      { key: "street_address", label: "Street address" },
      { key: "city", label: "City" },
      { key: "state", label: "State" },
      { key: "country", label: "Country" },
      { key: "postal_code", label: "Postal code" },
    ],
  },
];

function buildFormState(selected) {
  return {
    event_title: selected?.event_title || "",
    lecture: selected?.lecture || "",
    lecture_language: selected?.lecture_language || "",
    talk_format: selected?.talk_format || "in_person",
    duration_days: selected?.duration_days ? String(selected.duration_days) : "",
    audience_size: selected?.audience_size ? String(selected.audience_size) : "",
    reason: selected?.reason || "",
    description: selected?.description || "",
    organizer_name: selected?.organizer_name || "",
    organizer_email: selected?.organizer_email || "",
    contact_name: selected?.contact_name || "",
    contact_email: selected?.contact_email || "",
    host_name: selected?.host_name || "",
    host_type: selected?.host_type || "",
    python_community: selected?.python_community || "",
    current_location: selected?.current_location || "",
    start_date: selected?.start_date || "",
    end_date: selected?.end_date || "",
    street_address: selected?.street_address || "",
    city: selected?.city || "",
    state: selected?.state || "",
    country: selected?.country || "",
    postal_code: selected?.postal_code || "",
  };
}

export default function OrganizerDashboard() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState(buildFormState(null));
  const [saving, setSaving] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    overall_rating: 0,
    content_relevance_rating: 0,
    delivery_clarity_rating: 0,
    time_management_score: 5,
    audience_engagement: null,
    engagement_methods: [],
    invite_again: null,
    session_descriptor: "",
    overall_performance: "",
    comments: "",
  });
  const [feedbackRequestId, setFeedbackRequestId] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/requests/organizer/");
        setRequests(res.data || []);
        if (res.data?.length) {
          setSelected(res.data[0]);
        }
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          setAccessDenied(true);
          router.push("/");
          return;
        }
        if (status === 404) {
          setRequests([]);
          return;
        }
        console.error("Failed to load organizer requests", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const openEditModal = () => {
    if (!selected) return;
    setFormState(buildFormState(selected));
    setIsEditing(true);
  };

  const closeEditModal = () => {
    setIsEditing(false);
  };

  const openFeedbackModal = () => {
    if (!selected) return;
    setFeedbackStatus(null);
    setFeedbackRequestId(String(selected.id));
    setIsFeedbackOpen(true);
  };

  const closeFeedbackModal = () => {
    setFeedbackStatus(null);
    setIsFeedbackOpen(false);
  };

  const handleSubmitFeedback = async () => {
    const requestId = feedbackRequestId || selected?.id;
    if (!requestId) {
      setFeedbackStatus({
        type: "error",
        message: "Please select a request for this feedback.",
      });
      return;
    }
    try {
      await api.post("/feedback/organizer/", {
        speaker_request_id: requestId,
        overall_rating: feedbackForm.overall_rating || null,
        content_relevance_rating: feedbackForm.content_relevance_rating || null,
        delivery_clarity_rating: feedbackForm.delivery_clarity_rating || null,
        time_management_score: feedbackForm.time_management_score ?? null,
        audience_engagement: feedbackForm.audience_engagement,
        engagement_methods: feedbackForm.engagement_methods,
        invite_again: feedbackForm.invite_again,
        session_descriptor: feedbackForm.session_descriptor,
        overall_performance: feedbackForm.overall_performance,
        comments: feedbackForm.comments,
      });
      setFeedbackForm({
        overall_rating: 0,
        content_relevance_rating: 0,
        delivery_clarity_rating: 0,
        time_management_score: 5,
        audience_engagement: null,
        engagement_methods: [],
        invite_again: null,
        session_descriptor: "",
        overall_performance: "",
        comments: "",
      });
      setIsFeedbackOpen(false);
      setFeedbackStatus({
        type: "success",
        message: "Feedback submitted successfully.",
      });
    } catch (err) {
      console.error("Failed to submit organizer feedback", err);
      setFeedbackStatus({
        type: "error",
        message: err.response?.data?.error || "Unable to submit feedback",
      });
    }
  };

  const handleSaveProposal = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await api.patch(`/requests/organizer/update/${selected.id}/`, formState);
      if (res.data?.updated_fields?.length) {
        const updated = { ...selected, ...formState };
        setSelected(updated);
        setRequests((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      }
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update proposal", err);
    } finally {
      setSaving(false);
    }
  };

  const recentActivity = useMemo(() => requests.slice(0, 4), [requests]);
  const speakerName =
    selected?.["speaker__name"] || selected?.["speaker__user__username"] || "--";
  const requestOptions = requests.map((request, index) => ({
    id: request.id,
    label: `Form ${index + 1}`,
  }));

  if (accessDenied) {
    return null;
  }

  return (
    <section className="section-shell py-8 md:py-12">
      <div className="mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#2f77a9]">
          Organizer Workspace
        </p>
        <h1 className="text-4xl font-extrabold text-[#12364f] md:text-5xl">
          Organizer Dashboard
        </h1>
        <p className="mt-3 max-w-3xl text-[#486980]">
          Track your speaker requests, review statuses, and manage upcoming talks.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="surface-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#12364f]">All Requests</h2>
            <span className="text-sm text-[#4a6a81]">
              {requests.length} total
            </span>
          </div>

          {loading && <p className="text-[#4a6a81]">Loading requests...</p>}
          {!loading && requests.length === 0 && (
            <p className="text-[#4a6a81]">No requests yet.</p>
          )}
          {!loading && requests.length > 0 && (
            <div className="space-y-3">
              {requests.map((req) => (
                <button
                  key={req.id}
                  onClick={() => setSelected(req)}
                  className={`w-full rounded-2xl border px-5 py-4 text-left transition ${
                    selected?.id === req.id
                      ? "border-[#2f77a9] bg-[#e8f3fc]"
                      : "border-[#d7e4ee] bg-white hover:bg-[#f8fbfe]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2f77a9]">
                        {req.status || "pending"}
                      </p>
                      <p className="mt-2 text-lg font-bold text-[#12364f]">
                        {req.event_title || "Untitled request"}
                      </p>
                      <p className="mt-1 text-sm text-[#4a6a81]">
                        Speaker: {req["speaker__name"] || req["speaker__user__username"] || "--"}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] ${statusBadge(req.status)}`}>
                      {req.status || "pending"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="surface-card p-6">
            <h2 className="text-lg font-bold text-[#12364f]">Request Details</h2>
            {!selected && <p className="mt-4 text-[#4a6a81]">Select a request to see details.</p>}

            {selected && (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-bold text-[#12364f]">
                      {selected.event_title}
                    </h3>
                    <p className="mt-2 text-sm text-[#4a6a81]">
                      Speaker: {speakerName}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] ${statusBadge(selected.status)}`}>
                    {selected.status || "pending"}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 text-sm text-[#45657b]">
                  <p><b>Talk Format:</b> {selected.talk_format || "--"}</p>
                  <p><b>Lecture:</b> {selected.lecture || "--"} ({selected.lecture_language || "--"})</p>
                  <p><b>Duration:</b> {selected.duration_days ? `${selected.duration_days} day(s)` : "--"}</p>
                  <p><b>Audience Size:</b> {selected.audience_size ?? "--"}</p>
                  <p><b>Host:</b> {selected.host_name || "--"} ({selected.host_type || "--"})</p>
                  <p><b>Organizer Community Affiliation:</b> {formatAffiliation(selected.organizer_community_affiliation)}</p>
                  <p><b>Organizer Community:</b> {selected.organizer_community_name || "--"}</p>
                  <p><b>Date:</b> {formatDate(selected.start_date)} to {formatDate(selected.end_date)}</p>
                  <p><b>Location:</b> {selected.city || "--"}{selected.state ? `, ${selected.state}` : ""}{selected.country ? `, ${selected.country}` : ""}</p>
                </div>

                <div className="mt-5">
                  <p className="text-sm font-semibold text-[#1f3d56]">Description</p>
                  <p className="mt-2 text-sm text-[#4a6a81]">
                    {selected.description || selected.reason || "No description provided."}
                  </p>
                </div>

                {selected.status === "rejected" && (
                  <div className="mt-5 rounded-xl border border-[#f5c2c7] bg-[#fff5f6] p-4 text-sm text-[#8d2437]">
                    <p className="font-semibold">Rejection reason</p>
                    <p className="mt-1">{selected.rejection_reason || "No reason provided."}</p>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={openEditModal}
                    className="rounded-full border border-[#2f77a9] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#2f77a9] transition hover:bg-[#e8f3fc]"
                  >
                    Modify Proposal
                  </button>
                  <button
                    type="button"
                    onClick={openFeedbackModal}
                    className="rounded-full bg-[#1f4f72] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#16384f]"
                  >
                    Organizer Feedback Form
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

      <EditProposalModal
        isOpen={isEditing}
        onClose={closeEditModal}
        formState={formState}
        setFormState={setFormState}
        onSave={handleSaveProposal}
        saving={saving}
        requests={requests}
        requestOptions={requestOptions}
        selectedId={selected?.id}
        onSelectRequest={(id) => {
          const next = requests.find((item) => item.id === id);
          if (!next) return;
          setSelected(next);
          setFormState(buildFormState(next));
        }}
      />

      <OrganizerFeedbackModal
        isOpen={isFeedbackOpen}
        onClose={closeFeedbackModal}
        feedbackForm={feedbackForm}
        setFeedbackForm={setFeedbackForm}
        onSubmit={handleSubmitFeedback}
        requestOptions={requestOptions}
        requestId={feedbackRequestId}
        onRequestChange={setFeedbackRequestId}
        status={feedbackStatus}
      />
    </section>
  );
}

function EditProposalModal({
  isOpen,
  onClose,
  formState,
  setFormState,
  onSave,
  saving,
  requestOptions,
  selectedId,
  onSelectRequest,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 px-4 py-10">
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-[#12364f]">Modify Proposal</h3>
          <div className="flex items-center gap-3">
            {requestOptions.length > 1 && (
              <label className="text-sm text-[#45657b]">
                <span className="mr-2 font-semibold text-[#1f4f72]">Form</span>
                <select
                  value={selectedId || ""}
                  onChange={(e) => onSelectRequest(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
                >
                  {requestOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-3 py-1 text-sm text-[#4a6a81] hover:bg-[#f2f7fb]"
            >
              Close
            </button>
          </div>
        </div>

        <div className="mt-4 max-h-[70vh] space-y-6 overflow-y-auto pr-2">
          {fieldGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#2f77a9]">
                {group.title}
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                {group.fields.map((field) => (
                  <FieldInput
                    key={field.key}
                    field={field}
                    formState={formState}
                    setFormState={setFormState}
                  />
                ))}
              </div>
            </div>
          ))}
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
            onClick={onSave}
            disabled={saving}
            className="rounded-full bg-[#1f4f72] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#16384f] disabled:opacity-70"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FieldInput({ field, formState, setFormState }) {
  const value = formState[field.key] ?? "";

  if (field.type === "textarea") {
    return (
      <label className="md:col-span-2">
        <span className="mb-2 block text-sm font-semibold text-[#1f4f72]">{field.label}</span>
        <textarea
          rows={4}
          value={value}
          onChange={(e) => setFormState((prev) => ({ ...prev, [field.key]: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
        />
      </label>
    );
  }

  if (field.type === "select") {
    return (
      <label>
        <span className="mb-2 block text-sm font-semibold text-[#1f4f72]">{field.label}</span>
        <select
          value={value}
          onChange={(e) => setFormState((prev) => ({ ...prev, [field.key]: e.target.value }))}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
        >
          {(field.options || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label>
      <span className="mb-2 block text-sm font-semibold text-[#1f4f72]">{field.label}</span>
      <input
        type={field.type || "text"}
        value={value}
        onChange={(e) => setFormState((prev) => ({ ...prev, [field.key]: e.target.value }))}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
      />
    </label>
  );
}

function OrganizerFeedbackModal({
  isOpen,
  onClose,
  feedbackForm,
  setFeedbackForm,
  onSubmit,
  requestOptions,
  requestId,
  onRequestChange,
  status,
}) {
  if (!isOpen) return null;

  const requiredChecks = [
    feedbackForm.overall_rating > 0,
    feedbackForm.content_relevance_rating > 0,
    feedbackForm.delivery_clarity_rating > 0,
    feedbackForm.time_management_score !== null,
    feedbackForm.audience_engagement !== null,
    feedbackForm.invite_again !== null,
  ];
  const completedCount = requiredChecks.filter(Boolean).length;
  const totalCount = requiredChecks.length;
  const progress = Math.round((completedCount / totalCount) * 100);
  const canSubmit = completedCount === totalCount;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 px-4 py-10">
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-[#12364f]">Organizer Feedback</h3>
          <div className="flex items-center gap-3">
            {requestOptions.length > 1 && (
              <label className="text-sm text-[#45657b]">
                <span className="mr-2 font-semibold text-[#1f4f72]">Form</span>
                <select
                  value={requestId || ""}
                  onChange={(e) => onRequestChange(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
                >
                  {requestOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-3 py-1 text-sm text-[#4a6a81] hover:bg-[#f2f7fb]"
            >
              Close
            </button>
          </div>
        </div>
        <div className="mt-4">
          <FormStatus status={status} />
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
            Help speakers understand what resonated with the audience.
          </p>
        </div>

        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Overall speaker performance</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Rate the overall quality of the session.
            </p>
            <div className="mt-3">
              <ScaleButtons
                value={feedbackForm.overall_rating}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, overall_rating: value }))
                }
                ariaLabel="Overall performance rating"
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
            <p className="text-sm font-semibold text-[#1f4f72]">Content relevance</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Was the content aligned with the event theme and audience?
            </p>
            <div className="mt-3">
              <ScaleButtons
                value={feedbackForm.content_relevance_rating}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, content_relevance_rating: value }))
                }
                ariaLabel="Content relevance rating"
                options={[
                  { value: 1, label: "1 - Low" },
                  { value: 2, label: "2" },
                  { value: 3, label: "3 - Ok" },
                  { value: 4, label: "4" },
                  { value: 5, label: "5 - Strong" },
                ]}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Delivery clarity</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              How clear and structured was the delivery?
            </p>
            <div className="mt-3">
              <ScaleButtons
                value={feedbackForm.delivery_clarity_rating}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, delivery_clarity_rating: value }))
                }
                ariaLabel="Delivery clarity rating"
                options={[
                  { value: 1, label: "1 - Unclear" },
                  { value: 2, label: "2" },
                  { value: 3, label: "3 - Ok" },
                  { value: 4, label: "4" },
                  { value: 5, label: "5 - Crisp" },
                ]}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Time management</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Rate pacing and time control.
            </p>
            <div className="mt-3">
              <RangeSlider
                value={feedbackForm.time_management_score}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, time_management_score: value }))
                }
                min={0}
                max={10}
                step={1}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Audience engagement</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Did the speaker actively engage the audience?
            </p>
            <div className="mt-3">
              <YesNoToggle
                value={feedbackForm.audience_engagement}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, audience_engagement: value }))
                }
              />
            </div>
            {feedbackForm.audience_engagement === true && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2f77a9]">
                  Engagement methods
                </p>
                <div className="mt-2">
                  <ChipSelect
                    value={feedbackForm.engagement_methods}
                    onChange={(value) =>
                      setFeedbackForm((prev) => ({ ...prev, engagement_methods: value }))
                    }
                    options={[
                      "Q&A",
                      "Interactive demo",
                      "Examples",
                      "Polling",
                      "Live coding",
                    ]}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Invite again?</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Would you invite this speaker for another event?
            </p>
            <div className="mt-3">
              <YesNoToggle
                value={feedbackForm.invite_again}
                onChange={(value) =>
                  setFeedbackForm((prev) => ({ ...prev, invite_again: value }))
                }
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Session descriptor</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              One short phrase to summarize the session.
            </p>
            <input
              type="text"
              maxLength={120}
              value={feedbackForm.session_descriptor}
              onChange={(e) =>
                setFeedbackForm((prev) => ({ ...prev, session_descriptor: e.target.value }))
              }
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
            />
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Notes for speaker</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Actionable notes the speaker can use to improve.
            </p>
            <textarea
              rows={3}
              value={feedbackForm.overall_performance}
              onChange={(e) =>
                setFeedbackForm((prev) => ({ ...prev, overall_performance: e.target.value }))
              }
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
            />
          </div>

          <div className="rounded-2xl border border-[#e3edf5] bg-white p-4">
            <p className="text-sm font-semibold text-[#1f4f72]">Additional comments</p>
            <p className="mt-1 text-xs text-[#5a788e]">
              Optional internal notes for your team. 200 characters max.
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
