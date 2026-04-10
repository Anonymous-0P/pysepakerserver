export default function RequestSpeakerEventDetailsForm({
  form,
  handleChange,
  submitRequest,
  worldCountries,
  onBack,
}) {
  return (
    <form onSubmit={submitRequest} className="space-y-8">
      <div className="border-t border-[#e3e8ee] pt-8">
        <div className="grid gap-5 md:grid-cols-[220px_1fr]">
          <label className="text-sm font-semibold text-[#244058]">
            Lecture*
          </label>
          <select
            name="lecture"
            value={form.lecture}
            onChange={handleChange}
            required
            className="field"
          >
            <option value="">Select a lecture</option>
            <option value="foundations">Foundations of Python</option>
            <option value="ai">Python for AI &amp; ML</option>
            <option value="data">Data Engineering in Python</option>
            <option value="web">Python for Web Systems</option>
          </select>

          <label className="text-sm font-semibold text-[#244058]">
            Lecture will be given in*
          </label>
          <select
            name="lecture_language"
            value={form.lecture_language}
            onChange={handleChange}
            required
            className="field"
          >
            <option value="">Select a language</option>
            <option value="english">English</option>
            <option value="hindi">Hindi</option>
          </select>

          <label className="text-sm font-semibold text-[#244058]">
            Talk format*
          </label>
          <select
            name="talk_format"
            value={form.talk_format}
            onChange={handleChange}
            required
            className="field"
          >
            <option value="in_person">In person</option>
            <option value="virtual">Virtual</option>
          </select>

          <label className="text-sm font-semibold text-[#244058]">
            Title of Event*
          </label>
          <input
            type="text"
            name="event_title"
            value={form.event_title}
            onChange={handleChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Description*
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Anticipated audience size*
          </label>
          <input
            type="number"
            min="1"
            name="audience_size"
            value={form.audience_size}
            onChange={handleChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Host organization type*
          </label>
          <select
            name="host_type"
            value={form.host_type}
            onChange={handleChange}
            required
            className="field"
          >
            <option value="">Select a type</option>
            <option value="university">University</option>
            <option value="college">College</option>
            <option value="nonprofit">Nonprofit</option>
            <option value="community">Community Group</option>
          </select>

          <label className="text-sm font-semibold text-[#244058]">
            Host organization name*
          </label>
          <input
            type="text"
            name="host_name"
            value={form.host_name}
            onChange={handleChange}
            required
            className="field"
          />
        </div>
      </div>

      <div className="border-t border-[#e3e8ee] pt-8">
        <div className="grid gap-5 md:grid-cols-[220px_1fr]">
          <div className="text-sm font-semibold text-[#244058]">
            Event dates for this lecture*
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#517088]">
                Start Date
              </label>
              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                required
                className="field"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#517088]">
                End Date
              </label>
              <input
                type="date"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                required
                className="field"
              />
            </div>
          </div>

          <label className="text-sm font-semibold text-[#244058]">
            Street Address*
          </label>
          <input
            type="text"
            name="street_address"
            value={form.street_address}
            onChange={handleChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            City*
          </label>
          <input
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            State/Province
          </label>
          <input
            type="text"
            name="state"
            value={form.state}
            onChange={handleChange}
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Country*
          </label>
          <select
            name="country"
            value={form.country}
            onChange={handleChange}
            required
            className="field"
          >
            <option value="">Select a country</option>
            {worldCountries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>

          <label className="text-sm font-semibold text-[#244058]">
            Postal Code*
          </label>
          <input
            type="text"
            name="postal_code"
            value={form.postal_code}
            onChange={handleChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Contact Name*
          </label>
          <input
            type="text"
            name="contact_name"
            value={form.contact_name}
            onChange={handleChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Contact Email*
          </label>
          <input
            type="email"
            name="contact_email"
            value={form.contact_email}
            onChange={handleChange}
            required
            className="field"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-4">
        <button type="submit" className="btn-primary">
          Submit Request
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onBack}
        >
          Back to Organizer Info
        </button>
      </div>
    </form>
  );
}
