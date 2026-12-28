"use client";

import type { CurrentUser, Team } from "@/types/types";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { Toast } from "@/app/components/Toast/Toast";
import { updateProfile, type ProfileFormAction } from "../profileActions";
import ProfileTeam from "./ProfileTeam";
import { Loader } from "@/app/components/Loader/Loader";

export default function Profile({
  user,
  teams,
}: {
  user: CurrentUser;
  teams: Team[];
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(updateProfile, {});
  const [isRefreshing, startRefresh] = useTransition();
  const [dismissedState, setDismissedState] =
    useState<ProfileFormAction | null>(null);
  const [formValues, setFormValues] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    gender: user.gender ?? "",
  });
  const fieldErrors =
    typeof state.error === "object" && state.error !== null ? state.error : {};

  useEffect(() => {
    if (state.profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormValues(state.profile);
    }

    if (state.success) {
      startRefresh(() => router.refresh());
    }
  }, [router, startRefresh, state]);

  const toastMessage =
    typeof state.error === "string"
      ? state.error
      : state.error
        ? "Виправте помилки профілю"
        : "Дані профілю успішно оновлено";

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50">
      {(isPending || isRefreshing) && <Loader />}
      {(state.error || state.success) && state !== dismissedState && (
        <Toast
          message={toastMessage}
          variant={state.error ? "error" : "success"}
          notificationId={state}
          onClose={() => setDismissedState(state)}
        />
      )}
      <div className="flex w-full max-w-4xl flex-col gap-6 bg-white px-4 py-6 sm:px-7">
        <h1 className="text-2xl font-bold">Профіль користувача</h1>

        <section className="rounded-md border border-teal-950 bg-teal-950 p-4 text-white">
          <form action={formAction} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              Ім&apos;я
              <input
                type="text"
                name="firstName"
                required
                minLength={2}
                maxLength={15}
                value={formValues.firstName}
                onChange={(event) =>
                  setFormValues((values) => ({
                    ...values,
                    firstName: event.target.value,
                  }))
                }
                className="rounded-md border border-zinc-400 p-2 text-white outline-none focus:border-teal-200"
              />
              {fieldErrors.firstName && (
                <span className="text-sm text-red-300" role="alert">
                  {fieldErrors.firstName}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              Прізвище
              <input
                type="text"
                name="lastName"
                required
                minLength={2}
                maxLength={25}
                value={formValues.lastName}
                onChange={(event) =>
                  setFormValues((values) => ({
                    ...values,
                    lastName: event.target.value,
                  }))
                }
                className="rounded-md border border-zinc-400 p-2 text-white outline-none focus:border-teal-200"
              />
              {fieldErrors.lastName && (
                <span className="text-sm text-red-300" role="alert">
                  {fieldErrors.lastName}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              Електронна пошта
              <input
                type="email"
                value={user.email}
                readOnly
                className="cursor-not-allowed rounded-md border border-zinc-400 bg-teal-900 p-2 text-teal-100"
              />
              <span className="text-sm text-teal-100">
                Електронну пошту не можна змінити.
              </span>
            </label>

            <label className="flex flex-col gap-1">
              Стать
              <select
                name="gender"
                value={formValues.gender}
                onChange={(event) =>
                  setFormValues((values) => ({
                    ...values,
                    gender: event.target.value,
                  }))
                }
                className="rounded-md border border-zinc-400 bg-teal-950 p-2 text-white outline-none focus:border-teal-200"
              >
                <option value="">Не вказано</option>
                <option value="male">Чоловіча</option>
                <option value="female">Жіноча</option>
              </select>
              {fieldErrors.gender && (
                <span className="text-sm text-red-300" role="alert">
                  {fieldErrors.gender}
                </span>
              )}
            </label>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isPending}
                className="h-10 w-fit cursor-pointer rounded-xl border-none bg-white px-3 py-1 font-bold text-black transition-all duration-500 hover:bg-gray-300 disabled:cursor-wait disabled:opacity-60"
              >
                {isPending ? "Збереження змін..." : "Зберегти зміни"}
              </button>
            </div>
          </form>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Команди</h2>
          {teams.length === 0 ? (
            <p className="rounded-md bg-zinc-100 p-4 text-zinc-700">
              Ви поки не входите до жодної команди.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {teams.map((team) => (
                <ProfileTeam key={team._id} team={team} userId={user._id} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
