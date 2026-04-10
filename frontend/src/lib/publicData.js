function normalizeApiBaseUrl(rawUrl) {
  const fallback = "http://127.0.0.1:8000/api";

  if (!rawUrl) {
    return fallback;
  }

  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

const API_BASE_URL = normalizeApiBaseUrl(
  process.env.INTERNAL_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL
);

async function fetchPublicJson(path, fallback) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return {
        data: fallback,
        error: true,
        status: response.status,
      };
    }

    return {
      data: await response.json(),
      error: false,
    };
  } catch (error) {
    console.error(`Failed to load public data from ${path}`, error);
    return {
      data: fallback,
      error: true,
    };
  }
}

export async function getHomePageData() {
  const [statsResult, speakersResult] = await Promise.all([
    fetchPublicJson("/requests/public-stats/", {
      total_talks: 0,
      talk_titles: [],
    }),
    fetchPublicJson("/speakers/list/", []),
  ]);

  const stats = statsResult.data;
  const speakers = speakersResult.data;

  return {
    talkStats: {
      totalTalks: stats?.total_talks ?? 0,
      talkTitles: Array.isArray(stats?.talk_titles) ? stats.talk_titles : [],
    },
    speakers: Array.isArray(speakers) ? speakers : [],
    errors: {
      talkStats: Boolean(statsResult.error),
      speakers: Boolean(speakersResult.error),
    },
  };
}

export async function getSpeakersList() {
  const result = await fetchPublicJson("/speakers/list/", []);
  const speakers = result.data;

  return {
    speakers: Array.isArray(speakers) ? speakers : [],
    error: Boolean(result.error),
  };
}
