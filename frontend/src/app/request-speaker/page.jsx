"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/services/api";
import RequestSpeakerAccessNotice from "@/components/request-speaker/AccessNotice";
import RequestSpeakerHeaderSection from "@/components/request-speaker/HeaderSection";
import RequestSpeakerGuidelinesCard from "@/components/request-speaker/GuidelinesCard";
import OrganizerSpeakerSection from "@/components/request-speaker/OrganizerSpeakerSection";
import RequestSpeakerEventDetailsForm from "@/components/request-speaker/EventDetailsForm";
import FormStatus from "@/components/forms/FormStatus";

const WORLD_COUNTRIES = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brazil",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo (Congo-Brazzaville)",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czechia",
  "Democratic Republic of the Congo",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "France",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

const COMMUNITY_OPTIONS = [
  { city: "Hyderabad, Telangana", community: "Hyderabad Python User Group (HydPy)" },
  { city: "Delhi NCR", community: "PyDelhi - Python Delhi User Group" },
  { city: "Pune, Maharashtra", community: "PythonPune" },
  { city: "Bengaluru, Karnataka", community: "BangPypers - Bangalore Python User Group" },
  { city: "Mumbai, Maharashtra", community: "Mumbai Python User Group (MumPy)" },
  { city: "Chennai, Tamil Nadu", community: "Chennai Python User Group (ChennaiPy)" },
  { city: "Kolkata, West Bengal", community: "Kolkata Python User Group (PyKolkata)" },
  { city: "Ahmedabad, Gujarat", community: "Ahmedabad Python User Group (PyAhmedabad)" },
  { city: "Kochi, Kerala", community: "Kochi Python User Group (KochiPy)" },
  { city: "Jaipur, Rajasthan", community: "Jaipur Python User Group (PyJaipur)" },
  { city: "Belagavi, Karnataka", community: "BelPy" },
  { city: "Bengaluru, Karnataka", community: "Django Girls BLR" },
  { city: "Lucknow, Uttar Pradesh", community: "PyLucknow" },
  { city: "Indore, Madhya Pradesh", community: "PyIndore" },
  { city: "Chandigarh, Punjab", community: "PyChandigarh" },
  { city: "Bhubaneswar, Odisha", community: "PyBhubaneswar" },
  { city: "Nagpur, Maharashtra", community: "PyNagpur" },
  { city: "Surat, Gujarat", community: "PySurat" },
  { city: "Coimbatore, Tamil Nadu", community: "PyCoimbatore" },
  { city: "Trivandrum, Kerala", community: "PyTrivandrum" },
  { city: "Patna, Bihar", community: "PyPatna" },
  { city: "Visakhapatnam, Andhra Pradesh", community: "VizagPy" },
  { city: "Goa, Goa", community: "PyGoa" },
  { city: "Mysuru, Karnataka", community: "PyMysuru" },
  { city: "Madurai, Tamil Nadu", community: "PyMadurai" },
  { city: "Noida, Uttar Pradesh", community: "PyNoida" },
  { city: "Gurugram, Haryana", community: "PyGurugram" },
  { city: "Kanpur, Uttar Pradesh", community: "PyKanpur" },
  { city: "New York, USA", community: "The New York Python Meetup Group" },
  { city: "London, UK", community: "London Python Meetup" },
  { city: "Chicago, USA", community: "Chicago Python User Group (ChiPy)" },
  { city: "San Francisco, USA", community: "San Francisco Python Meetup" },
  { city: "Boston, USA", community: "Boston Python Meetup" },
  { city: "Seattle, USA", community: "Seattle Python Meetup" },
  { city: "Toronto, Canada", community: "Toronto Python User Group" },
  { city: "Vancouver, Canada", community: "Vancouver Python Meetup" },
  { city: "Melbourne, Australia", community: "Melbourne Python Charmers" },
  { city: "Sydney, Australia", community: "Sydney Python User Group" },
  { city: "London, UK", community: "PyData London" },
  { city: "Chicago, USA", community: "PyData Chicago" },
  { city: "Berlin, Germany", community: "PyData Berlin" },
  { city: "Amsterdam, Netherlands", community: "PyData Amsterdam" },
  { city: "Paris, France", community: "PyData Paris" },
  { city: "Barcelona, Spain", community: "PyData Barcelona" },
  { city: "Madrid, Spain", community: "PyData Madrid" },
  { city: "Zurich, Switzerland", community: "PyData Zurich" },
  { city: "Tokyo, Japan", community: "PyData Tokyo" },
  { city: "Singapore, Singapore", community: "PyData Singapore" },
  { city: "San Francisco, USA", community: "SF Data Science" },
  { city: "Global", community: "AI & ML Python Developers" },
  { city: "Global", community: "Machine Learning with Python Meetup" },
  { city: "Global", community: "Practical Data Science Meetup" },
  { city: "Global", community: "Deep Learning with Python" },
  { city: "Global", community: "Python for Data Science" },
  { city: "Global", community: "Python for AI Engineers" },
  { city: "Global", community: "Python for Quant Finance" },
  { city: "Global", community: "Python AI Research Group" },
  { city: "Global", community: "Python NLP Meetup" },
  { city: "Buenos Aires, Argentina", community: "Buenos Aires Python Meetup" },
  { city: "Argentina", community: "Python Argentina" },
  { city: "Brazil", community: "Python Brazil" },
  { city: "Mexico", community: "Python Mexico" },
  { city: "Chile", community: "Python Chile" },
  { city: "Colombia", community: "Python Colombia" },
  { city: "Peru", community: "Python Peru" },
  { city: "Uruguay", community: "Python Uruguay" },
  { city: "Costa Rica", community: "Python Costa Rica" },
  { city: "Northeast Argentina", community: "Python NEA" },
  { city: "Berlin, Germany", community: "Berlin Python Meetup" },
  { city: "Amsterdam, Netherlands", community: "Amsterdam Python Meetup" },
  { city: "Paris, France", community: "Paris Python Meetup" },
  { city: "Madrid, Spain", community: "Madrid Python Meetup" },
  { city: "Lisbon, Portugal", community: "Lisbon Python Meetup" },
  { city: "Barcelona, Spain", community: "Barcelona Python Meetup" },
  { city: "Prague, Czechia", community: "Prague Python Meetup" },
  { city: "Warsaw, Poland", community: "Warsaw Python Meetup" },
  { city: "Vienna, Austria", community: "Vienna Python Meetup" },
  { city: "Stockholm, Sweden", community: "Stockholm Python Meetup" },
  { city: "Tokyo, Japan", community: "Tokyo Python Meetup" },
  { city: "Seoul, South Korea", community: "Seoul Python Meetup" },
  { city: "Taipei, Taiwan", community: "Taipei Python Meetup" },
  { city: "Hong Kong, China", community: "Hong Kong Python Meetup" },
  { city: "Singapore, Singapore", community: "Singapore Python Meetup" },
  { city: "Bangkok, Thailand", community: "Bangkok Python Meetup" },
  { city: "Jakarta, Indonesia", community: "Jakarta Python Meetup" },
  { city: "Kuala Lumpur, Malaysia", community: "Kuala Lumpur Python Meetup" },
  { city: "Manila, Philippines", community: "Manila Python Meetup" },
  { city: "Dhaka, Bangladesh", community: "Dhaka Python Meetup" },
  { city: "Nairobi, Kenya", community: "Nairobi Python Meetup" },
  { city: "Lagos, Nigeria", community: "Lagos Python Meetup" },
  { city: "Accra, Ghana", community: "Accra Python Meetup" },
  { city: "Cape Town, South Africa", community: "Cape Town Python Meetup" },
  { city: "Johannesburg, South Africa", community: "Johannesburg Python Meetup" },
  { city: "Cairo, Egypt", community: "Cairo Python Meetup" },
  { city: "Tunis, Tunisia", community: "Tunis Python Meetup" },
  { city: "Casablanca, Morocco", community: "Casablanca Python Meetup" },
  { city: "Addis Ababa, Ethiopia", community: "Addis Ababa Python Meetup" },
  { city: "Kigali, Rwanda", community: "Kigali Python Meetup" },
  { city: "Global", community: "Python Hackathons" },
  { city: "Global", community: "Python Developers Network" },
  { city: "Global", community: "Python Coding Dojo" },
  { city: "Global", community: "Python Beginners Meetup" },
  { city: "Global", community: "Python Study Group" },
  { city: "Global", community: "Python Web Developers" },
  { city: "Global", community: "Python API Developers" },
  { city: "Global", community: "Python Automation Group" },
  { city: "Global", community: "Python DevOps Meetup" },
  { city: "Global", community: "Python Backend Developers" },
  { city: "Global", community: "Django Developers Meetup" },
  { city: "Global", community: "Flask Developers Meetup" },
  { city: "Global", community: "FastAPI Developers Meetup" },
  { city: "Global", community: "Python Testing Meetup" },
  { city: "Global", community: "Python Security Meetup" },
  { city: "Global", community: "Python Robotics Meetup" },
  { city: "Global", community: "Python Game Developers Meetup" },
  { city: "Global", community: "Python IoT Meetup" },
  { city: "Global", community: "Python Cloud Developers Meetup" },
  { city: "Global", community: "Python Blockchain Developers" },
  { city: "Sao Paulo, Brazil", community: "Nubank Data Science & ML Meetup" },
  { city: "Global", community: "Designers + Geeks" },
  { city: "New York, USA", community: "New York Code & Coffee" },
  { city: "Global", community: "Le Wagon Tech Meetup" },
  { city: "Global", community: "Data Engineering with Python" },
  { city: "Global", community: "Lazy Learners Python Group" },
  { city: "Leiden, Netherlands", community: "Python Leiden User Group" },
  { city: "Global", community: "Polars Python Meetup" },
  { city: "Amsterdam, Netherlands", community: "Amsterdam Data Academy Meetup" },
  { city: "London, UK", community: "Data Science Festival London" },
  { city: "London, UK", community: "ODSC AI London" },
  { city: "London, UK", community: "London Data Science Workshop" },
  { city: "London, UK", community: "Serverless London" },
  { city: "London, UK", community: "Distillery Tech Nights" },
  { city: "Buenos Aires, Argentina", community: "Datanautas Python Meetup" },
  { city: "Global", community: "Programming for Everybody (Python)" },
  { city: "Global", community: "Python Hackers Community" },
  { city: "Online", community: "PyMC Online Meetup" },
  { city: "Global", community: "Python Developers Circle" },
  { city: "New York, USA", community: "NYC PyLadies" },
  { city: "Madrid, Spain", community: "PyLadies Madrid" },
  { city: "Vancouver, Canada", community: "PyLadies Vancouver" },
  { city: "Los Angeles, USA", community: "PyLadies Los Angeles" },
  { city: "Washington DC, USA", community: "PyLadies Washington DC" },
  { city: "Chicago, USA", community: "PyLadies Chicago" },
  { city: "Berlin, Germany", community: "PyLadies Berlin" },
  { city: "Paris, France", community: "PyLadies Paris" },
  { city: "London, UK", community: "PyLadies London" },
  { city: "Amsterdam, Netherlands", community: "PyLadies Amsterdam" },
  { city: "Bengaluru, India", community: "PyLadies Bangalore" },
  { city: "Mumbai, India", community: "PyLadies Mumbai" },
  { city: "Dublin, Ireland", community: "PyLadies Dublin" },
  { city: "Stockholm, Sweden", community: "PyLadies Stockholm" },
  { city: "Toronto, Canada", community: "PyLadies Toronto" },
  { city: "Melbourne, Australia", community: "PyLadies Melbourne" },
  { city: "Sydney, Australia", community: "PyLadies Sydney" },
  { city: "Singapore, Singapore", community: "PyLadies Singapore" },
  { city: "Taipei, Taiwan", community: "PyLadies Taipei" },
  { city: "India", community: "PyLadies India" },
];

