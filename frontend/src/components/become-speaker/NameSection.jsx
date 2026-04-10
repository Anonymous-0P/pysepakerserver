export default function BecomeSpeakerNameSection({
  form,
  handleChange,
  titleOptions,
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[#12364f]">Name</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Title*
          </label>
          <select
            name="title"
            onChange={handleChange}
            className="field"
            required
            value={form.title}
          >
            <option value="">Select a title</option>
            {titleOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            First*
          </label>
          <input
            name="first_name"
            placeholder="First name"
            onChange={handleChange}
            className="field"
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Middle
          </label>
          <input
            name="middle_name"
            placeholder="Middle name"
            onChange={handleChange}
            className="field"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Last*
          </label>
          <input
            name="last_name"
            placeholder="Last name"
            onChange={handleChange}
            className="field"
            required
          />
        </div>
      </div>
    </div>
  );
}
