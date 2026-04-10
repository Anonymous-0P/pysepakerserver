import Loader from "@/components/Loader";

export default function Loading() {
  return (
    <div className="section-shell py-16">
      <div className="surface-card p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#2f77a9]">
          Loading
        </p>
        <Loader />
      </div>
    </div>
  );
}
