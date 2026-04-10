"use client";

import { useState } from "react";
import Link from "next/link";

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

export default function SpeakersPageClient({
  initialSpeakers = [],
  hasError = false,
}) {
  const [selectedCountryInput, setSelectedCountryInput] = useState("");
  const [isCountryOpen, setIsCountryOpen] = useState(false);

  const normalizedCountryInput = selectedCountryInput.trim().toLowerCase();
  const selectedCountry =
    WORLD_COUNTRIES.find((country) => country.toLowerCase() === normalizedCountryInput) || "";

  const filteredCountries =
    selectedCountryInput.trim() === ""
      ? WORLD_COUNTRIES
      : WORLD_COUNTRIES.filter((country) =>
          country.toLowerCase().includes(normalizedCountryInput)
        );

  const visibleSpeakers =
    selectedCountry === ""
      ? initialSpeakers
      : initialSpeakers.filter(
          (speaker) =>
            (speaker.country || "").trim().toLowerCase() === selectedCountry.toLowerCase()
        );

  return (
    <section className="section-shell py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-[#12364f] md:text-5xl">
          Python Speakers
        </h1>
        <p className="mt-3 max-w-3xl text-[#486980]">
          Explore approved Python experts available for academic events,
          community sessions, and hands-on workshops.
        </p>
      </div>

      <div className="surface-card relative z-20 mb-6 p-5">
        <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#2f77a9]">
          Browse By Country
        </h2>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <input
              type="text"
              value={selectedCountryInput}
              onChange={(e) => {
                setSelectedCountryInput(e.target.value);
                setIsCountryOpen(true);
              }}
              onFocus={() => setIsCountryOpen(true)}
              onBlur={() => setTimeout(() => setIsCountryOpen(false), 150)}
              placeholder="Search and select a country"
              className="field pr-10"
              aria-label="Search country"
              aria-expanded={isCountryOpen}
              aria-controls="country-listbox"
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#4a6a81]">
              ▾
            </span>

            {isCountryOpen && (
              <div
                id="country-listbox"
                role="listbox"
                className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-[#d7e4ee] bg-white py-2 shadow-[0_18px_40px_rgba(15,31,44,0.15)]"
              >
                {filteredCountries.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-[#4a6a81]">No matching countries.</div>
                ) : (
                  filteredCountries.map((country) => (
                    <button
                      key={country}
                      type="button"
                      role="option"
                      aria-selected={selectedCountry === country}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setSelectedCountryInput(country);
                        setIsCountryOpen(false);
                      }}
                      className="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-[#12364f] hover:bg-[#f2f8fd]"
                    >
                      <span>{country}</span>
                      {selectedCountry === country && (
                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#2f77a9]">
                          Selected
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSelectedCountryInput("")}
            className="btn-secondary"
          >
            Clear
          </button>
        </div>
      </div>

      {hasError && (
        <div className="surface-card mb-6 p-6 text-center card-hover">
          <p className="text-[#b0303a]">
            We could not load the latest speaker list. Please try again soon.
          </p>
        </div>
      )}

      {!hasError && initialSpeakers.length === 0 && (
        <div className="surface-card p-8 text-center card-hover">
          <p className="text-[#4a6a81]">No speakers are available right now.</p>
        </div>
      )}

      {initialSpeakers.length > 0 && visibleSpeakers.length === 0 && (
        <div className="surface-card p-8 text-center card-hover">
          <p className="text-[#4a6a81]">
            No speakers found for <span className="font-semibold">{selectedCountryInput || "selected country"}</span>.
          </p>
        </div>
      )}

      {visibleSpeakers.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleSpeakers.map((speaker, index) => (
            <article
              key={speaker.id}
              className="surface-card p-6 card-hover reveal"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="mb-4 inline-flex rounded-full bg-[#eaf3fb] px-3 py-1 text-xs font-bold uppercase tracking-[0.15em] text-[#2f77a9]">
                {speaker.country}
              </div>

              <h2 className="text-xl font-bold text-[#153b55]">
                {speaker.name || "Unknown Speaker"}
              </h2>

              <p className="mt-2 text-sm text-[#45657b]">
                {speaker.python_expertise}
              </p>

              <p className="mt-4 text-sm font-semibold text-[#24465e]">
                {speaker.experience_years} years experience
              </p>

              <div className="mt-6">
                <Link href={`/speakers/${speaker.id}`} className="btn-secondary text-sm">
                  View Profile
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