const COMMUNITY_OPTIONS_SORTED = [...COMMUNITY_OPTIONS].sort((a, b) => {
  const cityCompare = a.city.localeCompare(b.city, undefined, {
    sensitivity: "base",
  });
  if (cityCompare !== 0) {
    return cityCompare;
  }
  return a.community.localeCompare(b.community, undefined, {
    sensitivity: "base",
  });
});

const LOCATION_ALIASES = [
  { keywords: ["belagavi", "belgaum", "belpy"], search: "belagavi" },
  { keywords: ["bengaluru", "bangalore", "blr"], search: "bengaluru" },
  { keywords: ["mumbai", "bombay"], search: "mumbai" },
  { keywords: ["delhi", "ncr", "gurugram", "gurgaon", "noida", "faridabad", "ghaziabad"], search: "delhi" },
  { keywords: ["hyderabad", "hyd"], search: "hyderabad" },
  { keywords: ["kolkata", "calcutta"], search: "kolkata" },
  { keywords: ["chennai"], search: "chennai" },
  { keywords: ["pune"], search: "pune" },
  { keywords: ["london"], search: "london" },
  { keywords: ["new york", "nyc"], search: "new york" },
  { keywords: ["san francisco", "sf"], search: "san francisco" },
  { keywords: ["boston"], search: "boston" },
  { keywords: ["seattle"], search: "seattle" },
  { keywords: ["toronto"], search: "toronto" },
  { keywords: ["vancouver"], search: "vancouver" },
  { keywords: ["melbourne"], search: "melbourne" },
  { keywords: ["sydney"], search: "sydney" },
  { keywords: ["singapore"], search: "singapore" },
  { keywords: ["taipei"], search: "taipei" },
  { keywords: ["berlin"], search: "berlin" },
  { keywords: ["paris"], search: "paris" },
  { keywords: ["amsterdam"], search: "amsterdam" },
  { keywords: ["madrid"], search: "madrid" },
  { keywords: ["barcelona"], search: "barcelona" },
  { keywords: ["tokyo"], search: "tokyo" },
  { keywords: ["chicago"], search: "chicago" },
  { keywords: ["washington", "dc"], search: "washington" },
];

