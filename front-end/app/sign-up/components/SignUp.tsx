"use client";

import { useActionState, useState } from "react";
import { signUp } from "@/app/sign-up/actions";
import { Loader } from "@/app/components/Loader/Loader";
import { PasswordInput } from "@/app/components/PasswordInput/PasswordInput";
import { EMAIL_REGEX } from "@/constants/constants";
import Link from "next/link";

export default function SignUp() {
  const [state, formAction, isPending] = useActionState(signUp, {
    error: undefined,
    success: undefined,
  });
  const fieldErrors: Record<string, string> = Array.isArray(state.error)
    ? Object.assign({}, ...state.error)
    : {};
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
  });
  const [editedFields, setEditedFields] = useState<string[]>([]);
  const [dismissedState, setDismissedState] = useState(state);
  const isFieldCorrected = (field: string) => {
    if (!editedFields.includes(field)) {
      return false;
    }

    switch (field) {
      case "email":
        return EMAIL_REGEX.test(formData.email.trim());
      case "firstName":
        return (
          formData.firstName.trim().length >= 2 &&
          formData.firstName.length <= 15
        );
      case "lastName":
        return (
          formData.lastName.trim().length >= 2 && formData.lastName.length <= 25
        );
      case "password":
        return formData.password.length >= 8;
      case "confirmPassword":
        return (
          formData.confirmPassword.length > 0 &&
          formData.password === formData.confirmPassword
        );
      default:
        return false;
    }
  };
  const visibleFieldErrors = Object.entries(fieldErrors).reduce<
    Record<string, string>
  >((visible, [field, message]) => {
    if (!isPending && !isFieldCorrected(field)) {
      visible[field] = message;
    }
    return visible;
  }, {});

  const handleFormDataChange = (type: string, value: string) => {
    if (type in formData) {
      setDismissedState(state);
      setEditedFields((previous) => [...new Set([...previous, type])]);
      setFormData((prev) => {
        return { ...prev, [type]: value };
      });
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans bg-teal-950">
      {isPending && <Loader />}
      {typeof state.error === "string" && state !== dismissedState && (
        <div className="w-full max-w-md px-4" role="alert">
          <p className="mb-2 rounded-md bg-white p-3 text-sm text-red-700 wrap-break-word">
            {state.error}
          </p>
        </div>
      )}
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-center px-1">
        <form
          action={formAction}
          noValidate
          onSubmit={() => {
            setDismissedState(state);
            setEditedFields([]);
          }}
          className="w-full md:w-md flex flex-col gap-2 border-none rounded-2xl bg-white"
        >
          <div className="w-full px-7 pt-2">
            <h3 className="font-bold text-2xl text-teal-950">
              Створити акаунт
            </h3>
          </div>
          <hr className="w-full border-teal-950" />
          <div className="px-7 py-4 flex flex-col gap-2">
            <label htmlFor="email" className="flex flex-col gap-1">
              Електронна пошта
              <input
                id="email"
                required
                type="text"
                name="email"
                value={formData["email"]}
                onChange={(e) => {
                  e.preventDefault();
                  handleFormDataChange("email", e.target.value);
                }}
                aria-invalid={Boolean(visibleFieldErrors.email)}
                className={`border rounded-md outline-none p-2 ${
                  visibleFieldErrors.email
                    ? "border-red-600 focus:border-red-700"
                    : "border-zinc-400 focus:border-teal-950"
                }`}
              />
              {visibleFieldErrors.email && (
                <p
                  className="text-sm text-red-700 wrap-break-word"
                  role="alert"
                >
                  {visibleFieldErrors.email}
                </p>
              )}
            </label>
            <label htmlFor="firstName" className="flex flex-col gap-1">
              Ім&apos;я
              <input
                id="firstName"
                required
                type="text"
                name="firstName"
                value={formData["firstName"]}
                onChange={(e) => {
                  e.preventDefault();
                  handleFormDataChange("firstName", e.target.value);
                }}
                aria-invalid={Boolean(visibleFieldErrors.firstName)}
                className={`border rounded-md outline-none p-2 ${
                  visibleFieldErrors.firstName
                    ? "border-red-600 focus:border-red-700"
                    : "border-zinc-400 focus:border-teal-950"
                }`}
              />
              {visibleFieldErrors.firstName && (
                <p
                  className="text-sm text-red-700 wrap-break-word"
                  role="alert"
                >
                  {visibleFieldErrors.firstName}
                </p>
              )}
            </label>
            <label htmlFor="lastName" className="flex flex-col gap-1">
              Прізвище
              <input
                id="lastName"
                required
                type="text"
                name="lastName"
                value={formData["lastName"]}
                onChange={(e) => {
                  e.preventDefault();
                  handleFormDataChange("lastName", e.target.value);
                }}
                aria-invalid={Boolean(visibleFieldErrors.lastName)}
                className={`border rounded-md outline-none p-2 ${
                  visibleFieldErrors.lastName
                    ? "border-red-600 focus:border-red-700"
                    : "border-zinc-400 focus:border-teal-950"
                }`}
              />
              {visibleFieldErrors.lastName && (
                <p
                  className="text-sm text-red-700 wrap-break-word"
                  role="alert"
                >
                  {visibleFieldErrors.lastName}
                </p>
              )}
            </label>
            <label htmlFor="password" className="flex flex-col gap-1">
              Пароль
              <PasswordInput
                id="password"
                name="password"
                required
                value={formData["password"]}
                onChange={(value) => handleFormDataChange("password", value)}
                hasError={Boolean(visibleFieldErrors.password)}
              />
              {visibleFieldErrors.password && (
                <p
                  className="text-sm text-red-700 wrap-break-word"
                  role="alert"
                >
                  {visibleFieldErrors.password}
                </p>
              )}
            </label>
            <label htmlFor="passwordConfirm" className="flex flex-col gap-1">
              Підтвердження паролю
              <PasswordInput
                id="passwordConfirm"
                name="passwordConfirm"
                required
                value={formData["confirmPassword"]}
                onChange={(value) =>
                  handleFormDataChange("confirmPassword", value)
                }
                hasError={Boolean(visibleFieldErrors.confirmPassword)}
              />
              {visibleFieldErrors.confirmPassword && (
                <p
                  className="text-sm text-red-700 wrap-break-word"
                  role="alert"
                >
                  {visibleFieldErrors.confirmPassword}
                </p>
              )}
            </label>

            <div className="w-full flex flex-col gap-2">
              <button
                type="submit"
                className="mt-2 h-10 border-none bg-teal-950 hover:bg-teal-800 text-white rounded-xl
                px-3 py-1 transition-all cursor-pointer duration-500"
              >
                Створити акаунт
              </button>
              <Link href={"/login"} className="hover:underline self-center">
                Вже маєте акаунт?
              </Link>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
