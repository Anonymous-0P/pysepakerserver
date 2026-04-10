export default function FormStatus({ status }) {
  if (!status || !status.message) {
    return null;
  }

  const tone = status.type || "success";
  const isError = tone === "error";
  const isInfo = tone === "info";
  const styles = isError
    ? "border-[#f0c9b3] bg-[#fff4ee] text-[#8a4b2a]"
    : isInfo
      ? "border-[#cfe0f4] bg-[#f1f7ff] text-[#1f4f72]"
      : "border-[#c9e3d4] bg-[#f0fbf4] text-[#1f6a3d]";
  const heading = isError
    ? "Please fix the highlighted issues"
    : isInfo
      ? "Notice"
      : "Success";

  return (
    <div className={`rounded-2xl border p-4 text-sm ${styles}`}>
      <p className="font-semibold">{heading}</p>
      <p className="mt-1">{status.message}</p>
    </div>
  );
}
