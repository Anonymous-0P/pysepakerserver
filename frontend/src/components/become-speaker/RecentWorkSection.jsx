export default function BecomeSpeakerRecentWorkSection({ urlErrors, handleChange }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[#12364f]">Recent Work</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Talk link 1*
          </label>
          <input
            name="lecture_video_url"
            type="url"
            placeholder="https://..."
            onChange={handleChange}
            className="field"
            required
          />
          {urlErrors.lecture_video_url && (
            <p className="mt-1 text-xs text-red-600">{urlErrors.lecture_video_url}</p>
          )}
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Talk link 2*
          </label>
          <input
            name="talk_slides_url"
            type="url"
            placeholder="https://..."
            onChange={handleChange}
            className="field"
            required
          />
          {urlErrors.talk_slides_url && (
            <p className="mt-1 text-xs text-red-600">{urlErrors.talk_slides_url}</p>
          )}
        </div>
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Talk link 3*
          </label>
          <input
            name="additional_video_url"
            type="url"
            placeholder="https://..."
            onChange={handleChange}
            className="field"
            required
          />
          {urlErrors.additional_video_url && (
            <p className="mt-1 text-xs text-red-600">
              {urlErrors.additional_video_url}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
