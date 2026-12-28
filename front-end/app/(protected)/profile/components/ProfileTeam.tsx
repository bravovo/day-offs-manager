"use client";

import { leaveTeam } from "@/app/(protected)/teams/teamActions";
import type { Team } from "@/types/types";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useTransition } from "react";
import { Loader } from "@/app/components/Loader/Loader";

export default function ProfileTeam({
  team,
  userId,
}: {
  team: Team;
  userId: string;
}) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(leaveTeam, {});
  const [isRefreshing, startRefresh] = useTransition();
  const currentMember = team.members.find((member) => {
    const memberId =
      typeof member.memberId === "string"
        ? member.memberId
        : member.memberId._id;
    return memberId === userId;
  });
  const canLeave = Boolean(currentMember && currentMember.role !== "super");

  useEffect(() => {
    if (state.success) {
      startRefresh(() => router.refresh());
    }
  }, [router, startRefresh, state]);

  return (
    <li className="relative flex items-center justify-between gap-2 rounded-md bg-teal-800 p-3 transition-colors duration-150 hover:bg-teal-600">
      {(isPending || isRefreshing) && <Loader />}
      <Link
        href={`/teams/${team._id}`}
        prefetch={false}
        className="w-full min-w-0 text-white"
      >
        <p className="font-semibold">{team.title}</p>
        <p className="text-sm text-teal-100">
          Учасників: {team.members.length}
        </p>
      </Link>
      {canLeave && (
        <form
          action={formAction}
          onSubmit={(event) => {
            if (!window.confirm(`Покинути команду «${team.title}»?`)) {
              event.preventDefault();
            }
          }}
          className="flex shrink-0 flex-col items-end gap-1"
        >
          <input type="hidden" name="id" value={team._id} />
          <button
            type="submit"
            aria-label={`Покинути команду ${team.title}`}
            disabled={isPending}
            className="cursor-pointer rounded-md bg-red-900 px-2 py-2 font-bold text-white transition-all duration-200 hover:bg-red-800 disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut />
          </button>
          {typeof state.error === "string" && (
            <p role="alert" className="text-sm font-semibold text-red-100">
              {state.error}
            </p>
          )}
        </form>
      )}
    </li>
  );
}
