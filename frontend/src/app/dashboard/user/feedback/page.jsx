"use client";

export default function AttendeeFeedbackPage() {
  return (
    <div className="section-shell mx-auto max-w-4xl">
      <h1 className="mb-2 text-3xl font-bold text-[#12364f]">
        Attendee Feedback
      </h1>
      <p className="mb-6 text-sm text-[#4a6a81]">
        Share your experience about the speaker and the overall event.
      </p>

      <form className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label
            htmlFor="speaker_experience"
            className="mb-2 block text-sm font-semibold text-[#1f4f72]"
          >
            Speaker experience
          </label>
          <textarea
            id="speaker_experience"
            rows={4}
            placeholder="Write here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="event_experience"
            className="mb-2 block text-sm font-semibold text-[#1f4f72]"
          >
            Overall event experience
          </label>
          <textarea
            id="event_experience"
            rows={4}
            placeholder="Write here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="speaker_rating"
            className="mb-2 block text-sm font-semibold text-[#1f4f72]"
          >
            Rate the speaker (1-5)
          </label>
          <select
            id="speaker_rating"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#1f4f72] focus:bg-white"
          >
            <option value="">Select rating</option>
            <option value="1">1 - Poor</option>
            <option value="2">2 - Fair</option>
            <option value="3">3 - Good</option>
            <option value="4">4 - Very Good</option>
            <option value="5">5 - Excellent</option>
          </select>
        </div>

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
