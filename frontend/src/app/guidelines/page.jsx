"use client";

import Link from "next/link";

const travelRules = [
  { cost: "Up to $660", attendees: "50+" },
  { cost: "$660–$1,100", attendees: "100+" },
  { cost: "$1,100–$2,200", attendees: "300+" },
];

export default function GuidelinesPage() {
  return (
    <section className="section-shell py-10 md:py-14">
      <div className="mb-10">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#2f77a9]">
          PySpeaker Guidelines
        </p>
        <h1 className="text-4xl font-extrabold text-[#12364f] md:text-5xl">
          Speaker Program Policies
        </h1>
        <p className="mt-4 max-w-3xl text-[#486980]">
          These guidelines explain how PySpeaker speaker invitations are
          reviewed, funded, and coordinated so organizers and speakers have a
          clear, consistent process.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="surface-card p-6">
            <h2 className="text-xl font-bold text-[#143a54]">How requests work</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#49657a]">
              <li>Browse speakers, choose a lecture, and submit a request form.</li>
              <li>Requests for conferences, symposiums, and large technical events are reviewed before approval.</li>
              <li>Because travel funding is limited, PySpeaker prioritizes events with strong ties to PySpeaker communities.</li>
            </ul>
          </div>

          <div className="surface-card p-6">
            <h2 className="text-xl font-bold text-[#143a54]">Travel funding rules</h2>
            <p className="mt-2 text-sm text-[#49657a]">
              As of January 1, 2025, in-person travel support follows the attendee thresholds below.
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-[#d7e4ee]">
              <div className="grid grid-cols-[1fr_140px] bg-[#f3f7fb] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#36546a]">
                <span>Cost of trip</span>
                <span className="text-right">Min attendees</span>
              </div>
              {travelRules.map((rule) => (
                <div
                  key={rule.cost}
                  className="grid grid-cols-[1fr_140px] items-center border-t border-[#e1ebf3] px-4 py-3 text-sm text-[#24465e]"
                >
                  <span>{rule.cost}</span>
                  <span className="text-right font-semibold">{rule.attendees}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-[#49657a]">
              Conferences and large events may be asked to contribute to long-distance travel.
              Contributions are agreed before approval. PySpeaker-affiliated events are typically exempt
              when costs fall within the thresholds.
            </p>
          </div>

          <div className="surface-card p-6">
            <h2 className="text-xl font-bold text-[#143a54]">Speaker expectations</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#49657a]">
              <li>Speakers are volunteers and do not accept speaking fees or honorariums.</li>
              <li>Speakers respond to invitations within 7 days; unanswered requests may expire.</li>
              <li>If a date is unavailable, speakers should propose alternate dates.</li>
              <li>Organizers should share audience level, venue details, and attendance estimates.</li>
            </ul>
          </div>

          <div className="surface-card p-6">
            <h2 className="text-xl font-bold text-[#143a54]">Organizer responsibilities</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#49657a]">
              <li>Provide accurate event details, attendance expectations, and contact information.</li>
              <li>Coordinate logistics only after travel is approved.</li>
              <li>For large events, be prepared to submit expense reports for any agreed contribution.</li>
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#d7e4ee] bg-[#fafdff] p-6 shadow-[0_12px_30px_rgba(15,31,44,0.08)]">
            <h3 className="text-lg font-bold text-[#143a54]">Before you submit</h3>
            <p className="mt-2 text-sm text-[#486980]">
              Read these guidelines before requesting a speaker. They explain how requests are prioritized,
              how travel funding works, and what information organizers must provide.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/request-speaker" className="btn-primary">
                Request a Speaker
              </Link>
              <Link href="/speakers" className="btn-secondary">
                Browse Speakers
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#d7e4ee] bg-white p-6">
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#2f77a9]">
              Sources
            </h3>
            <p className="mt-2 text-sm text-[#49657a]">
              These PySpeaker guidelines are adapted from publicly available ACM Speakers documentation.
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#2f77a9]">
              <li>
                <a
                  href="https://speakers.acm.org/about/policies"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold hover:underline"
                >
                  ACM Speakers Policies & Procedures
                </a>
              </li>
              <li>
                <a
                  href="https://speakers.acm.org/about/request"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold hover:underline"
                >
                  Request a Speaker
                </a>
              </li>
              <li>
                <a
                  href="https://speakers.acm.org/about/how-to-use"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold hover:underline"
                >
                  How to Use the Speakers Program
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
