"use client";

import { useEffect, useRef } from "react";
import { X, SquareExclamationPoint, CircleCheck } from "lucide-react";

export type ToastVariant = "success" | "error";
export type ToastNotificationId = string | number | object;

interface ToastProps {
  message: string;
  variant: ToastVariant;
  notificationId: ToastNotificationId;
  onClose: () => void;
}

export function Toast({
  message,
  variant,
  notificationId,
  onClose,
}: ToastProps) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const timeout = window.setTimeout(() => onCloseRef.current(), 5000);
    return () => window.clearTimeout(timeout);
  }, [message, notificationId, variant]);

  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`fixed right-4 bottom-4 z-100 flex w-[calc(100%-2rem)] max-w-md items-center justify-between gap-4 rounded-lg border-none p-4 shadow-lg ${
        isError ? "bg-white text-red-900" : "bg-white text-emerald-900"
      }`}
    >
      {isError ? <SquareExclamationPoint /> : <CircleCheck />}
      <p className="font-medium">{message}</p>
      <button
        type="button"
        aria-label="Закрити сповіщення"
        onClick={onClose}
        className="shrink-0 cursor-pointer"
      >
        <X aria-hidden="true" size={18} />
      </button>
    </div>
  );
}
