"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/services/api";

function buildFallbackLectures(expertise) {
  const topics = (expertise || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (topics.length === 0) {
    return [];
  }

  return topics.map((topic) => ({
    title: `Applied ${topic} for real-world systems`,
    description:
      "Case-study oriented session covering architecture, tradeoffs, and deployment practices.",
  }));
}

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
        if (!title) {
          return null;
        }
        return { title, description };
      }

      return null;
    })
    .filter(Boolean);
}

export default function SpeakerProfilePage() {
  const { id } = useParams();
  const [speaker, setSpeaker] = useState(null);
  const [activeLectureIndex, setActiveLectureIndex] = useState(null);
  const [hoveredLectureIndex, setHoveredLectureIndex] = useState(null);

  useEffect(() => {
    api
      .get(`/speakers/${id}/`)
      .then((res) => setSpeaker(res.data))
      .catch(console.error);
  }, [id]);

  const lectureItems = useMemo(() => {
    if (!speaker) {
      return [];
    }

    if (Array.isArray(speaker.available_lectures) && speaker.available_lectures.length > 0) {
      const normalized = normalizeLectures(speaker.available_lectures);
      if (normalized.length > 0) {
        return normalized;
      }
    }

    return buildFallbackLectures(speaker.python_expertise);
  }, [speaker]);

  const lectureCards = useMemo(() => {
    const buildLectureAbstract = (title) => {
      const topic = title || "Python topic";
      return [
        `This session introduces the core ideas behind ${topic} in a structured way.`,
        "We begin with the problem space and why it matters in real-world systems.",
        "Key Python concepts and libraries are mapped to practical workflows.",
        "We will walk through a simplified case study with clear tradeoffs.",
        "Participants will see how to design, build, and iterate safely.",
        "Common pitfalls and debugging patterns are highlighted with examples.",
        "You will learn how to measure outcomes and validate assumptions.",
        "The talk ends with a pragmatic checklist for applying the ideas.",
        "A short Q&A is included to connect the material to your context.",
      ].join("\n");
    };

    return lectureItems.map((lecture) => ({
      ...lecture,
      abstract: lecture.description?.trim() || buildLectureAbstract(lecture.title),
    }));
  }, [lectureItems]);

  const recordings = useMemo(() => {
    if (!speaker) {
      return [];
    }

    return [speaker.video_1, speaker.video_2, speaker.video_3].filter(Boolean);
  }, [speaker]);

  if (!speaker) {
    return (
      <section className="section-shell py-10">
        <p className="text-[#4a6a81]">Loading speaker profile...</p>
      </section>
    );
  }

  return (
    <section className="section-shell py-8 md:py-12">
      <div className="surface-card p-6 md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.65fr_1fr]">
          <div>
            <div className="mb-8 border-b border-[#d8e5ef] pb-6">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-extrabold text-[#12364f] md:text-4xl">{speaker.name}</h1>
                <span className="rounded-full bg-[#eaf3fb] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#2f77a9]">
                  {speaker.country}
                </span>
              </div>

              {speaker.headline && (
                <p className="text-lg font-semibold text-[#1f4f72]">{speaker.headline}</p>
              )}

              <p className="mt-2 text-sm text-[#4a6a81]">
                {speaker.affiliation && <span>{speaker.affiliation}</span>}
                {speaker.affiliation && speaker.city && <span> - </span>}
                {speaker.city && <span>{speaker.city}</span>}
              </p>

              <div className="mt-4 inline-flex rounded-full bg-[#f2f8fd] px-3 py-1 text-sm font-semibold text-[#1f4f72]">
                {speaker.experience_years}+ years with Python
              </div>
            </div>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-[#143a54]">Biography</h2>
              <div className="mt-3 space-y-4 text-[1.03rem] leading-relaxed text-[#355064]">
                {(speaker.bio || "No biography added yet.")
                  .split("\n")
                  .filter((line) => line.trim().length > 0)
                  .map((line, idx) => (
                    <p key={`${line}-${idx}`}>{line}</p>
                  ))}
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-[#143a54]">Python Expertise</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(speaker.python_expertise || "Python")
                  .split(",")
                  .map((topic) => topic.trim())
                  .filter(Boolean)
                  .map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-[#d5e2ec] bg-[#f8fcff] px-3 py-1 text-sm font-semibold text-[#1f4f72]"
                    >
                      {topic}
                    </span>
                  ))}
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-[#143a54]">Available Lectures</h2>
              {lectureCards.length === 0 ? (
                <p className="mt-3 text-[#4a6a81]">Lecture topics will be published soon.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {lectureCards.map((lecture, index) => {
                    const isOpen =
                      activeLectureIndex === index ||
                      hoveredLectureIndex === index;

                    return (
                      <li
                        key={`${lecture.title || "lecture"}-${index}`}
                        className="relative rounded-xl border border-[#d7e4ee] bg-[#fafdff] p-4 transition hover:border-[#aac6db] card-hover"
                        onMouseEnter={() => setHoveredLectureIndex(index)}
                        onMouseLeave={() => setHoveredLectureIndex(null)}
                      >
                        <button
                          type="button"
                          className="w-full text-left"
                          onClick={() =>
                            setActiveLectureIndex((prev) =>
                              prev === index ? null : index
                            )
                          }
                        >
                          <h3 className="text-lg font-bold text-[#12364f]">{`Lecture ${index + 1}`}</h3>
                          {lecture.title && (
                            <p className="mt-1 text-sm font-semibold text-[#4a6a81]">
                              {lecture.title}
                            </p>
                          )}
                        </button>

                        {isOpen && (
                          <div className="mt-3 rounded-lg border border-[#e1edf6] bg-white px-4 py-3 text-sm leading-relaxed text-[#486980] shadow-[0_8px_18px_rgba(15,31,44,0.08)]">
                            {lecture.abstract
                              .split("\n")
                              .filter((line) => line.trim().length > 0)
                              .map((line, idx) => (
                                <p key={`${line}-${idx}`} className="mt-1 first:mt-0">
                                  {line}
                                </p>
                              ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#143a54]">Recorded Talks</h2>
              {recordings.length === 0 ? (
                <p className="mt-3 text-[#4a6a81]">No recordings added yet.</p>
              ) : (
                <ul className="mt-4 space-y-2 text-sm">
                  {recordings.map((url, index) => (
                    <li key={url}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-[#1f4f72] hover:underline"
                      >
                        Watch Recording {index + 1}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-[#d7e4ee] bg-white p-4 shadow-[0_10px_28px_rgba(15,31,44,0.08)]">
              {speaker.profile_image_url ? (
                <img
                  src={speaker.profile_image_url}
                  alt={speaker.name}
                  className="h-80 w-full rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-80 w-full items-center justify-center rounded-xl bg-[#eaf3fb] text-5xl font-extrabold text-[#2f77a9]">
                  {(speaker.name || "S").charAt(0).toUpperCase()}
                </div>
              )}
              <p className="mt-3 text-xl font-semibold text-[#12364f]">{speaker.name}</p>
              {speaker.headline && <p className="mt-1 text-sm text-[#4a6a81]">{speaker.headline}</p>}
            </div>

            <div className="rounded-2xl border border-[#d7e4ee] bg-[#fafdff] p-5">
              <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#2f77a9]">
                Professional Links
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {speaker.linkedin_url && (
                  <li>
                    <a
                      href={speaker.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-semibold text-[#1f4f72] hover:underline"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4 text-[#0a66c2]"
                        fill="currentColor"
                      >
                        <path d="M20.45 20.45h-3.55v-5.55c0-1.32-.03-3.02-1.84-3.02-1.84 0-2.12 1.44-2.12 2.93v5.64H9.39V9h3.41v1.56h.05c.48-.9 1.65-1.84 3.39-1.84 3.63 0 4.3 2.39 4.3 5.5v6.23ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.11 20.45H3.57V9h3.54v11.45Z" />
                      </svg>
                      LinkedIn Profile
                    </a>
                  </li>
                )}
                {speaker.github_url && (
                  <li>
                    <a
                      href={speaker.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-semibold text-[#1f4f72] hover:underline"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4 text-[#24292f]"
                        fill="currentColor"
                      >
                        <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.2.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.8 1.4 3.5 1.1.1-.8.4-1.4.7-1.7-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.2 2.8.1 3.1.8.8 1.3 1.9 1.3 3.2 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1 .8 2.1v3.1c0 .4.2.7.8.6A12 12 0 0 0 12 .5Z" />
                      </svg>
                      GitHub Profile
                    </a>
                  </li>
                )}
                {!speaker.linkedin_url &&
                  !speaker.github_url && (
                    <li className="text-[#4a6a81]">Professional links will be updated soon.</li>
                  )}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#d7e4ee] bg-white p-5">
              <h3 className="mb-3 text-lg font-bold text-[#143a54]">Invite This Speaker</h3>
              <p className="mb-4 text-sm leading-relaxed text-[#4a6a81]">
                Send your event details and preferred lecture to receive availability confirmation.
              </p>
              <Link href={`/request-speaker?speaker=${speaker.id}`} className="btn-primary w-full">
                Request This Speaker
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
