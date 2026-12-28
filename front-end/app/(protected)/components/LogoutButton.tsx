"use client";

import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";
import { Loader } from "@/app/components/Loader/Loader";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <>
      {pending && <Loader />}
      <button
        aria-label={pending ? "Вихід..." : "Вийти"}
        className="flex h-11 w-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-900
         px-2 py-2 text-md font-bold transition-colors duration-200 hover:bg-red-800
         disabled:cursor-wait disabled:opacity-70 md:h-auto md:w-30"
        disabled={pending}
        type="submit"
      >
        <LogOut aria-hidden="true" size={20} />
        <span className="hidden md:inline">{pending ? "Вихід..." : "Вийти"}</span>
      </button>
    </>
  );
}

export default SubmitButton;
