"use server";

import { SERVER_URL } from "@/configs/env";
import { authenticatedFetch } from "@/lib/auth";

export interface ProfileFormAction {
  error?: string | Record<string, string>;
  success?: boolean;
  profile?: {
    firstName: string;
    lastName: string;
    gender: "male" | "female" | "";
  };
}

export async function updateProfile(
  _previousState: ProfileFormAction,
  formData: FormData
): Promise<ProfileFormAction> {
  const firstName = formData.get("firstName");
  const lastName = formData.get("lastName");
  const gender = formData.get("gender");

  if (
    typeof firstName !== "string" ||
    typeof lastName !== "string" ||
    typeof gender !== "string" ||
    !["male", "female", ""].includes(gender)
  ) {
    return { error: "Некоректні дані профілю" };
  }

  try {
    const response = await authenticatedFetch(`${SERVER_URL}/v1/auth/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName, lastName, gender }),
    });

    if (!response.ok) {
      const data: {
        message?: string;
        errors?: Record<string, string>[];
      } = await response.json();

      if (data.errors?.length) {
        return { error: Object.assign({}, ...data.errors) };
      }

      return { error: data.message || "Не вдалося оновити профіль" };
    }

    const data: {
      user?: {
        firstName?: string;
        lastName?: string;
        gender?: string;
      };
    } = await response.json();
    const updatedUser = data.user;

    if (
      typeof updatedUser?.firstName !== "string" ||
      typeof updatedUser.lastName !== "string" ||
      (updatedUser.gender !== undefined &&
        updatedUser.gender !== "male" &&
        updatedUser.gender !== "female")
    ) {
      return { error: "Не вдалося отримати оновлені дані профілю" };
    }

    return {
      success: true,
      profile: {
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        gender: updatedUser.gender ?? "",
      },
    };
  } catch {
    return { error: "Помилка з'єднання" };
  }
}
