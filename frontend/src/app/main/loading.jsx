import Loader from "@/components/Loader";

export default function MainLoading() {
  return (
    <section className="section-shell py-16">
      <div className="surface-card p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#2f77a9]">
          Home
        </p>
        <Loader />
      </div>
    </section>
  );
}
