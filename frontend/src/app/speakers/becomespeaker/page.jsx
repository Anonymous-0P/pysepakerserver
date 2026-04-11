"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/services/api";
import BecomeSpeakerAccessNotice from "@/components/become-speaker/AccessNotice";
import BecomeSpeakerHeroSection from "@/components/become-speaker/HeroSection";
import BecomeSpeakerInfoPanels from "@/components/become-speaker/InfoPanels";
import BecomeSpeakerNameSection from "@/components/become-speaker/NameSection";
import BecomeSpeakerPersonalSection from "@/components/become-speaker/PersonalSection";
import BecomeSpeakerProfessionalSection from "@/components/become-speaker/ProfessionalSection";
import BecomeSpeakerRecentWorkSection from "@/components/become-speaker/RecentWorkSection";
import BecomeSpeakerProfileSection from "@/components/become-speaker/ProfileSection";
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

const TITLE_OPTIONS = ["Mr.", "Ms.", "Mrs.", "Dr.", "Prof."];

function isValidUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isPrivateHostname(hostname) {
  const lower = hostname.toLowerCase();
  if (lower === "localhost" || lower.endsWith(".local")) return true;

  const ipMatch = lower.match(/^(\d{1,3}\.){3}\d{1,3}$/);
  if (!ipMatch) return false;

  const parts = lower.split(".").map((part) => Number(part));
  if (parts.some((part) => Number.isNaN(part) || part < 0 || part > 255)) {
    return true;
  }

  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 169 && b === 254) return true;
  return false;
}

function isValidPublicUrl(value) {
  if (!isValidUrl(value)) return false;
  const url = new URL(value);
  if (isPrivateHostname(url.hostname)) return false;
  if (!url.hostname.includes(".") && url.hostname !== "localhost") return false;
  return true;
}