const normalizeValue = (value) => value.toLowerCase();

const extractCityFromLocation = (location) => {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    return location;
  }
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const part = parts[i];
    if (/[a-zA-Z]/.test(part) && part.length >= 3) {
      return part;
    }
  }
  return parts[parts.length - 1];
};

const getSearchHintFromLocation = (location) => {
  const normalized = normalizeValue(location);
  const alias = LOCATION_ALIASES.find((entry) =>
    entry.keywords.some((keyword) => normalized.includes(keyword))
  );
  return alias ? alias.search : "";
};

const getSearchTokens = (value) => {
  const normalized = normalizeValue(value);
  return normalized
    .split(/[,/]/)
    .flatMap((part) => part.split(/\s+/))
    .map((token) => token.trim())
    .filter((token) => token.length >= 3);
};

const matchesSearch = (item, search) => {
  const trimmed = search.trim();
  if (!trimmed) {
    return true;
  }
  const needle = normalizeValue(trimmed);
  const haystack = `${item.city} ${item.community}`.toLowerCase();
  if (haystack.includes(needle)) {
    return true;
  }
  const tokens = getSearchTokens(trimmed);
  return tokens.some((token) => haystack.includes(token));
};

const formatCommunityValue = (item) => `${item.city} -> ${item.community}`;

