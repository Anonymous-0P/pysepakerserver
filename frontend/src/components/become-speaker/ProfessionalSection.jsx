export default function BecomeSpeakerProfessionalSection({
  form,
  handleChange,
  handleYesNoCheckboxChange,
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[#12364f]">Professional</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Years of Python experience*
          </label>
          <input
            name="experience_years"
            type="number"
            min="0"
            placeholder="Enter years of experience"
            onChange={handleChange}
            className="field"
            required
          />
        </div>
        <div className="md:col-span-2">
          <p className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Community &amp; PSF
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="flex items-start gap-2 text-sm text-[#1f3d56]">
              <input
                type="checkbox"
                name="is_community_member"
                checked={form.is_community_member === "yes"}
                onChange={handleYesNoCheckboxChange}
                className="mt-0.5 h-4 w-4"
              />
              Are you a volunteer in the Python community?
            </label>
            <label className="flex items-start gap-2 text-sm text-[#1f3d56]">
              <input
                type="checkbox"
                name="is_psf_member"
                checked={form.is_psf_member === "yes"}
                onChange={handleYesNoCheckboxChange}
                className="mt-0.5 h-4 w-4"
              />
              Are you a PSF member?
            </label>
            <label className="flex items-start gap-2 text-sm text-[#1f3d56]">
              <input
                type="checkbox"
                name="is_psf_board_member"
                checked={form.is_psf_board_member === "yes"}
                onChange={handleYesNoCheckboxChange}
                className="mt-0.5 h-4 w-4"
              />
              Are you a PSF board member?
            </label>
            <label className="flex items-start gap-2 text-sm text-[#1f3d56]">
              <input
                type="checkbox"
                name="is_psf_fellow"
                checked={form.is_psf_fellow === "yes"}
                onChange={handleYesNoCheckboxChange}
                className="mt-0.5 h-4 w-4"
              />
              Are you a Python Software Foundation Fellow?
            </label>
            <label className="flex items-start gap-2 text-sm text-[#1f3d56]">
              <input
                type="checkbox"
                name="is_psf_community_award_winner"
                checked={form.is_psf_community_award_winner === "yes"}
                onChange={handleYesNoCheckboxChange}
                className="mt-0.5 h-4 w-4"
              />
              Are you a PSF Community Award winner?
            </label>
          </div>
        </div>
        {form.is_community_member === "yes" && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              Which community?
            </label>
            <input
              name="community_name"
              placeholder="Community name"
              onChange={handleChange}
              className="field"
              required
              value={form.community_name}
            />
          </div>
        )}
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            I belong to the following communities in the Python ecosystem
          </label>
          <textarea
            name="python_communities"
            rows={3}
            placeholder="List communities you are part of"
            onChange={handleChange}
            className="field"
            value={form.python_communities}
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            I have contributed to the following Python packages
          </label>
          <textarea
            name="python_package_contributions"
            rows={3}
            placeholder="List packages and your contributions"
            onChange={handleChange}
            className="field"
            value={form.python_package_contributions}
          />
        </div>
        {form.is_psf_board_member === "yes" && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              PSF contribution type
            </label>
            <select
              name="psf_contribution_type"
              onChange={handleChange}
              className="field"
              required
              value={form.psf_contribution_type}
            >
              <option value="">Select contribution</option>
              <option value="basic">Basic</option>
              <option value="contributing">Contributing</option>
              <option value="supporting">Supporting</option>
            </select>
          </div>
        )}
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Mentorship experience?*
          </label>
          <select
            name="mentorship_experience"
            onChange={handleChange}
            className="field"
            required
            value={form.mentorship_experience}
          >
            <option value="">Select option</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        {form.mentorship_experience === "yes" && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
              Mentorship details
            </label>
            <input
              name="mentorship_details"
              placeholder="Program, duration, or audience"
              onChange={handleChange}
              className="field"
              required
              value={form.mentorship_details}
            />
          </div>
        )}
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            CV / Resume
          </label>
          <input type="file" className="field" />
        </div>
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            URL to LinkedIn Profile
          </label>
          <input
            name="linkedin_url"
            placeholder="https://linkedin.com/in/username"
            onChange={handleChange}
            className="field"
          />
        </div>
      </div>
    </div>
  );
}
