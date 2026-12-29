"use client";

import {
  CurrentUserResponse,
  DialogRequest,
  Remains,
  Request,
  Requests as RequestsType,
} from "@/types/types";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { createRequest, reviewRequest } from "../requestsActions";
import { Toast } from "@/app/components/Toast/Toast";
import { Loader } from "@/app/components/Loader/Loader";
import { Plus } from "lucide-react";
import { formatDateInput } from "@/utils/utils";
import ReviewRequestDialog from "./ReviewRequestDialog";
import ApprovedLeaveCalendar from "./ApprovedLeaveCalendar";

export interface RequestsProps {
  userRequests: RequestsType;
  adminRequests: RequestsType | null;
  canReviewRequests: boolean;
  userResponse: CurrentUserResponse;
  remains: Remains;
  approvedRequests?: RequestsType;
  teamId?: string;
}

export default function Requests({
  userRequests,
  adminRequests,
  canReviewRequests,
  userResponse,
  remains,
  approvedRequests,
  teamId,
}: RequestsProps) {
  const [createState, formAction, isCreatePending] = useActionState(
    createRequest,
    {}
  );
  const [reviewState, reviewAction, isReviewPending] = useActionState(
    reviewRequest,
    {}
  );
  const [isSubmitting, startSubmitTransition] = useTransition();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewRequestData, setReviewRequestData] = useState<Request | null>(
    null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showCreateErrors, setShowCreateErrors] = useState(false);
  const [createSubmitted, setCreateSubmitted] = useState(false);
  const [clearedCreateErrors, setClearedCreateErrors] = useState<string[]>([]);
  const [dismissedCreateFormError, setDismissedCreateFormError] =
    useState(false);
  const [showReviewError, setShowReviewError] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewDecision, setReviewDecision] = useState<
    "approved" | "rejected" | null
  >(null);
  const [successNotification, setSuccessNotification] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const successNotificationId = useRef(0);
  const [dialogData, setDialogData] = useState<DialogRequest>({
    status: "pending",
    type: "day",
    teamId: "",
    startDate: new Date(),
    endDate: new Date(new Date().setDate(new Date().getDate() + 1)),
    userId: "",
    halfDay: false,
    description: "",
  });

  useEffect(() => {
    if (createState.error) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowCreateErrors(true);
    }
  }, [createState.error]);

  useEffect(() => {
    if (!createSubmitted || isCreatePending || !createState.success) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCreateSubmitted(false);
    setIsRefreshing(true);
    setDialogData({
      status: "pending",
      type: "day",
      teamId: "",
      startDate: new Date(),
      endDate: new Date(new Date().setDate(new Date().getDate() + 1)),
      userId: "",
      halfDay: false,
      description: "",
    });
    setShowCreateErrors(false);
    setClearedCreateErrors([]);
    setDismissedCreateFormError(false);
    setCreateDialogOpen(false);
    setSuccessNotification({
      id: ++successNotificationId.current,
      message: "Запит успішно створено",
    });
  }, [createState, createSubmitted, isCreatePending]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsRefreshing(false);
  }, [userRequests, adminRequests]);

  useEffect(() => {
    if (!reviewSubmitted || isReviewPending) {
      return;
    }

    if (reviewState.success) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReviewSubmitted(false);
      setShowReviewError(false);
      setReviewDialogOpen(false);
      setReviewRequestData(null);
      setSuccessNotification({
        id: ++successNotificationId.current,
        message:
          reviewDecision === "approved" ? "Запит погоджено" : "Запит відхилено",
      });
      setReviewDecision(null);
      return;
    }

    if (reviewState.error) {
      setReviewSubmitted(false);
      setReviewDecision(null);
      setShowReviewError(true);
      setIsRefreshing(false);
    }
  }, [reviewState, reviewSubmitted, isReviewPending, reviewDecision]);

  const fieldErrors =
    createState.error && typeof createState.error === "object"
      ? createState.error
      : {};
  const visibleFieldErrors = Object.fromEntries(
    Object.entries(fieldErrors).filter(
      ([field]) => !clearedCreateErrors.includes(field)
    )
  );
  const showVisibleCreateErrors =
    showCreateErrors && !isCreatePending && !isSubmitting;

  const reviewRequests =
    adminRequests?.filter(
      (request) =>
        String(request.userId) !== String(userResponse.user._id) ||
        userResponse.userRole === "super"
    ) ?? [];

  const openCreateDialog = () => {
    if (isCreatePending || isSubmitting) {
      return;
    }

    setCreateSubmitted(false);
    setDialogData({
      status: "pending",
      type: "day",
      teamId: "",
      startDate: new Date(),
      endDate: new Date(new Date().setDate(new Date().getDate() + 1)),
      userId: "",
      halfDay: false,
      description: "",
    });
    setShowCreateErrors(false);
    setClearedCreateErrors([]);
    setDismissedCreateFormError(false);
    setCreateDialogOpen(true);
  };

  const clearDateErrors = () => {
    setClearedCreateErrors((previous) => [
      ...new Set([...previous, "startDate", "endDate", "halfDay"]),
    ]);
    setDismissedCreateFormError(true);
  };

  const clearCreateFieldError = (field: string) => {
    setClearedCreateErrors((previous) => [...new Set([...previous, field])]);
  };

  const handleDialogDataChange = (
    type: string,
    value: string | number | Date
  ) => {
    setDialogData((prev) => {
      return { ...prev, [type]: value };
    });
  };

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50">
      {(isCreatePending || isSubmitting || isReviewPending || isRefreshing) && (
        <Loader />
      )}
      {successNotification && (
        <Toast
          message={successNotification.message}
          variant="success"
          notificationId={successNotification.id}
          onClose={() => setSuccessNotification(null)}
        />
      )}
      <div className="flex w-full max-w-4xl flex-1 flex-col items-center gap-4 pb-4 bg-white sm:items-start">
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-teal-900 p-4 text-white">
            <p className="text-sm font-medium">Залишилось вихідних</p>
            <p className="mt-1 text-3xl font-bold">{remains.day}</p>
          </div>
          <div className="rounded-xl bg-amber-900 p-4 text-white">
            <p className="text-sm font-medium">Залишилось лікарняних</p>
            <p className="mt-1 text-3xl font-bold">{remains.sick}</p>
          </div>
        </div>
        {approvedRequests && (
          <ApprovedLeaveCalendar requests={approvedRequests} />
        )}
        {canReviewRequests && adminRequests && (
          <div className="w-full">
            <div className="flex justify-between items-center gap-5">
              <h2 className="text-xl font-bold">
                Запити, що очікують на вашу перевірку
              </h2>{" "}
            </div>
            <div className="w-full rounded-md bg-teal-950 p-3 text-white mt-3">
              {reviewRequests.length === 0 ? (
                <div className="w-full flex justify-center items-center p-5 h-48">
                  <div className="mt-3 text-center">
                    <span className="text-xl font-semibold">
                      Всі запити перевірені
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {reviewRequests.map((req) => {
                    return (
                      <div
                        key={req._id}
                        onClick={() => {
                          setShowReviewError(false);
                          setReviewSubmitted(false);
                          setReviewRequestData(req);
                          setReviewDialogOpen(true);
                        }}
                        className={`h-40 rounded-xl p-4 shadow-sm flex items-start justify-between gap-2 ${
                          req.status === "pending"
                            ? "bg-gray-100"
                            : req.status === "approved"
                              ? "bg-green-200"
                              : "bg-amber-200"
                        }`}
                      >
                        <div className="w-full text-sm text-gray-700">
                          <div className="font-semibold text-gray-900 flex items-center justify-between">
                            {req.type === "day" ? "Відпустка" : "Лікарняний"}
                            {req.halfDay && (
                              <span className="shrink-0 rounded-full bg-teal-700 px-2 py-0.5 text-xs text-white">
                                Половина дня
                              </span>
                            )}
                          </div>
                          {req.author &&
                            (String(req.author._id) ===
                            String(userResponse.user._id) ? (
                              <div className="mt-1 text-xs font-bold">
                                Автор: Ви
                              </div>
                            ) : (
                              <div className="mt-1 text-xs font-bold">
                                {req.author.firstName} {req.author.lastName} (
                                <a
                                  href={`mailto:${req.author.email}`}
                                  className="underline"
                                >
                                  {req.author.email}
                                </a>
                                )
                              </div>
                            ))}
                          <div className="mt-1">
                            {
                              new Date(req.startDate)
                                .toISOString()
                                .split("T")[0]
                            }{" "}
                            →{" "}
                            {new Date(req.endDate).toISOString().split("T")[0]}
                          </div>
                          {req.description && (
                            <p
                              title={req.description}
                              className="mt-2 border-t pt-2 text-black wrap-break-word line-clamp-2"
                            >
                              {req.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="w-full">
          <div className="flex justify-between items-center gap-5">
            <h2 className="text-xl font-bold">Ваші запити</h2>{" "}
            {userRequests.length > 0 && (
              <button
                type="button"
                aria-label="Створити запит"
                className="bg-teal-800 hover:bg-teal-700 text-white font-bold px-2 py-2 
                      rounded-md transition-all cursor-pointer duration-200"
                onClick={openCreateDialog}
              >
                <Plus className="hover:rotate-90 duration-500" />
              </button>
            )}
          </div>
          <div className="w-full rounded-md bg-teal-950 p-3 text-white mt-3">
            {userRequests.length === 0 ? (
              <div className="w-full flex justify-center items-center p-5 h-48">
                <div className="mt-3 text-center">
                  <span className="text-xl font-semibold">
                    У вас поки немає створених запитів на відпустку або
                    лікарняний
                  </span>
                  <br />
                  <button
                    className="text-blue-400 underline cursor-pointer"
                    onClick={openCreateDialog}
                  >
                    Створіть один
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {userRequests.map((req) => (
                  <div
                    key={req._id}
                    className={`h-40 rounded-xl p-4 shadow-sm flex items-start justify-between gap-2 ${
                      req.status === "pending"
                        ? "bg-gray-100"
                        : req.status === "approved"
                          ? "bg-green-200"
                          : "bg-amber-200"
                    }`}
                  >
                    <div className="w-full text-sm text-gray-700">
                      <div className="font-semibold text-gray-900 flex items-center justify-between">
                        {req.type === "day" ? "Відпустка" : "Лікарняний"}
                        {req.halfDay && (
                          <span className="shrink-0 rounded-full bg-teal-700 px-2 py-0.5 text-xs text-white">
                            Половина дня
                          </span>
                        )}
                      </div>
                      {req.status === "pending" && (
                        <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                          Очікує погодження
                        </span>
                      )}
                      <div className="mt-1 text-xs font-bold">
                        {req.reviewedBy &&
                          (String(req.reviewedBy._id) ===
                          String(userResponse.user._id) ? (
                            <div className="mt-1">
                              Ви{" "}
                              {req.status === "approved"
                                ? "погодили"
                                : "відхилили"}{" "}
                              цей запит
                            </div>
                          ) : (
                            <div className="mt-1 text-xs font-bold">
                              {req.status === "approved"
                                ? "Погодив"
                                : "Відхилив"}
                              {": "}
                              {req.reviewedBy.firstName}{" "}
                              {req.reviewedBy.lastName} (
                              <a
                                href={`mailto:${req.reviewedBy.email}`}
                                className="underline"
                              >
                                {req.reviewedBy.email}
                              </a>
                              )
                            </div>
                          ))}
                      </div>
                      <div className="mt-1">
                        {new Date(req.startDate).toISOString().split("T")[0]} →{" "}
                        {new Date(req.endDate).toISOString().split("T")[0]}
                      </div>
                      {req.description && (
                        <p
                          title={req.description}
                          className="mt-2 border-t pt-2 text-black wrap-break-word line-clamp-2"
                        >
                          {req.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {createDialogOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/80 p-1.5 md:p-4"
            onClick={() => {
              if (isCreatePending || isSubmitting) {
                return;
              }

              setShowCreateErrors(false);
              setCreateDialogOpen(false);
            }}
          >
            <form
              className="w-full md:w-md min-w-0 max-h-[calc(100vh-2rem)] overflow-y-auto flex flex-col gap-2 border-none rounded-2xl bg-white text-zinc-950"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                setShowCreateErrors(true);
                setCreateSubmitted(true);
                setClearedCreateErrors([]);
                setDismissedCreateFormError(false);

                const formData = new FormData(event.currentTarget);
                startSubmitTransition(() => {
                  formAction(formData);
                });
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="w-full min-w-0 px-4 md:px-7 py-4 flex flex-col gap-2">
                <input
                  type="hidden"
                  name="teamId"
                  value={teamId ?? userResponse.teamId ?? ""}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="min-w-0 flex flex-col gap-1">
                    Дата початку
                    <input
                      type="date"
                      name="startDate"
                      required
                      value={formatDateInput(dialogData.startDate)}
                      onChange={(e) => {
                        e.preventDefault();

                        clearDateErrors();
                        handleDialogDataChange(
                          "startDate",
                          new Date(`${e.target.value}T00:00:00`)
                        );
                      }}
                      aria-invalid={Boolean(
                        showVisibleCreateErrors && visibleFieldErrors.startDate
                      )}
                      className={`w-full border rounded-md outline-none p-2 ${
                        showVisibleCreateErrors && visibleFieldErrors.startDate
                          ? "border-red-600 focus:border-red-700"
                          : "border-zinc-400 focus:border-teal-950"
                      }`}
                    />
                  </label>
                  <label className="min-w-0 flex flex-col gap-1">
                    Дата кінця
                    <input
                      type="date"
                      name="endDate"
                      required
                      value={formatDateInput(dialogData.endDate)}
                      onChange={(e) => {
                        e.preventDefault();

                        clearDateErrors();
                        handleDialogDataChange(
                          "endDate",
                          new Date(`${e.target.value}T00:00:00`)
                        );
                      }}
                      aria-invalid={Boolean(
                        showVisibleCreateErrors && visibleFieldErrors.endDate
                      )}
                      className={`w-full border rounded-md outline-none p-2 ${
                        showVisibleCreateErrors && visibleFieldErrors.endDate
                          ? "border-red-600 focus:border-red-700"
                          : "border-zinc-400 focus:border-teal-950"
                      }`}
                    />
                  </label>
                </div>
                {showVisibleCreateErrors &&
                  (visibleFieldErrors.startDate ||
                    visibleFieldErrors.endDate) && (
                    <p
                      className="text-sm text-red-700 break-words"
                      role="alert"
                    >
                      {visibleFieldErrors.startDate ||
                        visibleFieldErrors.endDate}
                    </p>
                  )}
                <div className="flex flex-col items-start gap-1">
                  <label className="flex w-fit flex-row items-center gap-2">
                    Половина дня
                    <input
                      type="checkbox"
                      name="halfDay"
                      checked={dialogData.halfDay}
                      aria-invalid={Boolean(
                        showVisibleCreateErrors && visibleFieldErrors.halfDay
                      )}
                      onChange={() => {
                        clearDateErrors();
                        setDialogData((prev) => {
                          return { ...prev, halfDay: !prev.halfDay };
                        });
                      }}
                      className={`border rounded-md outline-none ${
                        showVisibleCreateErrors && visibleFieldErrors.halfDay
                          ? "border-red-600 focus:border-red-700"
                          : "border-zinc-400 focus:border-teal-950"
                      }`}
                    />
                  </label>
                  {showVisibleCreateErrors && visibleFieldErrors.halfDay && (
                    <p
                      className="text-sm text-red-700 break-words"
                      role="alert"
                    >
                      {visibleFieldErrors.halfDay}
                    </p>
                  )}
                </div>
                <label className="flex flex-col gap-1">
                  Тип запиту
                  <select
                    name="type"
                    value={dialogData.type}
                    required
                    onChange={(e) => {
                      clearCreateFieldError("type");
                      setDismissedCreateFormError(true);
                      handleDialogDataChange("type", e.target.value);
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                  >
                    <option value="day">Вихідний (відпустка)</option>
                    <option value="sick">Лікарняний</option>
                  </select>
                  {showVisibleCreateErrors && visibleFieldErrors.type && (
                    <p
                      className="text-sm text-red-700 break-words"
                      role="alert"
                    >
                      {visibleFieldErrors.type}
                    </p>
                  )}
                </label>
                <label className="flex flex-col gap-1">
                  Опис
                  <textarea
                    name="description"
                    value={dialogData.description}
                    onChange={(e) => {
                      e.preventDefault();

                      clearCreateFieldError("description");
                      handleDialogDataChange("description", e.target.value);
                    }}
                    className="w-full border border-zinc-400 focus:border-teal-950 rounded-md outline-none p-2"
                  />
                  {showVisibleCreateErrors && visibleFieldErrors.description && (
                    <p
                      className="text-sm text-red-700 break-words"
                      role="alert"
                    >
                      {visibleFieldErrors.description}
                    </p>
                  )}
                </label>

                {showVisibleCreateErrors &&
                  !dismissedCreateFormError &&
                  typeof createState.error === "string" && (
                    <p
                      className="text-sm text-red-700 break-words"
                      role="alert"
                    >
                      {createState.error}
                    </p>
                  )}
                <button
                  type="submit"
                  className="mt-2 h-10 border-none bg-teal-950 hover:bg-teal-800 text-white rounded-xl 
                  px-3 py-1 transition-all cursor-pointer duration-500"
                  disabled={isCreatePending || isSubmitting}
                >
                  {isCreatePending || isSubmitting
                    ? "Створення запиту..."
                    : "Створити запит"}
                </button>
              </div>
            </form>
          </div>
        )}

        {reviewDialogOpen && reviewRequestData && (
          <ReviewRequestDialog
            open={reviewDialogOpen}
            action={(formData) => {
              setShowReviewError(false);
              setReviewSubmitted(true);
              setIsRefreshing(true);
              const decision = formData.get("decision");
              setReviewDecision(
                decision === "approved" || decision === "rejected"
                  ? decision
                  : null
              );
              reviewAction(formData);
            }}
            isPending={isReviewPending}
            pendingDecision={reviewDecision}
            onClose={() => {
              setShowReviewError(false);
              setReviewSubmitted(false);
              setReviewDecision(null);
              setReviewDialogOpen(false);
              setReviewRequestData(null);
            }}
            canReviewRequest={canReviewRequests}
            request={reviewRequestData}
            error={
              showReviewError && typeof reviewState.error === "string"
                ? reviewState.error
                : null
            }
          />
        )}
      </div>
    </div>
  );
}
