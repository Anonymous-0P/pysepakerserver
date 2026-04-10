"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";

const steps = [
  {
    title: "Speaker Profiles",
    desc: "Curated Python speakers with track records, bios, and session recordings.",
  },
  {
    title: "Structured Requests",
    desc: "Colleges and communities can submit event requests in a consistent format.",
  },
  {
    title: "Email Decisions",
    desc: "Speakers accept or reject invitations through secure, trackable response links.",
  },
  {
    title: "Status Visibility",
    desc: "Organizers stay informed with transparent request progress and outcomes.",
  },
];

export default function MainHome({
  initialTalkStats = { totalTalks: 0, talkTitles: [] },
  initialSpeakers = [],
  dataErrors = { talkStats: false, speakers: false },
}) {
  const talkStats = initialTalkStats;
  const speakers = initialSpeakers;
  const [activeSpeakerId, setActiveSpeakerId] = useState(null);

  const visibleSpeakers = speakers.slice(0, 8);

  return (
    <main>
      <section className="section-shell grid items-center gap-10 py-16 md:grid-cols-[1.15fr_0.85fr] md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <p className="mb-4 inline-flex rounded-full border border-[#c7d9e8] bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#1f4f72] float-slow">
            Python Speaker Network
          </p>

          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight text-[#112a3b] md:text-6xl">
            Professional speaker coordination for Python communities
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#355064]">
            PySpeaker connects organizers with trusted Python educators for
            workshops, talks, and technical sessions, with clear workflows from
            request to response.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/speakers" className="btn-primary">
              Browse Speakers
            </Link>
            <Link href="/speakers/becomespeaker" className="btn-secondary">
              Become Speaker
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="surface-card p-7 card-hover"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#2f77a9]">
            Why teams choose PySpeaker
          </p>
          <div className="mt-5 space-y-4">
            {[
              "Fast speaker discovery by expertise and experience",
              "Simple request submission for institutions and meetups",
              "Reliable email workflow for accept and reject actions",
            ].map((point) => (
              <div key={point} className="rounded-xl border border-[#d8e5ef] bg-[#f8fbfe] px-4 py-3 text-sm text-[#24465e] card-hover">
                {point}
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="section-shell py-2 md:py-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="surface-card px-6 py-6 card-hover">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2f77a9]">
              Platform Impact
            </p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#12364f]">
                {talkStats.totalTalks}
              </span>
              <span className="text-sm text-[#45637a]">
                total talks conducted
              </span>
            </div>
            <div className="mt-4 space-y-2 text-sm text-[#38546b]">
              {dataErrors.talkStats && (
                <p className="text-sm text-[#b0303a]">
                  Live talk stats are unavailable right now.
                </p>
              )}
              {!dataErrors.talkStats && talkStats.talkTitles.length === 0 && (
                <p>No talks recorded yet.</p>
              )}
              {talkStats.talkTitles.map((title) => (
                <div
                  key={title}
                  className="rounded-lg border border-[#d8e5ef] bg-[#f8fbfe] px-3 py-2"
                >
                  {title}
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card px-6 py-6 card-hover">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2f77a9]">
              Speaker Network
            </p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#12364f]">
                {speakers.length}
              </span>
              <span className="text-sm text-[#45637a]">
                active speakers
              </span>
            </div>
            <div className="mt-4 space-y-2">
              {dataErrors.speakers && (
                <p className="text-sm text-[#b0303a]">
                  Unable to load speaker data at the moment.
                </p>
              )}
              {!dataErrors.speakers && visibleSpeakers.length === 0 && (
                <p className="text-sm text-[#38546b]">No speakers added yet.</p>
              )}
              {visibleSpeakers.map((speaker) => {
                const isActive = activeSpeakerId === speaker.id;
                return (
                  <div key={speaker.id} className="rounded-lg border border-[#d8e5ef] bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSpeakerId(isActive ? null : speaker.id)
                      }
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                        isActive
                          ? "bg-[#eef6fb] text-[#12364f]"
                          : "text-[#24465e] hover:bg-[#f4f9fd]"
                      }`}
                      aria-expanded={isActive}
                    >
                      <span>{speaker.name}</span>
                      <span className="text-xs font-semibold text-[#2f77a9]">
                        {isActive ? "Hide bio" : "View bio"}
                      </span>
                    </button>
                    {isActive && (
                      <div className="border-t border-[#e2ebf2] px-3 py-3 text-sm text-[#355064]">
                        {speaker.bio?.trim()
                          ? speaker.bio
                          : "Bio coming soon."}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 text-xs text-[#5a7387]">
              Showing {visibleSpeakers.length} of {speakers.length} speakers.
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell py-14">
        <h2 className="text-3xl font-bold text-[#143a54]">
          How it works
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {steps.map((step, index) => (
            <motion.article
              key={step.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: index * 0.06, duration: 0.35 }}
              className="surface-card p-6 card-hover"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2f77a9]">
                Step {index + 1}
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#163953]">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#46667e]">{step.desc}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="section-shell pb-8">
        <div className="rounded-[20px] border border-[#d7e4ee] bg-white px-7 py-10 shadow-[0_10px_34px_rgba(15,31,44,0.07)] md:px-10 card-hover">
          <h2 className="text-3xl font-extrabold text-[#102f45]">
            Are you a Python speaker?
          </h2>
          <p className="mt-3 max-w-2xl text-[#486980]">
            Join the network and help universities, communities, and learners
            access practical Python education.
          </p>
          <div className="mt-6">
            <Link href="/auth/register" className="btn-primary">
              Create Speaker Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
