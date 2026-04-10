import Link from "next/link";

export default function RequestSpeakerAccessNotice({ authChecked, role }) {
  if (!authChecked || role === "organizer") {
    return null;
  }

  return (
    <div className="mb-6 rounded-2xl border border-[#f0c9b3] bg-[#fff4ee] p-5 text-sm text-[#8a4b2a]">
      <p className="font-semibold">Organizer access required</p>
      <p className="mt-2">
        Only users registered as organizers can submit speaker requests.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/auth/login" className="btn-primary text-sm">
          Login as Organizer
        </Link>
        <Link href="/auth/register" className="btn-secondary text-sm">
          Register as Organizer
        </Link>
      </div>
    </div>
  );
}
