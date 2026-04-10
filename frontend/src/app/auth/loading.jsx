import Loader from "@/components/Loader";

export default function AuthLoading() {
  return (
    <section className="section-shell py-10">
      <div className="mx-auto max-w-md surface-card p-7 md:p-8">
        <h1 className="text-3xl font-extrabold text-[#12364f]">Opening</h1>
        <p className="mt-2 text-sm text-[#4a6a81]">
          Preparing the sign-in flow.
        </p>
        <Loader />
      </div>
    </section>
  );
}