export default function RequestSpeakerPage() {
  const [role, setRole] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const searchParams = useSearchParams();
  const selectedSpeakerFromQuery = searchParams.get("speaker");
  const [speakers, setSpeakers] = useState([]);
  const [speakerSearch, setSpeakerSearch] = useState("");
  const [speakerTopic, setSpeakerTopic] = useState("");
  const [speakerCountry, setSpeakerCountry] = useState("");
  const [speakerDisplayCount, setSpeakerDisplayCount] = useState(8);
  const [organizer, setOrganizer] = useState({
    name: "",
    email: "",
  });
  const [form, setForm] = useState({
    current_location: "",
    python_community: "",
    speaker_id: "",
    lecture: "",
    lecture_language: "",
    talk_format: "in_person",
    event_title: "",
    description: "",
    audience_size: "",
    host_type: "",
    host_name: "",
    start_date: "",
    end_date: "",
    street_address: "",
    city: "",
    state: "",
    country: "",
    postal_code: "",
    contact_name: "",
    contact_email: "",
  });
  const [loading, setLoading] = useState(true);
  const [showEventForm, setShowEventForm] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [formStatus, setFormStatus] = useState(null);
  const [communityTouched, setCommunityTouched] = useState(false);
  const [communitySearch, setCommunitySearch] = useState("");
  const filteredCommunities = COMMUNITY_OPTIONS_SORTED.filter((item) =>
    matchesSearch(item, communitySearch)
  );

  const communityValue = COMMUNITY_OPTIONS_SORTED.some(
    (item) => formatCommunityValue(item) === form.python_community
  )
    ? form.python_community
    : "";

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    const token = localStorage.getItem("access_token") || localStorage.getItem("access");
    if (!localStorage.getItem("access_token") && localStorage.getItem("access")) {
      localStorage.setItem("access_token", localStorage.getItem("access"));
      localStorage.removeItem("access");
    }
    setRole(token ? storedRole : null);
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    api
      .get("/speakers/list/")
      .then((res) => {
        setSpeakers(res.data);
      })
      .catch((err) => {
        console.error("Error loading speakers:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedSpeakerFromQuery) {
      setForm((prev) => ({
        ...prev,
        speaker_id: selectedSpeakerFromQuery,
      }));
    }
  }, [selectedSpeakerFromQuery]);

  useEffect(() => {
    setSpeakerDisplayCount(8);
  }, [speakerSearch, speakerTopic, speakerCountry]);

  const handleChange = (e) => {
    if (e.target.name === "current_location" && locationError) {
      setLocationError("");
    }
    if (e.target.name === "current_location") {
      const nextValue = e.target.value || "";
      if (!nextValue.trim()) {
        setCommunitySearch("");
        setCommunityTouched(false);
        setForm((prev) => ({
          ...prev,
          python_community: "",
          current_location: nextValue,
        }));
        return;
      }
    }
    if (e.target.name === "python_community") {
      setCommunityTouched(Boolean(e.target.value));
    }
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleOrganizerChange = (e) => {
    setOrganizer({ ...organizer, [e.target.name]: e.target.value });
  };

  const handleUseCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported in this browser.");
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          if (!response.ok) {
            throw new Error("Failed to fetch location details.");
          }

          const data = await response.json();
          const label =
            data.display_name ||
            `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

          setForm((prev) => ({
            ...prev,
            current_location: label,
          }));
        } catch (err) {
          console.error(err);
          setLocationError("Unable to resolve your location. Please enter it manually.");
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        console.error(error);
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Location permission denied. Please enter it manually.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError("Location unavailable. Please try again.");
        } else if (error.code === error.TIMEOUT) {
          setLocationError("Location request timed out. Please try again.");
        } else {
          setLocationError("Unable to detect location. Please enter it manually.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    if (communityTouched) {
      return;
    }
    const location = form.current_location.trim();
    if (!location) {
      setCommunitySearch("");
      setForm((prev) => ({
        ...prev,
        python_community: "",
      }));
      return;
    }
    const hint = getSearchHintFromLocation(location);
    const fallback = extractCityFromLocation(location);
    const searchValue = hint || fallback;
    setCommunitySearch(searchValue);
  }, [communityTouched, form.current_location]);

  const selectedSpeaker = speakers.find(
    (speaker) => String(speaker.id) === String(form.speaker_id)
  );

  const speakerTopics = useMemo(() => {
    const topics = speakers
      .map((speaker) => String(speaker.python_expertise || "").trim())
      .filter(Boolean);
    return Array.from(new Set(topics)).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );
  }, [speakers]);

  const speakerCountries = useMemo(() => {
    const countries = speakers
      .map((speaker) => String(speaker.country || "").trim())
      .filter(Boolean);
    return Array.from(new Set(countries)).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );
  }, [speakers]);

  const filteredSpeakers = useMemo(() => {
    const search = speakerSearch.trim().toLowerCase();
    return speakers.filter((speaker) => {
      const matchesSearch = !search
        ? true
        : `${speaker.name || ""} ${speaker.python_expertise || ""} ${speaker.city || ""} ${speaker.country || ""}`
            .toLowerCase()
            .includes(search);
      const matchesTopic = speakerTopic
        ? String(speaker.python_expertise || "").toLowerCase().includes(
            speakerTopic.toLowerCase()
          )
        : true;
      const matchesCountry = speakerCountry
        ? String(speaker.country || "") === speakerCountry
        : true;
      return matchesSearch && matchesTopic && matchesCountry;
    });
  }, [speakers, speakerSearch, speakerTopic, speakerCountry]);

  const visibleSpeakers = filteredSpeakers.slice(0, speakerDisplayCount);

  const canAddEvent =
    organizer.name.trim() &&
    organizer.email.trim() &&
    form.speaker_id;

  const handleSpeakerSearchChange = (value) => setSpeakerSearch(value);
  const handleSpeakerTopicChange = (value) => setSpeakerTopic(value);
  const handleSpeakerCountryChange = (value) => setSpeakerCountry(value);
  const handleSelectSpeaker = (speakerId) => {
    setForm((prev) => ({ ...prev, speaker_id: speakerId }));
  };
  const handleClearSpeaker = () => {
    setForm((prev) => ({ ...prev, speaker_id: "" }));
  };
  const handleShowMoreSpeakers = () => {
    setSpeakerDisplayCount((prev) => prev + 8);
  };
  const handleAddEvent = () => setShowEventForm(true);

  const calculateDurationDays = (startDate, endDate) => {
    if (!startDate || !endDate) {
      return 1;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return 1;
    }

    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays + 1);
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    setFormStatus(null);

    try {
      if (!form.speaker_id) {
        setFormStatus({
          type: "error",
          message: "Please select a speaker before submitting the request.",
        });
        return;
      }
      if (!form.current_location.trim() || !form.python_community.trim()) {
        setFormStatus({
          type: "error",
          message: "Please provide your current location and nearest Python community.",
        });
        return;
      }

      const durationDays = calculateDurationDays(
        form.start_date,
        form.end_date
      );

      await api.post("/requests/create/", {
        current_location: form.current_location,
        python_community: form.python_community,
        speaker_id: form.speaker_id,
        event_title: form.event_title,
        duration_days: durationDays,
        organizer_name: organizer.name,
        organizer_email: organizer.email,
        lecture: form.lecture,
        lecture_language: form.lecture_language,
        talk_format: form.talk_format,
        description: form.description,
        audience_size: form.audience_size ? Number(form.audience_size) : null,
        host_type: form.host_type,
        host_name: form.host_name,
        start_date: form.start_date,
        end_date: form.end_date,
        street_address: form.street_address,
        city: form.city,
        state: form.state,
        country: form.country,
        postal_code: form.postal_code,
        contact_name: form.contact_name,
        contact_email: form.contact_email,
      });

      setFormStatus({
        type: "success",
        message: "Speaker request submitted successfully.",
      });

      setOrganizer({
        name: "",
        email: "",
      });
      setForm({
        current_location: "",
        python_community: "",
        speaker_id: "",
        lecture: "",
        lecture_language: "",
        talk_format: "in_person",
        event_title: "",
        description: "",
        audience_size: "",
        host_type: "",
        host_name: "",
        start_date: "",
        end_date: "",
        street_address: "",
        city: "",
        state: "",
        country: "",
        postal_code: "",
        contact_name: "",
        contact_email: "",
      });
      setShowEventForm(false);
    } catch (err) {
      console.error(err);
      setFormStatus({
        type: "error",
        message:
          err.response?.data?.error ||
          "Unable to submit request. Please login and try again.",
      });
    }
  };

  return (
    <section className="section-shell py-8 md:py-12">
      <RequestSpeakerAccessNotice authChecked={authChecked} role={role} />
      <RequestSpeakerHeaderSection />
      <RequestSpeakerGuidelinesCard />

      <div className={`surface-card max-w-4xl p-7 md:p-10 ${authChecked && role !== "organizer" ? "opacity-60 pointer-events-none" : ""}`}>
        <FormStatus status={formStatus} />
        <OrganizerSpeakerSection
          loading={loading}
          form={form}
          organizer={organizer}
          speakerSearch={speakerSearch}
          speakerTopic={speakerTopic}
          speakerCountry={speakerCountry}
          speakerTopics={speakerTopics}
          speakerCountries={speakerCountries}
          visibleSpeakers={visibleSpeakers}
          filteredSpeakers={filteredSpeakers}
          speakerDisplayCount={speakerDisplayCount}
          selectedSpeaker={selectedSpeaker}
          canAddEvent={canAddEvent}
          locationError={locationError}
          locating={locating}
          communitySearch={communitySearch}
          communityValue={communityValue}
          filteredCommunities={filteredCommunities}
          handleChange={handleChange}
          handleOrganizerChange={handleOrganizerChange}
          handleUseCurrentLocation={handleUseCurrentLocation}
          setCommunitySearch={setCommunitySearch}
          onSpeakerSearchChange={handleSpeakerSearchChange}
          onSpeakerTopicChange={handleSpeakerTopicChange}
          onSpeakerCountryChange={handleSpeakerCountryChange}
          onSelectSpeaker={handleSelectSpeaker}
          onClearSpeaker={handleClearSpeaker}
          onShowMoreSpeakers={handleShowMoreSpeakers}
          onAddEvent={handleAddEvent}
          formatCommunityValue={formatCommunityValue}
        />
        {!loading && showEventForm && (
          <RequestSpeakerEventDetailsForm
            form={form}
            handleChange={handleChange}
            submitRequest={submitRequest}
            worldCountries={WORLD_COUNTRIES}
            onBack={() => setShowEventForm(false)}
          />
        )}
      </div>
    </section>
  );
}
