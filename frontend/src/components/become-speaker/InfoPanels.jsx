export default function BecomeSpeakerInfoPanels() {
  return (
    <div className="surface-card mb-6 max-w-4xl space-y-5 p-7 md:p-8">
      <div>
        <h2 className="text-lg font-bold text-[#12364f]">Expectations</h2>
        <p className="mt-3 text-sm text-[#486980]">
          Applicants should show a record of achievement and at least five
          years of experience in academia, industry, or both. Academic
          applicants should demonstrate high-impact scholarship. Industry
          applicants should show evidence of significant contributions to the
          field and expertise in a topic relevant to the Python community.
        </p>
      </div>
      <div>
        <h2 className="text-lg font-bold text-[#12364f]">Conditions</h2>
        <p className="mt-3 text-sm text-[#486980]">
          The PySpeaker program is an outreach initiative intended to serve
          the Python community. Participation is at the discretion of the
          PySpeaker committee and is subject to professional conduct and
          community guidelines.
        </p>
      </div>
    </div>
  );
}
