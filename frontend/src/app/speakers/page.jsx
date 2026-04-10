import SpeakersPageClient from "@/components/SpeakersPageClient";
import { getSpeakersList } from "@/lib/publicData";

export default async function SpeakersPage() {
  const { speakers, error } = await getSpeakersList();

  return <SpeakersPageClient initialSpeakers={speakers} hasError={error} />;
}
