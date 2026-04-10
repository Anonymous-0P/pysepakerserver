import Link from "next/link";

export default function SpeakerCard({ speaker }) {
  return (
    <div className="border p-4 rounded shadow">
      <p>{speaker.bio}</p>

      <Link
        href={`/speakers/${speaker.id}`}
        className="text-blue-600 mt-2 inline-block"
      >
        View Profile →
      </Link>
    </div>
  );
}