export default function BecomeSpeakerPage() {
  const searchParams = useSearchParams();
  const [role, setRole] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [form, setForm] = useState({
    title: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    mobile_phone: "",
    employer: "",
    city: "",
    state: "",
    country: "",
    postal_code: "",
    bio: "",
    experience_years: "",
    linkedin_url: "",
    github_url: "",
    lecture_video_url: "",
    talk_slides_url: "",
    additional_video_url: "",
    lectures: [{ title: "", duration: "", outline: "", abstract: "" }],
    is_community_member: "no",
    community_name: "",
    python_communities: "",
    python_package_contributions: "",
    is_psf_member: "no",
    is_psf_board_member: "no",
    is_psf_fellow: "no",
    is_psf_community_award_winner: "no",
    psf_contribution_type: "",
    mentorship_experience: "",
    mentorship_details: "",
  });
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [urlErrors, setUrlErrors] = useState({
    lecture_video_url: "",
    talk_slides_url: "",
    additional_video_url: "",
  });
  const [formStatus, setFormStatus] = useState(null);
  const urlErrorText = "Enter a valid URL.";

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
    if (formStatus) return;
    if (searchParams?.get("status") === "pending") {
      setFormStatus({
        type: "info",
        message:
          "Your speaker profile is pending approval. You'll get access to the speaker dashboard once approved.",
      });
    }
  }, [searchParams, formStatus]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      if (name === "mentorship_experience") {
        return {
          ...prev,
          mentorship_experience: value,
          mentorship_details: value === "yes" ? prev.mentorship_details : "",
        };
      }
      return { ...prev, [name]: value };
    });
    if (
      name === "lecture_video_url" ||
      name === "talk_slides_url" ||
      name === "additional_video_url"
    ) {
      setUrlErrors((prev) => ({
        ...prev,
        [name]: value && !isValidPublicUrl(value) ? urlErrorText : "",
      }));
    }
  };

  const handleLectureChange = (index, field, value) => {
    setForm((prev) => {
      const nextLectures = prev.lectures.map((lecture, i) =>
        i === index ? { ...lecture, [field]: value } : lecture
      );
      return { ...prev, lectures: nextLectures };
    });
  };

  const addLecture = () => {
    setForm((prev) => ({
      ...prev,
      lectures: [
        ...prev.lectures,
        { title: "", duration: "", outline: "", abstract: "" },
      ],
    }));
  };

  const removeLecture = (index) => {
    setForm((prev) => {
      if (prev.lectures.length <= 1) {
        return prev;
      }
      return {
        ...prev,
        lectures: prev.lectures.filter((_, i) => i !== index),
      };
    });
  };

  const handleYesNoCheckboxChange = (e) => {
    const { name, checked } = e.target;
    const value = checked ? "yes" : "no";
    setForm((prev) => {
      if (name === "is_community_member") {
        return {
          ...prev,
          is_community_member: value,
          community_name: checked ? prev.community_name : "",
        };
      }
      if (name === "is_psf_board_member") {
        return {
          ...prev,
          is_psf_board_member: value,
          psf_contribution_type: checked ? prev.psf_contribution_type : "",
        };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setProfileImageFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus(null);

    if (authChecked && role !== "speaker") {
      setFormStatus({
        type: "error",
        message: "Only users registered as speakers can submit this form.",
      });
      return;
    }

    const nextErrors = {
      lecture_video_url: !isValidPublicUrl(form.lecture_video_url)
        ? urlErrorText
        : "",
      talk_slides_url: !isValidPublicUrl(form.talk_slides_url)
        ? urlErrorText
        : "",
      additional_video_url: !isValidPublicUrl(form.additional_video_url)
        ? urlErrorText
        : "",
    };
    setUrlErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      setFormStatus({
        type: "error",
        message: "Please provide valid public URLs for all three talk links.",
      });
      return;
    }

    try {
      const {
        title,
        first_name,
        middle_name,
        last_name,
        employer,
        lectures,
        lecture_video_url,
        talk_slides_url,
        additional_video_url,
        is_community_member,
        community_name,
        is_psf_board_member,
        psf_contribution_type,
        mentorship_experience,
        mentorship_details,
        ...payload
      } = form;

      const fullName = [title, first_name, middle_name, last_name]
        .map((value) => value.trim())
        .filter(Boolean)
        .join(" ");

      const expertise = "Python";

      const normalizedCommunityName =
        is_community_member === "yes" ? community_name : "";
      const normalizedPsfContribution =
        is_psf_board_member === "yes" ? psf_contribution_type : "";
      const normalizedMentorshipDetails =
        mentorship_experience === "yes" ? mentorship_details : "";

      const trimmedLectures = lectures.map((lecture) => ({
        title: lecture.title.trim(),
        duration: lecture.duration.trim(),
        outline: lecture.outline.trim(),
        abstract: lecture.abstract.trim(),
      }));
      const hasInvalidLecture = trimmedLectures.some(
        (lecture) =>
          !lecture.title ||
          !lecture.duration ||
          !lecture.outline ||
          !lecture.abstract
      );
      if (hasInvalidLecture) {
        setFormStatus({
          type: "error",
          message: "Please complete all fields for each lecture.",
        });
        return;
      }

      const formData = new FormData();

      Object.entries({
        ...payload,
        is_community_member,
        community_name: normalizedCommunityName,
        is_psf_board_member,
        psf_contribution_type: normalizedPsfContribution,
        mentorship_experience,
        mentorship_details: normalizedMentorshipDetails,
      }).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value);
        }
      });


      formData.set("first_name", first_name);
      formData.set("name", fullName);
      formData.set("middle_name", middle_name);
      formData.set("last_name", last_name);
      formData.set("title", title);
      formData.set("affiliation", employer);
      formData.set("python_expertise", expertise);
      formData.set("video_1", lecture_video_url || "");
      formData.set("video_2", talk_slides_url || "");
      formData.set("video_3", additional_video_url || "");
      formData.set(
        "available_lectures",
        JSON.stringify(
          trimmedLectures.map((lecture) => ({
            ...lecture,
            description: `${lecture.abstract} (Duration: ${lecture.duration}). ${lecture.outline}`,
          }))
        )
      );
      formData.set("experience_years", String(payload.experience_years || ""));

      if (profileImageFile) {
        formData.set("profile_image", profileImageFile);
      }

      await api.post("/speakers/become/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setFormStatus({
        type: "success",
        message: "Speaker profile submitted for approval.",
      });
    } catch (err) {
  console.log("FULL ERROR:", err);
  console.log("RESPONSE DATA:", err.response?.data);

  setFormStatus({
    type: "error",
    message:
      JSON.stringify(err.response?.data) ||
      err.response?.data?.error ||
      "Unable to submit profile",
  });
}
  };

  return (
    <section className="section-shell py-8 md:py-12">
      <BecomeSpeakerAccessNotice authChecked={authChecked} role={role} />
      <BecomeSpeakerHeroSection />
      <BecomeSpeakerInfoPanels />

      <form
        onSubmit={handleSubmit}
        className={`surface-card max-w-4xl space-y-8 p-7 md:p-10 ${authChecked && role !== "speaker" ? "opacity-60 pointer-events-none" : ""}`}
      >
        <FormStatus status={formStatus} />
        <BecomeSpeakerNameSection
          form={form}
          handleChange={handleChange}
          titleOptions={TITLE_OPTIONS}
        />

        <BecomeSpeakerPersonalSection
          form={form}
          handleChange={handleChange}
          worldCountries={WORLD_COUNTRIES}
        />

        <BecomeSpeakerProfessionalSection
          form={form}
          handleChange={handleChange}
          handleYesNoCheckboxChange={handleYesNoCheckboxChange}
        />

        <BecomeSpeakerRecentWorkSection
          urlErrors={urlErrors}
          handleChange={handleChange}
        />

        <BecomeSpeakerProfileSection
          form={form}
          handleChange={handleChange}
          handleFileChange={handleFileChange}
          handleLectureChange={handleLectureChange}
          addLecture={addLecture}
          removeLecture={removeLecture}
        />

        <button type="submit" className="btn-primary">
          Submit Profile
        </button>
      </form>
    </section>
  );
}
