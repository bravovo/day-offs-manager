import { expect, type APIRequestContext, type Page } from "@playwright/test";

const password = "Test-password-123";

export interface TestUser {
  email: string;
  firstName: string;
  password: string;
  accessToken: string;
  id: string;
}

export function apiUrl(path: string) {
  const apiBaseUrl = "http://localhost:4000/api";
  if (!apiBaseUrl) {
    throw new Error(
      "E2E_API_URL для сервера не встановлено (приклад:http://localhost:4000/api)."
    );
  }

  return `${apiBaseUrl.replace(/\/$/, "")}/v1/${path}`;
}

export async function createUser(api: APIRequestContext): Promise<TestUser> {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const user = {
    email: `e2e-${suffix}@example.com`,
    firstName: "John",
    lastName: "Doe",
    password,
  };

  const signupResponse = await api.post(apiUrl("auth/sign-up"), {
    data: {
      ...user,
      confirmPassword: password,
      gender: "male",
    },
  });
  expect(
    signupResponse,
    "Тестова реєстрація користувача повинна бути успішною"
  ).toBeOK();

  const loginResponse = await api.post(apiUrl("auth/login"), {
    data: { email: user.email, password },
  });
  expect(
    loginResponse,
    "Авторизація користувача повинна бути успішною"
  ).toBeOK();

  const loginData: {
    accessToken: string;
    user: { _id: string };
  } = await loginResponse.json();

  return {
    ...user,
    accessToken: loginData.accessToken,
    id: loginData.user._id,
  };
}

export async function createTeam(
  api: APIRequestContext,
  owner: TestUser,
  members: string[] = []
) {
  const title = `Тестова команда ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const response = await api.post(apiUrl("teams"), {
    headers: { Authorization: `Bearer ${owner.accessToken}` },
    data: {
      title,
      maxDayOffs: 30,
      maxSick: 30,
      system: "all-in",
      members,
    },
  });
  expect(response, "Налаштування команди повинно бути успішним").toBeOK();

  const data: { team: { _id: string } } = await response.json();
  return { id: data.team._id, title };
}

export async function loginInBrowser(page: Page, user: TestUser) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(user.email);
  await page.locator('input[name="password"]').fill(user.password);
  await page.getByRole("button", { name: "Увійти" }).click();
  await expect(page.getByRole("button", { name: "Вийти" })).toBeVisible();
}

export function dateAfter(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function submitRequest(
  page: Page,
  description: string,
  startDate: string,
  endDate: string
) {
  await page.getByRole("button", { name: "Створіть один" }).click();
  await page.getByLabel("Дата початку").fill(startDate);
  await page.getByLabel("Дата кінця").fill(endDate);
  await page.getByLabel("Опис").fill(description);
  await page.getByRole("button", { name: "Створити запит" }).click();
}

export async function getOwnRequests(
  api: APIRequestContext,
  user: TestUser,
  teamId: string
) {
  const response = await api.get(
    apiUrl(`requests?teamId=${teamId}&authorId=${user.id}`),
    { headers: { Authorization: `Bearer ${user.accessToken}` } }
  );
  expect(response, "Тестовий пошук запитів повинен бути успішним").toBeOK();
  return (await response.json()) as {
    requests: Array<{ _id: string; status: string }>;
  };
}
