export default function BecomeSpeakerAccessNotice({ authChecked, role }) {
  if (!authChecked || role === "speaker") {
    return null;
  }

  return (
    <div className="mb-6 rounded-2xl border border-[#f0c9b3] bg-[#fff4ee] p-5 text-sm text-[#8a4b2a]">
      <p className="font-semibold">Speaker access required</p>
      <p className="mt-2">
        Only users registered as speakers can submit the application.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a href="/auth/login" className="btn-primary text-sm">
          Login as Speaker
        </a>
        <a href="/auth/register" className="btn-secondary text-sm">
          Register as Speaker
        </a>
      </div>
    </div>
  );
}
