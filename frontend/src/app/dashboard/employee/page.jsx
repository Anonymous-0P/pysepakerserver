"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import FormStatus from "@/components/forms/FormStatus";

function normalizeLectures(lectures = []) {
  if (!Array.isArray(lectures)) {
    return [];
  }

  return lectures
    .map((lecture) => {
      if (typeof lecture === "string") {
        const title = lecture.trim();
        return title ? { title, description: "" } : null;
      }

      if (lecture && typeof lecture === "object") {
        const title = String(lecture.title || "").trim();
        const description = String(lecture.description || "").trim();
        const duration = String(lecture.duration || "").trim();
        const outline = String(lecture.outline || "").trim();
        const abstract = String(lecture.abstract || "").trim();
        if (!title) {
          return null;
        }
        return { title, description, duration, outline, abstract };
      }

      return null;
    })
    .filter(Boolean);
}

const PSF_CONTRIBUTION_LABELS = {
  basic: "Basic",
  contributing: "Contributing",
  supporting: "Supporting",
};

function formatPsfContribution(value) {
  if (!value) return "--";
  return PSF_CONTRIBUTION_LABELS[value] || value;
}

export default function EmployeeDashboard() {
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [approvalReason, setApprovalReason] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [actionStatus, setActionStatus] = useState(null);
  const [reviewStatus, setReviewStatus] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    profile_completeness: "",
    python_expertise_depth: "",
    domain_fit: "",
    speaking_track_record: "",
    content_quality: "",
    communication_clarity: "",
    community_involvement: "",
    professional_credibility: "",
    media_evidence: "",
    reliability_signals: "",
    key_strengths: "",
    key_risks: "",
    evidence_links: "",
    reviewer_notes: "",
  });

  // LOAD SUBMISSIONS
  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      const res = await api.get("/speakers/employee/submissions/");
      setSubmissions(res.data);

      if (res.data.length > 0) {
        setSelected((prev) => {
          if (!prev) return res.data[0];
          const stillExists = res.data.find((item) => item.id === prev.id);
          return stillExists || res.data[0];
        });
      } else {
        setSelected(null);
      }
    } catch (err) {
      console.error("Failed to load submissions", err);
    }
  };

  const approve = async (id) => {
    setActionStatus(null);
    if (!approvalReason.trim()) {
      setActionStatus({
        type: "error",
        message: "Please provide a reason for acceptance.",
      });
      return;
    }
    try {
      await api.post(`/speakers/employee/submissions/${id}/approve/`, {
        reason: approvalReason.trim(),
      });
      await loadSubmissions();
      setApprovalReason("");
      setRejectionReason("");
      setActionStatus({
        type: "success",
        message: "Submission approved successfully.",
      });
    } catch (err) {
      console.error("Failed to approve submission", err);
      setActionStatus({
        type: "error",
        message: err.response?.data?.error || "Unable to approve submission.",
      });
    }
  };

  const reject = async (id) => {
    setActionStatus(null);
    if (!rejectionReason.trim()) {
      setActionStatus({
        type: "error",
        message: "Please provide a reason for rejection.",
      });
      return;
    }
    try {
      await api.post(`/speakers/employee/submissions/${id}/reject/`, {
        reason: rejectionReason.trim(),
      });
      await loadSubmissions();
      setApprovalReason("");
      setRejectionReason("");
      setActionStatus({
        type: "success",
        message: "Submission rejected successfully.",
      });
    } catch (err) {
      console.error("Failed to reject submission", err);
      setActionStatus({
        type: "error",
        message: err.response?.data?.error || "Unable to reject submission.",
      });
    }
  };

  const openReviewModal = () => {
    if (!selected) return;
    setReviewStatus(null);
    setIsReviewOpen(true);
  };

  const closeReviewModal = () => {
    setReviewStatus(null);
    setIsReviewOpen(false);
  };

  const reviewParameters = [
    {
      id: "profile_completeness",
      label: "Profile completeness",
      desc: "Required sections are fully filled with clear details.",
    },
    {
      id: "python_expertise_depth",
      label: "Python experience depth",
      desc: "Years of experience and evidence in bio/talks show depth.",
    },
    {
      id: "domain_fit",
      label: "Domain expertise fit",
      desc: "Primary/secondary specialties align with proposed topics.",
    },
    {
      id: "speaking_track_record",
      label: "Speaking track record",
      desc: "Recent talks with dates and audience sizes are provided.",
    },
    {
      id: "content_quality",
      label: "Content quality",
      desc: "Lecture titles/descriptions are clear and meaningful.",
    },
    {
      id: "communication_clarity",
      label: "Communication clarity",
      desc: "Bio and headline are concise and easy to understand.",
    },
    {
      id: "community_involvement",
      label: "Community involvement",
      desc: "Community roles or contributions are present and credible.",
    },
    {
      id: "professional_credibility",
      label: "Professional credibility",
      desc: "Employer/affiliation and profile information are consistent.",
    },
    {
      id: "media_evidence",
      label: "Media evidence",
      desc: "Slides or video links are available and relevant.",
    },
    {
      id: "reliability_signals",
      label: "Reliability signals",
      desc: "Contact details, links, and submission quality suggest reliability.",
    },
  ];

  const numericScores = reviewParameters
    .map((param) => Number(reviewForm[param.id]))
    .filter((value) => Number.isFinite(value));
  const averageScore = numericScores.length
    ? numericScores.reduce((sum, value) => sum + value, 0) / numericScores.length
    : 0;
  const overallDecision =
    averageScore >= 4 ? "approve" : averageScore >= 3 ? "needs_review" : "reject";
  const confidence =
    averageScore >= 4.5 ? "high" : averageScore >= 3.5 ? "medium" : "low";

  const handleSubmitStructuredReview = async () => {
    if (!selected) return;
    setReviewStatus(null);
    const missing = reviewParameters.filter((param) => !reviewForm[param.id]);
    if (missing.length || !reviewForm.key_strengths.trim() || !reviewForm.key_risks.trim()) {
      setReviewStatus({
        type: "error",
        message: "Please complete all ratings and add key strengths + risks.",
      });
      return;
    }

    const notesPayload = {
      scores: reviewParameters.map((param) => ({
        id: param.id,
        label: param.label,
        score: Number(reviewForm[param.id]),
      })),
      average: Number(averageScore.toFixed(2)),
      total: reviewParameters.length,
      key_strengths: reviewForm.key_strengths,
      key_risks: reviewForm.key_risks,
      evidence_links: reviewForm.evidence_links,
      reviewer_notes: reviewForm.reviewer_notes || "",
    };

    const toStrength = (score) =>
      score >= 4 ? "strong" : score >= 3 ? "moderate" : "weak";
    const toPassFail = (score) => (score >= 3 ? "pass" : "fail");

    try {
      await api.post(`/speakers/employee/submissions/${selected.id}/review/`, {
        profile_completeness: toPassFail(Number(reviewForm.profile_completeness)),
        python_expertise: toStrength(Number(reviewForm.python_expertise_depth)),
        technical_experience: toStrength(Number(reviewForm.domain_fit)),
        speaking_capability: toStrength(Number(reviewForm.speaking_track_record)),
        community_involvement: toStrength(Number(reviewForm.community_involvement)),
        topic_quality: toStrength(Number(reviewForm.content_quality)),
        professionalism: toPassFail(Number(reviewForm.reliability_signals)),
        overall_decision: overallDecision,
        confidence,
        notes: JSON.stringify(notesPayload),
      });
      setIsReviewOpen(false);
      setReviewForm((prev) => ({
        ...prev,
        key_strengths: "",
        key_risks: "",
        evidence_links: "",
        reviewer_notes: "",
      }));
      await loadSubmissions();
      setActionStatus({
        type: "success",
        message: "Structured review submitted successfully.",
      });
    } catch (err) {
      console.error("Failed to submit structured review", err);
      setReviewStatus({
        type: "error",
        message: err.response?.data?.error || "Unable to submit review",
      });
    }
  };

  return (
    <div className="section-shell mx-auto max-w-7xl">
      <h1 className="mb-6 text-3xl font-bold text-[#12364f]">
        Employee Review Dashboard
      </h1>
      <FormStatus status={actionStatus} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* LEFT — LIST */}
        <div className="surface-card p-4 space-y-3">
          <h2 className="font-semibold">Submissions</h2>

          {submissions.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelected(s);
                setApprovalReason("");
                setRejectionReason("");
                setIsDetailsOpen(true);
                setReviewForm({
                  profile_completeness: "",
                  python_expertise_depth: "",
                  domain_fit: "",
                  speaking_track_record: "",
                  content_quality: "",
                  communication_clarity: "",
                  community_involvement: "",
                  professional_credibility: "",
                  media_evidence: "",
                  reliability_signals: "",
                  key_strengths: "",
                  key_risks: "",
                  evidence_links: "",
                  reviewer_notes: "",
                });
              }}
              className={`w-full text-left rounded-xl p-3 border ${
                selected?.id === s.id
                  ? "bg-[#e8f3fc] border-[#2f77a9]"
                  : "border-[#e3edf5]"
              }`}
            >
              <p className="font-semibold">{s.name}</p>
              {s.assignment_status && (
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4a6a81]">
                  {s.assignment_status === "completed" ? "Reviewed" : "Pending"}
                </p>
              )}
            </button>
          ))}
        </div>

        {/* RIGHT — DETAILS */}
        <div className="surface-card p-6 lg:col-span-2">
          {!selected ? (
            <p>No submission selected</p>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-2">{selected.name}</h2>
              <p className="text-sm text-[#4a6a81]">
                Click the name in the list to open the full submission form.
              </p>
              <div className="mt-4">
                <button
                  onClick={() => setIsDetailsOpen(true)}
                  className="btn-primary"
                >
                  Open Submission Form
                </button>
              </div>
              <div className="mt-3">
                <button
                  onClick={openReviewModal}
                  className="btn-secondary"
                >
                  Structured Review Form
                </button>
              </div>
            </>
          )}
        </div>
      </div>


      <SubmissionDetailModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        selected={selected}
        approvalReason={approvalReason}
        setApprovalReason={setApprovalReason}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        approve={approve}
        reject={reject}
        status={actionStatus}
        normalizeLectures={normalizeLectures}
      />
      <StructuredReviewModal
        isOpen={isReviewOpen}
        onClose={closeReviewModal}
        reviewParameters={reviewParameters}
        reviewForm={reviewForm}
        setReviewForm={setReviewForm}
        averageScore={averageScore}
        overallDecision={overallDecision}
        confidence={confidence}
        onSubmit={handleSubmitStructuredReview}
        status={reviewStatus}
      />
    </div>
  );
}

