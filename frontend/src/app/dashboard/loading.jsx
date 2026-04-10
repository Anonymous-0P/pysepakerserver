import Loader from "@/components/Loader";

export default function DashboardLoading() {
  return (
    <section className="section-shell py-8 md:py-12">
      <div className="surface-card p-8">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#2f77a9]">
          Dashboard
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#12364f]">
          Loading workspace
        </h1>
        <Loader />
      </div>
    </section>
  );
}
