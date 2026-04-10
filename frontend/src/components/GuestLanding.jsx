import Link from "next/link";

export default function GuestLanding() {
  return (
    <div className="guest-landing min-h-[calc(100vh-80px)] bg-[#232b6b] text-white">
      <section className="relative min-h-[calc(100vh-80px)] overflow-hidden">
        <div className="absolute inset-0">
          <svg className="absolute left-0 top-0 h-40 w-full" viewBox="0 0 1440 160" preserveAspectRatio="none">
            <path
              fill="#f5c542"
              d="M0 0H1440V90C1230 140 980 140 720 100C480 60 210 60 0 100Z"
            />
            <path
              fill="#2f7bbf"
              d="M0 70C210 20 480 20 720 70C960 120 1230 120 1440 70V0H0Z"
            />
          </svg>

          <div className="guest-cloud guest-cloud-left" />
          <div className="guest-cloud guest-cloud-right" />

          <div className="guest-orbit guest-orbit-left" />
          <div className="guest-orbit guest-orbit-right" />

          <span className="guest-sparkle guest-sparkle-1" />
          <span className="guest-sparkle guest-sparkle-2" />
          <span className="guest-sparkle guest-sparkle-3" />
          <span className="guest-sparkle guest-sparkle-4" />
        </div>

        <div className="section-shell relative z-10 flex min-h-[calc(100vh-80px)] flex-col items-center justify-center py-24 text-center md:py-28">
          <h1 className="flex flex-wrap items-center justify-center gap-3 text-4xl font-semibold tracking-wide text-[#8dc8ff] md:text-5xl">
            <img src="/brand/pyspeaker-logo.svg" alt="PySpeaker" className="h-10 w-10 md:h-12 md:w-12" />
            PySpeaker
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/80 md:text-lg">
            PySpeaker connects organizers with trusted Python educators for workshops, talks,
            and technical sessions. Discover speakers, request sessions, and build community
            programs with clear workflows.
          </p>
          <div className="mt-10">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center rounded-full bg-[#f5c542] px-8 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#1d1f3d] shadow-[0_10px_24px_rgba(245,197,66,0.35)] transition hover:-translate-y-0.5"
            >
              Register
            </Link>
          </div>
        </div>

        <svg className="absolute bottom-0 left-0 h-40 w-full" viewBox="0 0 1440 160" preserveAspectRatio="none">
          <rect width="1440" height="160" fill="#232b6b" />
          <g fill="#f5c542">
            <rect x="0" y="90" width="90" height="70" />
            <rect x="110" y="70" width="80" height="90" />
            <rect x="210" y="95" width="120" height="65" />
            <rect x="360" y="80" width="70" height="80" />
            <rect x="460" y="60" width="120" height="100" />
            <rect x="600" y="85" width="90" height="75" />
            <rect x="720" y="70" width="110" height="90" />
            <rect x="860" y="92" width="95" height="68" />
            <rect x="980" y="65" width="130" height="95" />
            <rect x="1140" y="86" width="110" height="74" />
            <rect x="1280" y="75" width="160" height="85" />
          </g>
          <g fill="#2f7bbf">
            <rect x="40" y="120" width="70" height="40" />
            <rect x="260" y="125" width="80" height="35" />
            <rect x="520" y="118" width="90" height="42" />
            <rect x="740" y="122" width="80" height="38" />
            <rect x="1020" y="120" width="90" height="40" />
            <rect x="1220" y="118" width="100" height="42" />
          </g>
        </svg>
      </section>
    </div>
  );
}
