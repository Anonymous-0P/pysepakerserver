import Link from "next/link";

export default function RequestSpeakerGuidelinesCard() {
  return (
    <div className="mb-8 rounded-2xl border border-[#d7e4ee] bg-[#fafdff] p-6 text-sm text-[#49657a]">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#2f77a9]">
        PySpeaker Guidelines (Quick Summary)
      </p>
      <ul className="mt-3 space-y-2">
        <li>Requests for large events and conferences are reviewed before approval.</li>
        <li>PySpeaker prioritizes affiliated community events when travel funding is limited.</li>
        <li>Speakers are volunteers and do not accept honorariums.</li>
        <li>Travel funding depends on attendee thresholds; see the full guidelines for details.</li>
      </ul>
      <div className="mt-4">
        <Link href="/guidelines" className="btn-secondary text-sm">
          Read Full Guidelines
        </Link>
      </div>
    </div>
  );
}
