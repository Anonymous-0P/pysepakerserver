import MainHome from "../../components/MainHome";
import { getHomePageData } from "@/lib/publicData";

export default async function MainPage() {
  const { talkStats, speakers, errors } = await getHomePageData();

  return (
    <MainHome
      initialTalkStats={talkStats}
      initialSpeakers={speakers}
      dataErrors={errors}
    />
  );
}
