export default function BecomeSpeakerPersonalSection({
  form,
  handleChange,
  worldCountries,
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[#12364f]">Personal</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            GitHub URL*
          </label>
          <input
            name="github_url"
            placeholder="https://github.com/username"
            onChange={handleChange}
            className="field"
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Email*
          </label>
          <input
            name="email"
            type="email"
            placeholder="name@example.com"
            onChange={handleChange}
            className="field"
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Mobile Phone
          </label>
          <input
            name="mobile_phone"
            placeholder="Mobile number"
            onChange={handleChange}
            className="field"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Employer
          </label>
          <input
            name="employer"
            placeholder="Organization / Company"
            onChange={handleChange}
            className="field"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            City*
          </label>
          <input
            name="city"
            placeholder="City"
            onChange={handleChange}
            className="field"
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            State/Province
          </label>
          <input
            name="state"
            placeholder="State / Province"
            onChange={handleChange}
            className="field"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Country*
          </label>
          <select
            name="country"
            onChange={handleChange}
            className="field"
            required
            value={form.country}
          >
            <option value="">Select a country</option>
            {worldCountries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Postal Code*
          </label>
          <input
            name="postal_code"
            placeholder="Postal code"
            onChange={handleChange}
            className="field"
            required
          />
        </div>
      </div>
    </div>
  );
}
