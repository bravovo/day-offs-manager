"use client";

import { Loader } from "@/app/components/Loader/Loader";
import { PasswordInput } from "@/app/components/PasswordInput/PasswordInput";
import { Toast } from "@/app/components/Toast/Toast";
import { login } from "@/app/login/actions";
import Link from "next/link";
import { useActionState, useState } from "react";

export default function Login({
  accountCreated = false,
}: {
  accountCreated?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(login, {});
  const [dismissedState, setDismissedState] = useState(state);
  const [showAccountCreated, setShowAccountCreated] = useState(accountCreated);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleFormDataChange = (type: string, value: string) => {
    if (type in formData) {
      setFormData((prev) => {
        return { ...prev, [type]: value };
      });
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans bg-teal-950">
      {isPending && <Loader />}
      {showAccountCreated && (
        <Toast
          message="Акаунт успішно створено"
          variant="success"
          notificationId="account-created"
          onClose={() => setShowAccountCreated(false)}
        />
      )}
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-center px-1">
        <form
          action={formAction}
          noValidate
          onSubmit={() => setShowAccountCreated(false)}
          className="w-full md:w-md flex flex-col gap-2 border-none rounded-2xl bg-white"
        >
          <div className="w-full px-7 pt-2">
            <h3 className="font-bold text-2xl text-teal-950">Авторизація</h3>
          </div>
          <hr className="w-full border-teal-950" />
          <div className="px-7 py-4 flex flex-col gap-2">
            <label htmlFor="email" className="flex flex-col gap-1">
              Електронна пошта
              <input
                id="email"
                type="text"
                name="email"
                required
                value={formData.email}
                onChange={(e) => {
                  e.preventDefault();

                  handleFormDataChange("email", e.target.value);
                  setDismissedState(state);
                }}
                aria-invalid={Boolean(
                  state.emailError && state !== dismissedState
                )}
                className={`border rounded-md outline-none p-2 ${
                  state.emailError && state !== dismissedState
                    ? "border-red-600 focus:border-red-700"
                    : "border-zinc-400 focus:border-teal-950"
                }`}
              />
              {state.emailError && state !== dismissedState && (
                <p className="text-sm text-red-700 break-words" role="alert">
                  {state.emailError}
                </p>
              )}
            </label>
            <label htmlFor="password" className="flex flex-col gap-1">
              Пароль
              <PasswordInput
                id="password"
                name="password"
                required
                value={formData.password}
                hasError={Boolean(
                  state.passwordError && state !== dismissedState
                )}
                aria-describedby={
                  state.passwordError && state !== dismissedState
                    ? "password-error"
                    : undefined
                }
                onChange={(value) => {
                  handleFormDataChange("password", value);
                  setDismissedState(state);
                }}
              />
              {state.passwordError && state !== dismissedState && (
                <p
                  id="password-error"
                  className="text-sm text-red-700 break-words"
                  role="alert"
                >
                  {state.passwordError}
                </p>
              )}
            </label>

            <div className="w-full flex flex-col gap-2">
              {state.error && state !== dismissedState && (
                <p className="text-sm text-red-700 break-words" role="alert">
                  {state.error}
                </p>
              )}
              <button
                type="submit"
                className="mt-2 h-10 border-none bg-teal-950 hover:bg-teal-800 text-white rounded-xl
                px-3 py-1 transition-all cursor-pointer duration-500"
              >
                Увійти
              </button>
              <Link href={"/sign-up"} className="hover:underline self-center">
                Ще не маєте акаунт?
              </Link>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
