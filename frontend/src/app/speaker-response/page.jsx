"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/services/api";

export default function SpeakerResponsePage() {
  const searchParams = useSearchParams();
  const action = searchParams.get("action");
  const token = searchParams.get("token");

  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submitResponse = async (overrideAction) => {
    const actionToSend = overrideAction || action;
    if (!actionToSend) {
      setError("Missing action.");
      return;
    }

    if (!token) {
      setError("Missing token.");
      return;
    }

    if (actionToSend === "reject" && !reason.trim()) {
      setError("Please share a reason for rejection.");
      return;
    }

    try {
      setLoading(true);
      await api.post(`/requests/respond/${token}/`, {
        action: actionToSend,
        rejection_reason: reason.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (action === "accept" && !submitted && token) {
      submitResponse("accept");
    }
  }, [action, submitted, token]);

  if (submitted && action === "accept") {
    return (
      <div className="mx-auto mt-20 max-w-2xl rounded-2xl border border-[#d7e4ee] bg-white p-8 text-center shadow-[0_16px_40px_rgba(15,31,44,0.08)]">
        <h2 className="text-3xl font-extrabold text-[#12364f]">
          Thank you for accepting
        </h2>
        <p className="mt-3 text-sm text-[#486980]">
          We have notified the organizer. A team member may follow up with
          logistics and scheduling details.
        </p>
      </div>
    );
  }

  if (submitted && action === "reject") {
    return (
      <div className="mx-auto mt-20 max-w-2xl rounded-2xl border border-[#d7e4ee] bg-white p-8 text-center shadow-[0_16px_40px_rgba(15,31,44,0.08)]">
        <h2 className="text-3xl font-extrabold text-[#12364f]">
          Thanks for letting us know
        </h2>
        <p className="mt-3 text-sm text-[#486980]">
          Your response has been recorded. We appreciate your time.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-20 max-w-md rounded-xl border border-[#d7e4ee] bg-white p-6 shadow-[0_10px_28px_rgba(15,31,44,0.08)]">
      <h1 className="mb-2 text-xl font-bold text-[#12364f]">
        {action === "reject" ? "Decline Speaker Request" : "Speaker Response"}
      </h1>
      <p className="mb-4 text-sm text-[#486980]">
        {!token
          ? "This link is missing a token."
          : action === "reject"
          ? "Please share a brief reason for declining this request."
          : "Processing your response..."}
      </p>

      {action === "reject" && (
        <textarea
          placeholder="Reason for rejection"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="field mb-4"
        />
      )}

      {error && <p className="mb-3 text-sm text-[#c2410c]">{error}</p>}

      {action === "reject" && (
        <button
          onClick={() => submitResponse("reject")}
          className="btn-primary w-full"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      )}
    </div>
  );
}
