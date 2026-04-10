"use client";

const fields = [
  { id: "host_experience", label: "Experience with host" },
  { id: "organizer_experience", label: "Experience with organizer" },
  { id: "institute_experience", label: "Experience with institute" },
  { id: "overall_notes", label: "Overall notes" },
];

export default function SpeakerFeedbackPage() {
  return (
    <div className="section-shell mx-auto max-w-4xl">
      <h1 className="mb-2 text-3xl font-bold text-[#12364f]">
        Speaker Feedback
      </h1>
      <p className="mb-6 text-sm text-[#4a6a81]">
        Tell us about your experience with the host, organizer, and institute.
      </p>

      <form className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {fields.map((field) => (
          <div key={field.id}>
            <label
              htmlFor={field.id}
              className="mb-2 block text-sm font-semibold text-[#1f4f72]"
            >
              {field.label}
            </label>
            <textarea
              id={field.id}
              rows={4}
              placeholder="Write here..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
            />
          </div>
        ))}

        <button
          type="button"
          className="rounded-full bg-[#1f4f72] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#16384f]"
        >
          Submit Feedback
        </button>
      </form>
    </div>
  );
}
