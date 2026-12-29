"use server";

import axios, { isAxiosError } from "axios";
import { SERVER_URL } from "@/configs/env";
import { redirect } from "next/navigation";
import { EMAIL_REGEX } from "@/constants/constants";

export interface FormAction {
  error?: string | Record<string, string>[];
  success?: string;
}

export async function signUp(
  _previousState: FormAction,
  formData: FormData
): Promise<FormAction> {
  const email = formData.get("email");
  const firstName = formData.get("firstName");
  const lastName = formData.get("lastName");
  const password = formData.get("password");
  const confirmPassword = formData.get("passwordConfirm");

  const errors = [];

  if (typeof email !== "string" || !email.trim()) {
    errors.push({ email: "Електронна пошта не може бути порожня" });
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push({
      email: "Електронна пошта повинна мати правильний формат",
    });
  }

  if (typeof firstName !== "string" || !firstName.trim()) {
    errors.push({ firstName: "Ім'я не може бути порожнім" });
  }

  if (typeof lastName !== "string" || !lastName.trim()) {
    errors.push({ lastName: "Прізвище не може бути порожнім" });
  }

  if (typeof password !== "string" || password.length < 8) {
    errors.push({ password: "Пароль повинен містити не менше 8 символів" });
  }

  if (typeof confirmPassword !== "string" || !confirmPassword) {
    errors.push({
      confirmPassword: "Підтвердження паролю не може бути порожнім",
    });
  } else if (password !== confirmPassword) {
    errors.push({ confirmPassword: "Паролі не співпадають" });
  }

  if (errors.length > 0) {
    return { error: errors };
  }

  try {
    const response = await axios.post(`${SERVER_URL}/v1/auth/sign-up`, {
      email,
      firstName,
      lastName,
      password,
      confirmPassword,
    });

    if (response.status !== 201) {
      return { error: "Помилка створення користувача" };
    }
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      if (error.response?.status === 409) {
        return {
          error: [{ email: "Ця електронна пошта вже зареєстрована" }],
        };
      }

      const responseErrors = error.response?.data?.errors;
      return {
        error: Array.isArray(responseErrors)
          ? responseErrors
          : error.response?.data?.message || "Помилка створення користувача",
      };
    }
    return { error: "Помилка з'єднання" };
  }

  redirect("/login?accountCreated=1");
}