function StructuredReviewModal({
  isOpen,
  onClose,
  reviewParameters,
  reviewForm,
  setReviewForm,
  averageScore,
  overallDecision,
  confidence,
  onSubmit,
  status,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 px-4 py-10">
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-[#12364f]">
            Reviewer Parameter Form
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-[#4a6a81] hover:bg-[#f2f7fb]"
          >
            Close
          </button>
        </div>

        <div className="mt-2 text-sm text-[#4a6a81]">
          Rate each parameter on a 1–5 scale and add strengths/risks. This is a
          professional evaluation and will be stored with the submission.
        </div>
        <div className="mt-4">
          <FormStatus status={status} />
        </div>

        <div className="mt-5 space-y-4">
          {reviewParameters.map((param, index) => (
            <div
              key={param.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#1f4f72]">
                    {index + 1}. {param.label}
                  </p>
                  <p className="mt-1 text-xs text-[#4a6a81]">{param.desc}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4a6a81]">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <label
                      key={score}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1 ${
                        Number(reviewForm[param.id]) === score
                          ? "border-[#1f4f72] bg-white text-[#1f4f72]"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name={param.id}
                        value={score}
                        checked={Number(reviewForm[param.id]) === score}
                        onChange={(e) =>
                          setReviewForm((prev) => ({
                            ...prev,
                            [param.id]: e.target.value,
                          }))
                        }
                      />
                      {score}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f4f72]">
              Key strengths*
            </label>
            <textarea
              rows={3}
              value={reviewForm.key_strengths}
              onChange={(e) =>
                setReviewForm((prev) => ({
                  ...prev,
                  key_strengths: e.target.value,
                }))
              }
              className="field"
              placeholder="Highlight 2–3 strengths tied to the submission"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f4f72]">
              Key risks / gaps*
            </label>
            <textarea
              rows={3}
              value={reviewForm.key_risks}
              onChange={(e) =>
                setReviewForm((prev) => ({
                  ...prev,
                  key_risks: e.target.value,
                }))
              }
              className="field"
              placeholder="Call out any concerns or missing evidence"
            />
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-[#1f4f72]">
            Evidence links (optional)
          </label>
          <input
            type="text"
            value={reviewForm.evidence_links}
            onChange={(e) =>
              setReviewForm((prev) => ({
                ...prev,
                evidence_links: e.target.value,
              }))
            }
            className="field"
            placeholder="Add URLs or references supporting your assessment"
          />
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-[#1f4f72]">
            Reviewer notes (optional)
          </label>
          <textarea
            rows={3}
            value={reviewForm.reviewer_notes}
            onChange={(e) =>
              setReviewForm((prev) => ({ ...prev, reviewer_notes: e.target.value }))
            }
            className="field"
            placeholder="Add any context for your scores"
          />
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3 text-sm">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-xs uppercase tracking-[0.12em] text-[#4a6a81]">
              Average Score
            </p>
            <p className="mt-1 text-lg font-semibold text-[#12364f]">
              {averageScore ? averageScore.toFixed(2) : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-xs uppercase tracking-[0.12em] text-[#4a6a81]">
              Decision
            </p>
            <p className="mt-1 text-lg font-semibold text-[#12364f]">
              {overallDecision === "approve" ? "Accept" : "Reject"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-xs uppercase tracking-[0.12em] text-[#4a6a81]">
              Confidence
            </p>
            <p className="mt-1 text-lg font-semibold text-[#12364f]">
              {confidence}
            </p>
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
            className="rounded-full bg-[#1f4f72] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#16384f]"
            onClick={onSubmit}
          >
            Submit Review
          </button>
        </div>
      </div>

    </div>
  );
}

function SubmissionDetailModal({
  isOpen,
  onClose,
  selected,
  approvalReason,
  setApprovalReason,
  rejectionReason,
  setRejectionReason,
  approve,
  reject,
  status,
  normalizeLectures,
}) {
  if (!isOpen || !selected) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/30 px-4 py-10">
      <div className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-[#12364f]">
            Speaker Submission
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-[#4a6a81] hover:bg-[#f2f7fb]"
          >
            Close
          </button>
        </div>

        <h4 className="mt-4 text-2xl font-bold text-[#12364f]">{selected.name}</h4>
        <div className="mt-4">
          <FormStatus status={status} />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2 text-sm text-[#1f3d56]">
          <p><b>Email:</b> {selected.email}</p>
          <p><b>Mobile:</b> {selected.mobile_phone || "--"}</p>
          <p><b>Employer:</b> {selected.employer || "--"}</p>
          <p><b>City:</b> {selected.city || "--"}</p>
          <p><b>State:</b> {selected.state || "--"}</p>
          <p><b>Country:</b> {selected.country || "--"}</p>
          <p><b>Postal Code:</b> {selected.postal_code || "--"}</p>
          <p><b>Primary Specialty:</b> {selected.primary_specialty || "--"}</p>
          <p><b>Secondary Specialty:</b> {selected.secondary_specialty || "--"}</p>
          <p><b>Headline:</b> {selected.headline || "--"}</p>
          <p><b>Experience:</b> {selected.experience_years} years</p>
          <p><b>Python Community Volunteer:</b> {selected.is_community_member || "--"}</p>
          <p><b>Community Name:</b> {selected.community_name || "--"}</p>
          <p><b>Python Communities:</b> {selected.python_communities || "--"}</p>
          <p><b>Package Contributions:</b> {selected.python_package_contributions || "--"}</p>
          <p><b>Mentorship Experience:</b> {selected.mentorship_experience || "--"}</p>
          <p><b>Mentorship Details:</b> {selected.mentorship_details || "--"}</p>
          <p><b>PSF Member:</b> {selected.is_psf_member || "--"}</p>
          <p><b>PSF Board Member:</b> {selected.is_psf_board_member || "--"}</p>
          <p><b>PSF Fellow:</b> {selected.is_psf_fellow || "--"}</p>
          <p><b>PSF Community Award Winner:</b> {selected.is_psf_community_award_winner || "--"}</p>
          <p><b>PSF Contribution Type:</b> {formatPsfContribution(selected.psf_contribution_type)}</p>
        </div>

        <div className="mt-4">
          <p className="font-semibold">Bio</p>
          <p className="text-gray-600">{selected.bio}</p>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 text-sm text-[#1f3d56]">
          <p><b>LinkedIn:</b> {selected.linkedin_url || "--"}</p>
          <p><b>GitHub:</b> {selected.github_url || "--"}</p>
          <p><b>Lecture Video:</b> {selected.lecture_video_url || "--"}</p>
          <p><b>Talk Slides:</b> {selected.talk_slides_url || "--"}</p>
          <p><b>Additional Video:</b> {selected.additional_video_url || "--"}</p>
        </div>

        <div className="mt-4">
          <p className="font-semibold">Available Lectures</p>
          {normalizeLectures(selected.available_lectures).length > 0 ? (
            <ul className="list-disc pl-5 text-gray-600">
              {normalizeLectures(selected.available_lectures).map((lecture, idx) => (
                <li key={`${lecture.title}-${idx}`}>
                  <p className="font-semibold text-[#1f3d56]">{lecture.title}</p>
                  {lecture.duration && (
                    <p>Duration: {lecture.duration}</p>
                  )}
                  {lecture.outline && (
                    <p>Outline: {lecture.outline}</p>
                  )}
                  {lecture.abstract && (
                    <p>Abstract: {lecture.abstract}</p>
                  )}
                  {!lecture.duration &&
                    !lecture.outline &&
                    !lecture.abstract &&
                    lecture.description && (
                      <p>{lecture.description}</p>
                    )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600">--</p>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              Reason for acceptance
            </label>
            <textarea
              rows={3}
              className="field"
              placeholder="Explain why this submission should be accepted"
              value={approvalReason}
              onChange={(e) => setApprovalReason(e.target.value)}
            />
            <button
              onClick={() => approve(selected.id)}
              className="btn-primary mt-3"
            >
              Accept
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              Reason for rejection
            </label>
            <textarea
              rows={3}
              className="field"
              placeholder="Explain why this submission should be rejected"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
            <button
              onClick={() => reject(selected.id)}
              className="btn-secondary mt-3"
            >
              Reject
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
