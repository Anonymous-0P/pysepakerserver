"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const emptyLabel = "—";

  const formatAffiliation = (value) => {
    if (value === "yes") return "Yes";
    if (value === "no") return "No";
    return value || emptyLabel;
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const res = await api.get("/adminpanel/requests/");
      setRequests(res.data);
      if (res.data.length > 0) {
        setSelected(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to load requests", err);
    }
  };

  return (
    <div className="section-shell mx-auto max-w-7xl">
      <h1 className="mb-6 text-3xl font-bold text-[#12364f]">
        Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="surface-card p-4 space-y-3">
          <h2 className="font-semibold">Speaker Requests</h2>

          {requests.map((req) => (
            <button
              key={req.id}
              onClick={() => setSelected(req)}
              className={`w-full text-left rounded-xl p-3 border ${
                selected?.id === req.id
                  ? "bg-[#e8f3fc] border-[#2f77a9]"
                  : "border-[#e3edf5]"
              }`}
            >
              <p className="font-semibold">{req.event_title}</p>
              <p className="text-xs text-gray-500">
                {req.organizer_name || req.organizer__username}
              </p>
            </button>
          ))}
        </div>

        <div className="surface-card p-6 lg:col-span-2">
          {!selected ? (
            <p>No request selected</p>
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-4">
                {selected.event_title}
              </h2>

              <div className="grid gap-3 md:grid-cols-2">
                <p><b>Organizer:</b> {selected.organizer_name || emptyLabel}</p>
                <p><b>Organizer Email:</b> {selected.organizer_email || emptyLabel}</p>
                <p><b>Organizer Community Affiliation:</b> {formatAffiliation(selected.organizer_community_affiliation)}</p>
                <p><b>Organizer Community:</b> {selected.organizer_community_name || emptyLabel}</p>
                <p><b>Lecture:</b> {selected.lecture || emptyLabel}</p>
                <p><b>Language:</b> {selected.lecture_language || emptyLabel}</p>
                <p><b>Talk Format:</b> {selected.talk_format || emptyLabel}</p>
                <p><b>Audience Size:</b> {selected.audience_size ?? emptyLabel}</p>
                <p><b>Host Type:</b> {selected.host_type || emptyLabel}</p>
                <p><b>Host Name:</b> {selected.host_name || emptyLabel}</p>
                <p><b>Start Date:</b> {selected.start_date || emptyLabel}</p>
                <p><b>End Date:</b> {selected.end_date || emptyLabel}</p>
                <p><b>City:</b> {selected.city || emptyLabel}</p>
                <p><b>State:</b> {selected.state || emptyLabel}</p>
                <p><b>Country:</b> {selected.country || emptyLabel}</p>
                <p><b>Postal Code:</b> {selected.postal_code || emptyLabel}</p>
                <p><b>Contact Name:</b> {selected.contact_name || emptyLabel}</p>
                <p><b>Contact Email:</b> {selected.contact_email || emptyLabel}</p>
              </div>

              <div className="mt-4">
                <p className="font-semibold">Description</p>
                <p className="text-gray-600">{selected.description || emptyLabel}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
