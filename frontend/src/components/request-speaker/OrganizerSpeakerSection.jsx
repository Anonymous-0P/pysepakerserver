export default function OrganizerSpeakerSection({
  loading,
  form,
  organizer,
  speakerSearch,
  speakerTopic,
  speakerCountry,
  speakerTopics,
  speakerCountries,
  visibleSpeakers,
  filteredSpeakers,
  speakerDisplayCount,
  selectedSpeaker,
  canAddEvent,
  locationError,
  locating,
  communitySearch,
  communityValue,
  filteredCommunities,
  handleChange,
  handleOrganizerChange,
  handleUseCurrentLocation,
  setCommunitySearch,
  onSpeakerSearchChange,
  onSpeakerTopicChange,
  onSpeakerCountryChange,
  onSelectSpeaker,
  onClearSpeaker,
  onShowMoreSpeakers,
  onAddEvent,
  formatCommunityValue,
}) {
  if (loading) {
    return <p className="text-[#4a6a81]">Loading speakers...</p>;
  }

  return (
    <div className="space-y-10">
      <div>
        <div className="rounded-xl border border-[#e3e8ee] bg-[#f8fafc] px-5 py-3 text-sm text-[#49657a]">
          (*) denotes required field.
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[220px_1fr]">
          <label className="text-sm font-semibold text-[#244058]">
            Current Location*
          </label>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                name="current_location"
                value={form.current_location}
                onChange={handleChange}
                required
                className="field flex-1 min-w-[220px]"
              />
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                className="btn-secondary text-sm"
                disabled={locating}
              >
                {locating ? "Detecting..." : "Use my current location"}
              </button>
            </div>
            {locationError && (
              <p className="text-sm text-red-600">{locationError}</p>
            )}
          </div>

          <label className="text-sm font-semibold text-[#244058]">
            Nearest Python Community*
          </label>
          <div className="space-y-3">
            <div className="space-y-2">
              <input
                type="text"
                name="python_community_search"
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value)}
                placeholder="Search by city or community"
                className="field"
              />
              <select
                name="python_community"
                value={communityValue}
                onChange={handleChange}
                required={!form.python_community}
                className="field"
              >
                <option value="">Select a community</option>
                {filteredCommunities.map((item) => (
                  <option
                    key={`${item.city}-${item.community}`}
                    value={formatCommunityValue(item)}
                  >
                    {item.city}{" -> "}{item.community}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="text-sm font-semibold text-[#244058]">
            Talk Organizer Name*
          </label>
          <input
            type="text"
            name="name"
            value={organizer.name}
            onChange={handleOrganizerChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Talk Organizer E-mail*
          </label>
          <input
            type="email"
            name="email"
            value={organizer.email}
            onChange={handleOrganizerChange}
            required
            className="field"
          />

          <label className="text-sm font-semibold text-[#244058]">
            Find Speaker*
          </label>
          <div className="space-y-3">
            <input
              type="text"
              value={speakerSearch}
              onChange={(e) => onSpeakerSearchChange(e.target.value)}
              placeholder="Search by name, topic, or city"
              className="field"
            />
            <div className="grid gap-3 md:grid-cols-2">
              <select
                value={speakerTopic}
                onChange={(e) => onSpeakerTopicChange(e.target.value)}
                className="field"
              >
                <option value="">All topics</option>
                {speakerTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
              <select
                value={speakerCountry}
                onChange={(e) => onSpeakerCountryChange(e.target.value)}
                className="field"
              >
                <option value="">All countries</option>
                {speakerCountries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>
            <div className="max-h-72 overflow-y-auto rounded-xl border border-[#e3e8ee] bg-white">
              {visibleSpeakers.length === 0 ? (
                <p className="px-4 py-3 text-sm text-[#4a6a81]">
                  No speakers match your search yet.
                </p>
              ) : (
                <div className="divide-y divide-[#e3e8ee]">
                  {visibleSpeakers.map((speaker) => {
                    const isSelected =
                      String(form.speaker_id) === String(speaker.id);
                    return (
                      <button
                        key={speaker.id}
                        type="button"
                        onClick={() => onSelectSpeaker(speaker.id)}
                        className={`w-full text-left px-4 py-3 transition ${
                          isSelected
                            ? "bg-[#e8f3fc]"
                            : "hover:bg-[#f8fbfe]"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#1f3d56]">
                              {speaker.name}
                            </p>
                            <p className="text-xs text-[#4a6a81]">
                              {speaker.python_expertise || "Python Speaker"}
                            </p>
                            <p className="text-xs text-[#7a91a2]">
                              {speaker.city || "--"}
                              {speaker.country ? `, ${speaker.country}` : ""}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isSelected
                                ? "bg-[#1f4f72] text-white"
                                : "bg-[#f2f7fb] text-[#1f4f72]"
                            }`}
                          >
                            {isSelected ? "Selected" : "Select"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {filteredSpeakers.length > speakerDisplayCount && (
              <button
                type="button"
                onClick={onShowMoreSpeakers}
                className="btn-secondary text-sm"
              >
                Show more speakers
              </button>
            )}
            {selectedSpeaker && (
              <div className="rounded-xl border border-[#d7e4ee] bg-[#f8fbfe] px-4 py-3 text-sm text-[#24465e]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">Selected speaker</p>
                    <p>
                      {selectedSpeaker.name}{" "}
                      {selectedSpeaker.python_expertise
                        ? `(${selectedSpeaker.python_expertise})`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClearSpeaker}
                    className="btn-secondary text-xs"
                  >
                    Clear selection
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="text-sm text-[#49657a] md:col-span-2">
            You can request a single talk for the selected speaker.
          </div>
        </div>

        <div className="mt-8">
          <button
            type="button"
            className={`btn-primary ${!canAddEvent ? "opacity-60 cursor-not-allowed" : ""}`}
            disabled={!canAddEvent}
            onClick={onAddEvent}
          >
            Add Event
          </button>
        </div>
      </div>
    </div>
  );
}
