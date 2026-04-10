"use client";

export function ScaleButtons({ value, onChange, options, ariaLabel }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-label={ariaLabel ? `${ariaLabel} ${option.value}` : undefined}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              isActive
                ? "border-[#1f4f72] bg-[#1f4f72] text-white"
                : "border-[#d7e4ee] text-[#34546a] hover:bg-[#f2f7fb]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function YesNoToggle({ value, onChange, yesLabel = "Yes", noLabel = "No" }) {
  return (
    <div className="inline-flex rounded-full border border-[#d7e4ee] bg-[#f8fbfe] p-1">
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
          value === true ? "bg-[#1f4f72] text-white" : "text-[#34546a] hover:bg-white"
        }`}
      >
        {yesLabel}
      </button>
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
          value === false ? "bg-[#1f4f72] text-white" : "text-[#34546a] hover:bg-white"
        }`}
      >
        {noLabel}
      </button>
    </div>
  );
}

export function ChipSelect({ value, onChange, options, allowMultiple = true }) {
  const current = Array.isArray(value) ? value : [];

  const toggle = (option) => {
    if (allowMultiple) {
      if (current.includes(option)) {
        onChange(current.filter((item) => item !== option));
      } else {
        onChange([...current, option]);
      }
      return;
    }
    onChange(current.includes(option) ? [] : [option]);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isActive = current.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              isActive
                ? "border-[#2f77a9] bg-[#e8f3fc] text-[#1f4f72]"
                : "border-[#d7e4ee] text-[#34546a] hover:bg-[#f2f7fb]"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function RangeSlider({ value, onChange, min = 0, max = 10, step = 1 }) {
  return (
    <div className="flex items-center gap-4">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#1f4f72]"
      />
      <span className="min-w-[2rem] rounded-full bg-[#f2f7fb] px-3 py-1 text-xs font-semibold text-[#1f4f72]">
        {value}
      </span>
    </div>
  );
}
