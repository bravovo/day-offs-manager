"use client";

import { Loader } from "@/app/components/Loader/Loader";
import { CreateTeam, CurrentUser, Team } from "@/types/types";
import { useActionState, useEffect, useState } from "react";
import {
  createTeam,
  deleteTeam,
  editTeam,
  leaveTeam,
} from "@/app/(protected)/teams/teamActions";
import {
  EMAIL_REGEX,
  MEMBER_EMAIL_EMPTY_ERROR,
  MEMBER_EMAIL_REGEX_ERROR,
} from "@/constants/constants";
import { useRouter } from "next/navigation";
import { LogOut, Plus, Settings, Trash, X } from "lucide-react";
import Link from "next/link";

export interface TeamsProps {
  teams: Team[];
  user: CurrentUser;
}

type TeamDialogData = Omit<CreateTeam, "maxDayOffs" | "maxSick"> & {
  maxDayOffs: number | "";
  maxSick: number | "";
};

export function Teams({ teams, user }: TeamsProps) {
  const router = useRouter();
  const isTeamSuper = (team: Team) =>
    team.members.some((member) => {
      const memberId =
        typeof member.memberId === "string"
          ? member.memberId
          : member.memberId._id;
      return memberId === user._id && member.role === "super";
    });
  const [createTeamDialogOpen, setCreateTeamDialogOpen] = useState(false);
  const [editTeamDialogOpen, setEditTeamDialogOpen] = useState(false);
  const [confirmTeamDeleteDialogOpen, setConfirmTeamDeleteDialogOpen] =
    useState(false);
  const [confirmTeamLeaveDialogOpen, setConfirmTeamLeaveDialogOpen] =
    useState(false);
  const [teamToDelete, setTeamToDelete] = useState<string | null>(null);
  const [teamToLeave, setTeamToLeave] = useState<string | null>(null);
  const [teamToEdit, setTeamToEdit] = useState(teams[0]);
  const [state, formAction, isPending] = useActionState(createTeam, {});
  const [updateState, editFormAction, isEditPending] = useActionState(
    editTeam,
    {}
  );
  const [deleteState, deleteFormAction, isDeletePending] = useActionState(
    deleteTeam,
    {}
  );
  const [leaveState, leaveFormAction, isLeavePending] = useActionState(
    leaveTeam,
    {}
  );
  const [showCreateErrors, setShowCreateErrors] = useState(false);
  const [showUpdateErrors, setShowUpdateErrors] = useState(false);
  const [dismissedCreateTitleError, setDismissedCreateTitleError] =
    useState(false);
  const [dismissedUpdateTitleError, setDismissedUpdateTitleError] =
    useState(false);
  const [dismissedCreateMemberError, setDismissedCreateMemberError] =
    useState(false);
  const [dismissedUpdateMemberError, setDismissedUpdateMemberError] =
    useState(false);
  const [showDeleteErrors, setShowDeleteErrors] = useState(false);
  const [showLeaveErrors, setShowLeaveErrors] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dialogData, setDialogData] = useState<TeamDialogData>({
    id: undefined,
    title: "",
    maxDayOffs: "",
    maxSick: "",
    system: "all-in",
    members: [],
  });
  const [memberEmail, setMemberEmail] = useState("");
  const [showMemberEmailError, setShowMemberEmailError] = useState(false);
  const fieldErrors = Array.isArray(state.error)
    ? Object.assign({}, ...state.error)
    : {};
  const updateFieldErrors = Array.isArray(updateState.error)
    ? Object.assign({}, ...updateState.error)
    : {};
  const showCreateErrorMessages = showCreateErrors && !isPending;
  const showUpdateErrorMessages = showUpdateErrors && !isEditPending;
  const createTitleError =
    showCreateErrorMessages &&
    fieldErrors.title &&
    !dismissedCreateTitleError;
  const updateTitleError =
    showUpdateErrorMessages &&
    updateFieldErrors.title &&
    !dismissedUpdateTitleError;
  const createMemberError =
    !isPending &&
    typeof state.error === "string" &&
    state.error.startsWith("Список учасників")
      ? state.error
      : null;
  const updateMemberError =
    !isEditPending &&
    typeof updateState.error === "string" &&
    updateState.error.startsWith("Список учасників")
      ? updateState.error
      : null;
  const visibleEditMembers = dialogData.members
    .map((email) => {
      const existingMember = teamToEdit?.members.find((teamMember) => {
        const memberId = teamMember.memberId;
        const memberEmail =
          typeof memberId === "string" ? memberId : memberId.email;
        return memberEmail.toLowerCase() === email.toLowerCase();
      });

      return { email, existingMember };
    })
    .filter(({ existingMember }) => {
      if (
        !existingMember ||
        (existingMember.role !== "admin" && existingMember.role !== "super")
      ) {
        return true;
      }

      const memberId = existingMember.memberId;
      const userId = typeof memberId === "string" ? memberId : memberId._id;
      return userId !== user._id;
    });

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (state.error) {
      setShowCreateErrors(true);
      setDismissedCreateTitleError(false);
    }
  }, [state.error]);

  useEffect(() => {
    if (updateState.error) {
      setShowUpdateErrors(true);
      setDismissedUpdateTitleError(false);
    }
  }, [updateState.error]);

  useEffect(() => {
    if (deleteState.error) {
      setShowDeleteErrors(true);
    }
  }, [deleteState.error]);

  useEffect(() => {
    if (!state.success) {
      return;
    }

    setIsRefreshing(true);
    setDialogData({
      id: undefined,
      title: "",
      maxDayOffs: "",
      maxSick: "",
      system: "all-in",
      members: [],
    });
    setMemberEmail("");
    setShowMemberEmailError(false);
    setShowCreateErrors(false);
    setDismissedCreateTitleError(false);
    setDismissedCreateMemberError(false);
    setCreateTeamDialogOpen(false);
    router.refresh();
  }, [router, state]);

  useEffect(() => {
    if (!updateState.success) {
      return;
    }

    setIsRefreshing(true);
    setDialogData({
      id: undefined,
      title: "",
      maxDayOffs: "",
      maxSick: "",
      system: "all-in",
      members: [],
    });
    setMemberEmail("");
    setShowMemberEmailError(false);
    setShowUpdateErrors(false);
    setDismissedUpdateTitleError(false);
    setDismissedUpdateMemberError(false);
    setEditTeamDialogOpen(false);
    router.refresh();
  }, [router, updateState]);

  useEffect(() => {
    if (!deleteState.success) {
      return;
    }

    setIsRefreshing(true);
    setShowDeleteErrors(false);
    setConfirmTeamDeleteDialogOpen(false);
    router.refresh();
  }, [router, deleteState]);

  useEffect(() => {
    if (leaveState.error) {
      setShowLeaveErrors(true);
    }
  }, [leaveState]);

  useEffect(() => {
    if (!leaveState.success) {
      return;
    }

    setIsRefreshing(true);
    setShowLeaveErrors(false);
    setConfirmTeamLeaveDialogOpen(false);
    setTeamToLeave(null);
    router.refresh();
  }, [router, leaveState]);

  useEffect(() => {
    setIsRefreshing(false);
  }, [teams]);

  useEffect(() => {
    const isDialogOpen =
      createTeamDialogOpen ||
      editTeamDialogOpen ||
      confirmTeamDeleteDialogOpen ||
      confirmTeamLeaveDialogOpen;

    document.body.classList.toggle("overflow-hidden", isDialogOpen);

    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [
    createTeamDialogOpen,
    editTeamDialogOpen,
    confirmTeamDeleteDialogOpen,
    confirmTeamLeaveDialogOpen,
  ]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const openCreateDialog = () => {
    setDialogData({
      id: undefined,
      title: "",
      maxDayOffs: 0,
      maxSick: 0,
      system: "all-in",
      members: [],
    });
    setMemberEmail("");
    setShowMemberEmailError(false);
    setShowCreateErrors(false);
    setDismissedCreateTitleError(false);
    setDismissedCreateMemberError(true);
    setCreateTeamDialogOpen(true);
  };

  const handleDialogDataChange = (type: string, value: string | number) => {
    if (type in dialogData) {
      if (type === "members" && typeof value === "string") {
        setDialogData((prev) => {
          return {
            ...prev,
            members: prev.members.some((member) => member === value)
              ? prev.members
              : [...prev.members, value],
          };
        });
      } else {
        setDialogData((prev) => {
          return { ...prev, [type]: value };
        });
      }
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50">
      {(isPending ||
        isRefreshing ||
        isEditPending ||
        isDeletePending ||
        isLeavePending) && <Loader />}
      <div className="flex w-full max-w-4xl flex-1 flex-col items-center gap-4 bg-white py-16 sm:items-start">
        <div className="w-full flex justify-between items-center">
          <h1 className="text-2xl font-bold">Ваші команди</h1>
          <button
            type="button"
            aria-label="Створити команду"
            className="bg-teal-800 hover:bg-teal-700 text-white font-bold px-2 py-2 
                      rounded-md transition-all cursor-pointer duration-200 content-end"
            onClick={openCreateDialog}
          >
            <Plus className="hover:rotate-90 duration-500" />
          </button>
        </div>

        <section className="w-full rounded-md bg-teal-950 p-3 text-white">
          {teams.length === 0 ? (
            <div className="w-full flex justify-center items-center p-5 h-48">
              <div className="mt-3 text-center">
                <span className="text-xl font-semibold">
                  У вас поки немає команд
                </span>
                <br />
                <button
                  className="text-blue-400 underline cursor-pointer"
                  onClick={openCreateDialog}
                >
                  Створіть одну
                </button>
              </div>
            </div>
          ) : (
            <ul className="space-y-2">
              {teams.map((team) => (
                <li
                  key={team._id}
                  className="rounded-md bg-teal-800 hover:bg-teal-600 transition-colors duration-150 p-3 flex items-center justify-between"
                >
                  <Link
                    href={`/teams/${team._id}`}
                    prefetch={false}
                    className="w-full"
                  >
                    <p className="font-semibold">{team.title}</p>
                    <p className="text-sm text-teal-100">
                      Учасників: {team.members.length}
                    </p>
                  </Link>
                  <div className="flex gap-1">
                    {!isTeamSuper(team) && (
                      <button
                        type="button"
                        aria-label={`Покинути команду ${team.title}`}
                        className="bg-red-900 hover:bg-red-800 text-white font-bold px-2 py-2
                          rounded-md transition-all cursor-pointer duration-200"
                        onClick={() => {
                          setShowLeaveErrors(false);
                          setTeamToLeave(team._id);
                          setConfirmTeamLeaveDialogOpen(true);
                        }}
                      >
                        <LogOut />
                      </button>
                    )}
                    {isTeamSuper(team) && (
                      <>
                        <button
                          type="button"
                          aria-label={`Видалити команду ${team.title}`}
                          className="bg-red-900 hover:bg-red-800 text-white font-bold px-2 py-2 
                          rounded-md transition-all cursor-pointer duration-200"
                          onClick={() => {
                            setShowDeleteErrors(false);
                            setConfirmTeamDeleteDialogOpen(true);
                            setTeamToDelete(team._id);
                          }}
                        >
                          <Trash />
                        </button>
                        <button
                          type="button"
                          aria-label={`Редагувати команду ${team.title}`}
                          className="bg-teal-900 hover:bg-teal-700 text-white font-bold px-2 py-2 
                          rounded-md transition-all cursor-pointer duration-200"
                          onClick={() => {
                            setTeamToEdit(team);
                            setDialogData({
                              id: team._id,
                              title: team.title,
                              maxDayOffs: team.maxOff,
                              maxSick: team.maxSick,
                              system: team.system,
                              members: team.members.map((member) =>
                                typeof member.memberId === "string"
                                  ? member.memberId
                                  : member.memberId.email
                              ),
                            });
                            setShowUpdateErrors(false);
                            setDismissedUpdateMemberError(true);
                            setEditTeamDialogOpen(true);
                          }}
                        >
                          <Settings className="hover:rotate-180 duration-500" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {createTeamDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gray-500/80 p-1.5 md:p-4"
          onClick={() => {
            setShowCreateErrors(false);
            setCreateTeamDialogOpen(false);
          }}
        >
          <form
            action={formAction}
            noValidate
            className="w-full md:w-md min-w-0 max-h-[calc(100vh-2rem)] overflow-y-auto flex flex-col gap-2 border-none rounded-2xl bg-white"
            onSubmit={() => {
              setDismissedCreateMemberError(false);
              setDismissedCreateTitleError(false);
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="w-full min-w-0 px-4 md:px-7 py-4 flex flex-col gap-2">
              <label className="flex flex-col gap-1">
                Назва
                <input
                  type="text"
                  name="title"
                  required
                  value={dialogData.title}
                  placeholder="Введіть назву команди"
                  onChange={(e) => {
                    e.preventDefault();

                    handleDialogDataChange("title", e.target.value);
                    setDismissedCreateTitleError(
                      e.target.value.trim().length > 0
                    );
                  }}
                  aria-invalid={Boolean(createTitleError)}
                  className={`w-full rounded-md border outline-none p-2 ${
                    createTitleError
                      ? "border-red-600 focus:border-red-700"
                      : "border-zinc-400 focus:border-teal-950"
                  }`}
                />
                {createTitleError && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {fieldErrors.title}
                  </p>
                )}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="min-w-0 flex flex-col gap-1">
                  Кількість вихідних
                  <input
                    type="number"
                    name="maxDayOffs"
                    min={0}
                    required
                    value={
                      dialogData.maxDayOffs !== "" && dialogData.maxDayOffs < 0
                        ? 0
                        : dialogData.maxDayOffs
                    }
                    onChange={(e) => {
                      e.preventDefault();

                      handleDialogDataChange(
                        "maxDayOffs",
                        e.target.value === "" ? "" : Number(e.target.value)
                      );
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                  />
                  {showCreateErrorMessages && fieldErrors.maxDayOffs && (
                    <p
                      className="text-sm text-red-700 wrap-break-word"
                      role="alert"
                    >
                      {fieldErrors.maxDayOffs}
                    </p>
                  )}
                </label>
                <label className="min-w-0 flex flex-col gap-1">
                  Кількість лікарняних
                  <input
                    type="number"
                    name="maxSick"
                    min={0}
                    required
                    value={
                      dialogData.maxSick !== "" && dialogData.maxSick < 0
                        ? 0
                        : dialogData.maxSick
                    }
                    onChange={(e) => {
                      e.preventDefault();

                      handleDialogDataChange(
                        "maxSick",
                        e.target.value === "" ? "" : Number(e.target.value)
                      );
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                  />
                  {showCreateErrorMessages && fieldErrors.maxSick && (
                    <p
                      className="text-sm text-red-700 wrap-break-word"
                      role="alert"
                    >
                      {fieldErrors.maxSick}
                    </p>
                  )}
                </label>
              </div>
              <label className="flex flex-col gap-1">
                Тип накопичення вихідних
                <select
                  name="system"
                  value={dialogData.system}
                  onChange={(e) =>
                    handleDialogDataChange("system", e.target.value)
                  }
                  className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                >
                  <option value="all-in">
                    Повний (усі вихідні доступні одразу)
                  </option>
                  <option value="accum">
                    Накопичувальний (вихідні додаються кожного місяця)
                  </option>
                </select>
                {showCreateErrorMessages && fieldErrors.system && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {fieldErrors.system}
                  </p>
                )}
              </label>
              <label className="flex flex-col gap-1">
                Додати учасника (необов&apos;язково)
                <div className="flex justify-between gap-3">
                  {dialogData.members.map((member) => (
                    <input
                      key={member}
                      type="hidden"
                      name="members"
                      value={member}
                    />
                  ))}
                  <input
                    id="create-member-email"
                    type="email"
                    name="member"
                    aria-describedby="create-member-email-error"
                    value={memberEmail}
                    placeholder="Введіть електронну пошту учасника"
                    onChange={(e) => {
                      e.preventDefault();

                      setMemberEmail(e.target.value);
                      setShowMemberEmailError(false);
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 
                      rounded-md outline-none p-2"
                  />
                  <button
                    type="button"
                    aria-label="Додати учасника"
                    className="bg-teal-950 hover:bg-teal-800 text-white font-bold 
                      px-2 py-1 rounded-md transition-all cursor-pointer duration-200"
                    onClick={() => {
                      if (EMAIL_REGEX.test(memberEmail.trim())) {
                        handleDialogDataChange("members", memberEmail.trim());
                        setShowMemberEmailError(false);
                        setDismissedCreateMemberError(true);
                        setMemberEmail("");
                      } else {
                        setShowMemberEmailError(true);
                      }
                    }}
                  >
                    <Plus className="hover:rotate-90 duration-500" />
                  </button>
                </div>
              </label>
              <span className="text-xs">
                Введіть електронну пошту учасника та натисніть кнопку +
              </span>
              {showMemberEmailError && (
                <p
                  id="create-member-email-error"
                  role="alert"
                  className="text-sm text-red-700 wrap-break-word"
                >
                  {memberEmail.trim().length === 0
                    ? MEMBER_EMAIL_EMPTY_ERROR
                    : MEMBER_EMAIL_REGEX_ERROR}
                </p>
              )}
              {(dialogData.members.length > 0 ||
                (createMemberError && !dismissedCreateMemberError)) && (
                <div
                  className={`min-w-0 flex flex-col gap-1 rounded-md border px-2 py-2 font-semibold ${
                    createMemberError && !dismissedCreateMemberError
                      ? "border-red-600"
                      : "border-teal-950"
                  }`}
                >
                  Учасники
                  {createMemberError && !dismissedCreateMemberError && (
                    <p
                      className="text-sm text-red-700 wrap-break-word"
                      role="alert"
                    >
                      {createMemberError}
                    </p>
                  )}
                  <ul className="flex min-w-0 flex-wrap gap-1 font-normal">
                    {dialogData.members.map((member) => (
                      <li
                        key={member}
                        className={`flex min-w-0 max-w-full items-center rounded-2xl bg-teal-950 p-0.5 text-white ${
                          createMemberError && !dismissedCreateMemberError
                            ? "ring-2 ring-red-500"
                            : ""
                        }`}
                      >
                        <span className="min-w-0 break-all">{member}</span>
                        <button
                          type="button"
                          aria-label={`Видалити учасника ${member}`}
                          className="text-white hover:text-red-400 cursor-pointer"
                          onClick={() => {
                            setDialogData((previous) => ({
                              ...previous,
                              members: previous.members.filter(
                                (currentMember) => currentMember !== member
                              ),
                            }));
                            setDismissedCreateMemberError(true);
                          }}
                        >
                          <X
                            size={20}
                            className="transition-colors duration-200"
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="submit"
                className="mt-2 h-10 border-none bg-teal-950 hover:bg-teal-800 text-white rounded-xl 
                  px-3 py-1 transition-all cursor-pointer duration-500"
                disabled={isPending}
              >
                {isPending ? "Створення команди..." : "Створити команду"}
              </button>
              {showCreateErrorMessages &&
                state.error &&
                typeof state.error === "string" &&
                !createMemberError && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {state.error}
                  </p>
                )}
            </div>
          </form>
        </div>
      )}

      {teamToEdit && editTeamDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gray-500/80 p-1.5 md:p-4"
          onClick={() => {
            setShowUpdateErrors(false);
            setEditTeamDialogOpen(false);
          }}
        >
          <form
            action={editFormAction}
            noValidate
            className="w-full md:w-md min-w-0 max-h-[calc(100vh-2rem)] overflow-y-auto flex flex-col gap-2 border-none rounded-2xl bg-white"
            onSubmit={() => {
              setDismissedUpdateMemberError(false);
              setDismissedUpdateTitleError(false);
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="w-full min-w-0 px-4 md:px-7 py-4 flex flex-col gap-2">
              <input type="hidden" name="id" value={dialogData.id ?? ""} />
              <label className="flex flex-col gap-1">
                Назва
                <input
                  type="text"
                  name="title"
                  required
                  value={dialogData.title}
                  placeholder="Введіть назву команди"
                  onChange={(e) => {
                    e.preventDefault();

                    handleDialogDataChange("title", e.target.value);
                    setDismissedUpdateTitleError(
                      e.target.value.trim().length > 0
                    );
                  }}
                  aria-invalid={Boolean(updateTitleError)}
                  className={`w-full rounded-md border outline-none p-2 ${
                    updateTitleError
                      ? "border-red-600 focus:border-red-700"
                      : "border-zinc-400 focus:border-teal-950"
                  }`}
                />
                {updateTitleError && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {updateFieldErrors.title}
                  </p>
                )}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="min-w-0 flex flex-col gap-1">
                  Кількість вихідних
                  <input
                    type="number"
                    name="maxDayOffs"
                    min={0}
                    required
                    value={
                      dialogData.maxDayOffs !== "" && dialogData.maxDayOffs < 0
                        ? 0
                        : dialogData.maxDayOffs
                    }
                    onChange={(e) => {
                      e.preventDefault();

                      handleDialogDataChange(
                        "maxDayOffs",
                        e.target.value === "" ? "" : Number(e.target.value)
                      );
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                  />
                  {showUpdateErrorMessages && updateFieldErrors.maxDayOffs && (
                    <p
                      className="text-sm text-red-700 wrap-break-word"
                      role="alert"
                    >
                      {updateFieldErrors.maxDayOffs}
                    </p>
                  )}
                </label>
                <label className="min-w-0 flex flex-col gap-1">
                  Кількість лікарняних
                  <input
                    type="number"
                    name="maxSick"
                    min={0}
                    required
                    value={
                      dialogData.maxSick !== "" && dialogData.maxSick < 0
                        ? 0
                        : dialogData.maxSick
                    }
                    onChange={(e) => {
                      e.preventDefault();

                      handleDialogDataChange(
                        "maxSick",
                        e.target.value === "" ? "" : Number(e.target.value)
                      );
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                  />
                </label>
                {showUpdateErrorMessages && updateFieldErrors.maxSick && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {updateFieldErrors.maxSick}
                  </p>
                )}
              </div>
              <label className="flex flex-col gap-1">
                Тип накопичення вихідних
                <select
                  name="system"
                  value={dialogData.system}
                  onChange={(e) =>
                    handleDialogDataChange("system", e.target.value)
                  }
                  className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                >
                  <option value="all-in">
                    Повний (усі вихідні доступні одразу)
                  </option>
                  <option value="accum">
                    Накопичувальний (вихідні додаються кожного місяця)
                  </option>
                </select>
                {showUpdateErrorMessages && updateFieldErrors.system && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {updateFieldErrors.system}
                  </p>
                )}
              </label>
              <label className="flex flex-col gap-1">
                Додати учасника (необов&apos;язково)
                <div className="flex justify-between gap-3">
                  {dialogData.members.map((member) => {
                    const existingMember = teamToEdit.members.find(
                      (teamMember) => {
                        const memberId = teamMember.memberId;
                        const email =
                          typeof memberId === "string"
                            ? memberId
                            : memberId.email;
                        return email.toLowerCase() === member.toLowerCase();
                      }
                    );
                    const existingMemberId = existingMember?.memberId;
                    const email =
                      typeof existingMemberId === "string"
                        ? existingMemberId
                        : existingMemberId?.email;

                    return (
                      <input
                        key={member}
                        type="hidden"
                        name="members"
                        value={
                          existingMember && email
                            ? JSON.stringify({
                                email,
                                role: existingMember.role,
                              })
                            : member
                        }
                      />
                    );
                  })}
                  <input
                    id="edit-member-email"
                    type="email"
                    name="member"
                    aria-describedby="edit-member-email-error"
                    value={memberEmail}
                    placeholder="Введіть електронну пошту учасника"
                    onChange={(e) => {
                      e.preventDefault();

                      setMemberEmail(e.target.value);
                      setShowMemberEmailError(false);
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 
                      rounded-md outline-none p-2"
                  />
                  <button
                    type="button"
                    aria-label="Додати учасника"
                    className="bg-teal-950 hover:bg-teal-800 text-white font-bold 
                      px-4 py-1 rounded-md transition-all cursor-pointer duration-200"
                    onClick={() => {
                      if (EMAIL_REGEX.test(memberEmail.trim())) {
                        handleDialogDataChange("members", memberEmail.trim());
                        setShowMemberEmailError(false);
                        setDismissedUpdateMemberError(true);
                        setMemberEmail("");
                      } else {
                        setShowMemberEmailError(true);
                      }
                    }}
                  >
                    +
                  </button>
                </div>
              </label>
              <span className="text-xs">
                Введіть електронну пошту учасника та натисніть кнопку +
              </span>
              {showMemberEmailError && (
                <p
                  id="edit-member-email-error"
                  role="alert"
                  className="text-sm text-red-700 wrap-break-word"
                >
                  {memberEmail.trim().length === 0
                    ? MEMBER_EMAIL_EMPTY_ERROR
                    : MEMBER_EMAIL_REGEX_ERROR}
                </p>
              )}
              {(visibleEditMembers.length > 0 ||
                (updateMemberError && !dismissedUpdateMemberError)) && (
                <div
                  className={`min-w-0 flex flex-col gap-1 border px-2 py-2 font-semibold rounded-md ${
                    updateMemberError && !dismissedUpdateMemberError
                      ? "border-red-600"
                      : "border-teal-950"
                  }`}
                >
                  Учасники
                  {updateMemberError && !dismissedUpdateMemberError && (
                    <p
                      className="text-sm text-red-700 wrap-break-word"
                      role="alert"
                    >
                      {updateMemberError}
                    </p>
                  )}
                  <ul className="flex min-w-0 flex-wrap gap-1 font-normal">
                    {visibleEditMembers.map(({ email }) => {
                      return (
                        <li
                          key={email}
                          className={`flex min-w-0 max-w-full items-center rounded-2xl bg-teal-950 p-0.5 text-white ${
                            updateMemberError && !dismissedUpdateMemberError
                              ? "ring-2 ring-red-500"
                              : ""
                          }`}
                        >
                          <span className="min-w-0 break-all">{email}</span>
                          <button
                            type="button"
                            aria-label={`Видалити учасника ${email}`}
                            className="text-white hover:text-red-400 cursor-pointer"
                            onClick={() => {
                              setDialogData((previous) => ({
                                ...previous,
                                members: previous.members.filter(
                                  (currentMember) => currentMember !== email
                                ),
                              }));
                              setDismissedUpdateMemberError(true);
                            }}
                          >
                            <X
                              size={20}
                              className="transition-colors duration-200"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <button
                type="submit"
                className="mt-2 h-10 border-none bg-teal-950 hover:bg-teal-800 text-white rounded-xl 
                  px-3 py-1 transition-all cursor-pointer duration-500"
                disabled={isEditPending}
              >
                {isEditPending ? "Збереження змін..." : "Зберегти зміни"}
              </button>
              {showUpdateErrorMessages &&
                updateState.error &&
                typeof updateState.error === "string" &&
                !updateMemberError && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {updateState.error}
                  </p>
                )}
            </div>
          </form>
        </div>
      )}

      {teamToDelete && confirmTeamDeleteDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gray-500/80 p-1.5 md:p-4"
          onClick={() => {
            setShowDeleteErrors(false);
            setConfirmTeamDeleteDialogOpen(false);
          }}
        >
          <form
            action={deleteFormAction}
            className="w-full md:w-100 min-w-0 flex flex-col gap-2 border-none rounded-2xl bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <input type="hidden" name="id" value={teamToDelete || ""} />
            <div
              className="w-full min-w-0 px-4 md:px-7 py-4 flex flex-col gap-5
            "
            >
              <strong>Ви впевнені, що хочете видалити команду?</strong>

              {showDeleteErrors &&
                deleteState.error &&
                typeof deleteState.error === "string" && (
                  <p
                    className="text-sm text-red-700 wrap-break-word"
                    role="alert"
                  >
                    {deleteState.error}
                  </p>
                )}

              <div className="flex gap-1 justify-between">
                <button
                  type="button"
                  className="mt-2 h-10 border-none bg-teal-950 hover:bg-teal-800 text-white rounded-xl 
                    px-3 py-1 transition-all cursor-pointer duration-500"
                  disabled={isDeletePending}
                  onClick={() => {
                    setShowDeleteErrors(false);
                    setConfirmTeamDeleteDialogOpen(false);
                  }}
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="mt-2 h-10 border-none bg-red-900 hover:bg-red-800 text-white rounded-xl 
                    px-3 py-1 transition-all cursor-pointer duration-500"
                  disabled={isDeletePending}
                >
                  {isDeletePending ? "Видалення..." : "Видалити"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {teamToLeave && confirmTeamLeaveDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gray-500/80 p-1.5 md:p-4"
          onClick={() => {
            setShowLeaveErrors(false);
            setConfirmTeamLeaveDialogOpen(false);
            setTeamToLeave(null);
          }}
        >
          <form
            action={leaveFormAction}
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-team-dialog-title"
            className="w-full md:w-100 min-w-0 flex flex-col gap-2 border-none rounded-2xl bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <input type="hidden" name="id" value={teamToLeave} />
            <div className="w-full min-w-0 px-4 md:px-7 py-4 flex flex-col gap-5">
              <strong id="leave-team-dialog-title">
                Ви впевнені, що хочете покинути команду?
              </strong>

              {showLeaveErrors && typeof leaveState.error === "string" && (
                <p
                  className="text-sm text-red-700 wrap-break-word"
                  role="alert"
                >
                  {leaveState.error}
                </p>
              )}

              <div className="flex gap-1 justify-between">
                <button
                  type="button"
                  className="mt-2 h-10 border-none bg-teal-950 hover:bg-teal-800 text-white rounded-xl px-3 py-1 transition-all cursor-pointer duration-500"
                  disabled={isLeavePending}
                  onClick={() => {
                    setShowLeaveErrors(false);
                    setConfirmTeamLeaveDialogOpen(false);
                    setTeamToLeave(null);
                  }}
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="mt-2 h-10 border-none bg-red-900 hover:bg-red-800 text-white rounded-xl px-3 py-1 transition-all cursor-pointer duration-500"
                  disabled={isLeavePending}
                >
                  {isLeavePending ? "Вихід..." : "Покинути"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
