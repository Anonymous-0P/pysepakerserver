export default function BecomeSpeakerProfileSection({
  form,
  handleChange,
  handleFileChange,
  handleLectureChange,
  addLecture,
  removeLecture,
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[#12364f]">Speaker Profile</h2>
      <div className="mt-4 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Profile photo
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="field"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Brief bio (shown on your profile)*
          </label>
          <textarea
            name="bio"
            placeholder="Short bio highlighting your expertise and experience"
            rows={4}
            onChange={handleChange}
            className="field"
            required
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
            Available lectures*
          </label>
          <div className="space-y-6">
            {form.lectures.map((lecture, index) => (
              <div
                key={`lecture-${index}`}
                className="rounded-xl border border-[#e3e8ee] bg-[#f8fafc] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1f3d56]">
                    Lecture {index + 1}
                  </p>
                  {form.lectures.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLecture(index)}
                      className="rounded-full px-3 py-1 text-xs font-semibold text-[#8d2437] hover:bg-[#fff5f6]"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
                      Title*
                    </label>
                    <input
                      placeholder="Lecture title"
                      onChange={(e) =>
                        handleLectureChange(index, "title", e.target.value)
                      }
                      className="field"
                      required
                      value={lecture.title}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
                      Duration*
                    </label>
                    <input
                      placeholder="e.g., 45 minutes"
                      onChange={(e) =>
                        handleLectureChange(index, "duration", e.target.value)
                      }
                      className="field"
                      required
                      value={lecture.duration}
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
                      Outline*
                    </label>
                    <input
                      placeholder="Key sections or flow"
                      onChange={(e) =>
                        handleLectureChange(index, "outline", e.target.value)
                      }
                      className="field"
                      required
                      value={lecture.outline}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#1f3d56]">
                      Abstract*
                    </label>
                    <textarea
                      rows={8}
                      placeholder="8-10 lines summarizing the lecture"
                      onChange={(e) =>
                        handleLectureChange(index, "abstract", e.target.value)
                      }
                      className="field"
                      required
                      value={lecture.abstract}
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addLecture}
              className="btn-secondary w-fit"
            >
              Add Another Lecture
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
