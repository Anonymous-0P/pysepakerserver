"use client";

export default function UserDashboard() {
  const requests = [
    {
      id: 1,
      event: "Django Workshop",
      speaker: "Rahul Sharma",
      status: "Pending",
    },
    {
      id: 2,
      event: "Python Basics",
      speaker: "Anita Verma",
      status: "Accepted",
    },
  ];

  return (
    <div className="section-shell mx-auto max-w-5xl">
      <h1 className="mb-6 text-3xl font-bold text-[#12364f]">
        User Dashboard
      </h1>

      <h2 className="mb-4 text-xl font-semibold text-[#1f4f72]">
        My Speaker Requests
      </h2>

      <div className="space-y-4">
        {requests.map((req) => (
          <div
            key={req.id}
            className="surface-card flex flex-wrap items-start justify-between gap-3 rounded-xl p-4"
          >
            <div>
              <p className="font-semibold text-[#12364f]">{req.event}</p>
              <p className="text-sm text-[#4a6a81]">
                Speaker: {req.speaker}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                req.status === "Accepted"
                  ? "bg-[#e8f3fc] text-[#1f4f72]"
                  : "bg-[#f2f8fd] text-[#2f77a9]"
              }`}
            >
              {req.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
