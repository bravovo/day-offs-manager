"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputProps {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  hasError?: boolean;
  "aria-describedby"?: string;
}

export function PasswordInput({
  id,
  name,
  value,
  onChange,
  required = false,
  hasError = false,
  "aria-describedby": ariaDescribedBy,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const VisibilityIcon = isVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <input
        id={id}
        type={isVisible ? "text" : "password"}
        name={name}
        required={required}
        aria-invalid={hasError}
        aria-describedby={ariaDescribedBy}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`w-full rounded-md border outline-none p-2 pr-11 ${
          hasError
            ? "border-red-600 focus:border-red-700"
            : "border-zinc-400 focus:border-teal-950"
        }`}
      />
      <button
        type="button"
        aria-label={isVisible ? "Приховати пароль" : "Показати пароль"}
        aria-pressed={isVisible}
        title={isVisible ? "Приховати пароль" : "Показати пароль"}
        onClick={() => setIsVisible((visible) => !visible)}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-600 hover:text-teal-950"
      >
        <VisibilityIcon aria-hidden="true" size={18} />
      </button>
    </div>
  );
}
