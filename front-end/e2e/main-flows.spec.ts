import { expect, test } from "@playwright/test";
import {
  createTeam,
  createUser,
  dateAfter,
  getOwnRequests,
  loginInBrowser,
  submitRequest,
  apiUrl,
} from "./helpers";

test.describe("Створення команди", () => {
  test("Створює команду з валідними даними", async ({ page, request }) => {
    const user = await createUser(request);
    await loginInBrowser(page, user);
    await page.getByRole("button", { name: "Створіть одну" }).click();

    const title = `Тестова команда ${Date.now()}`;
    await page.getByLabel("Назва").fill(title);
    await page
      .locator("form")
      .getByRole("button", { name: "Створити команду" })
      .click();

    await expect(page.getByText(title, { exact: true })).toBeVisible();
  });

  test("Відхиляє створення команди з порожньою назвою", async ({
    page,
    request,
  }) => {
    const user = await createUser(request);
    await loginInBrowser(page, user);
    await page.getByRole("button", { name: "Створіть одну" }).click();
    await page.getByLabel("Назва").fill("  ");
    await page
      .locator("form")
      .getByRole("button", { name: "Створити команду" })
      .click();

    await expect(page.getByText("Назва команди обов'язкова")).toBeVisible();
  });
});

test.describe("Редагування команди", () => {
  test("Зберігає валідні дані для оновлення команди", async ({
    page,
    request,
  }) => {
    const owner = await createUser(request);
    const team = await createTeam(request, owner);
    await loginInBrowser(page, owner);
    await page.getByRole("link", { name: "Команди" }).click();

    const teamItem = page.getByRole("listitem").filter({ hasText: team.title });
    await teamItem.getByRole("button").nth(1).click();

    const updatedTitle = `Оновлена команда ${Date.now()}`;
    await page.getByLabel("Назва").fill(updatedTitle);
    await page.getByRole("button", { name: "Зберегти зміни" }).click();

    await expect(page.getByText(updatedTitle, { exact: true })).toBeVisible();
  });

  test("Не змінювати команду, коли її нова назва порожня", async ({
    page,
    request,
  }) => {
    const owner = await createUser(request);
    const team = await createTeam(request, owner);
    await loginInBrowser(page, owner);
    await page.getByRole("link", { name: "Команди" }).click();

    const teamItem = page.getByRole("listitem").filter({ hasText: team.title });
    await teamItem.getByRole("button").nth(1).click();
    await page.getByLabel("Назва").fill("  ");
    await page.getByRole("button", { name: "Зберегти зміни" }).click();

    await expect(page.getByText("Назва команди обов'язкова")).toBeVisible();
    await expect(page.getByText(team.title, { exact: true })).toBeVisible();
  });
});

test.describe("Вихід з команди", () => {
  test("Дозволяє учаснику покинути команду зі списку", async ({
    page,
    request,
  }) => {
    const owner = await createUser(request);
    const member = await createUser(request);
    const team = await createTeam(request, owner, [member.email]);
    await loginInBrowser(page, member);
    await page.getByRole("link", { name: "Команди" }).click();

    const teamItem = page.getByRole("listitem").filter({ hasText: team.title });
    await teamItem
      .getByRole("button", { name: `Покинути команду ${team.title}` })
      .click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Покинути" })
      .click();

    await expect(teamItem).toHaveCount(0);
    const teamsResponse = await request.get(apiUrl("teams"), {
      headers: { Authorization: `Bearer ${member.accessToken}` },
    });
    await expect(teamsResponse).toBeOK();
    const teamsData: { teams: Array<{ _id: string }> } =
      await teamsResponse.json();
    expect(teamsData.teams).toHaveLength(0);
  });

  test("Не дозволяє суперадміністратору покинути команду", async ({
    page,
    request,
  }) => {
    const owner = await createUser(request);
    const team = await createTeam(request, owner);
    await loginInBrowser(page, owner);
    await page.getByRole("link", { name: "Команди" }).click();

    const teamItem = page.getByRole("listitem").filter({ hasText: team.title });
    await expect(
      teamItem.getByRole("button", {
        name: `Покинути команду ${team.title}`,
      })
    ).toHaveCount(0);

    const leaveResponse = await request.delete(
      apiUrl(`teams/${team.id}/members/me`),
      { headers: { Authorization: `Bearer ${owner.accessToken}` } }
    );
    expect(leaveResponse.status()).toBe(403);

    const teamsResponse = await request.get(apiUrl("teams"), {
      headers: { Authorization: `Bearer ${owner.accessToken}` },
    });
    await expect(teamsResponse).toBeOK();
    const teamsData: { teams: Array<{ _id: string }> } =
      await teamsResponse.json();
    expect(teamsData.teams.map(({ _id }) => _id)).toContain(team.id);
  });
});

test.describe("Створення запиту", () => {
  test("Створює запит з валідними датами", async ({ page, request }) => {
    const owner = await createUser(request);
    const employee = await createUser(request);
    await createTeam(request, owner, [employee.email]);
    await loginInBrowser(page, employee);

    const description = `Тестовий запит ${Date.now()}`;
    await submitRequest(page, description, dateAfter(14), dateAfter(15));

    await expect(page.getByText(description, { exact: true })).toBeVisible();
  });

  test("Відхиляє створення запиту, коли дата початку пізніше за дату кінця", async ({
    page,
    request,
  }) => {
    const owner = await createUser(request);
    const employee = await createUser(request);
    await createTeam(request, owner, [employee.email]);
    await loginInBrowser(page, employee);

    await submitRequest(page, "Неправильні дати", dateAfter(16), dateAfter(15));

    await expect(
      page.getByText("Дата початку не може бути пізніше за дату кінця")
    ).toBeVisible();
  });
});

test.describe("Перегляд залишків", () => {
  test("Повертає залишки користувача в команді", async ({ request }) => {
    const user = await createUser(request);
    const team = await createTeam(request, user);

    const response = await request.get(
      apiUrl(`requests/remains?teamId=${team.id}`),
      { headers: { Authorization: `Bearer ${user.accessToken}` } }
    );
    await expect(response, "Пошук залишків повинен бути успішним").toBeOK();

    const data: {
      success: boolean;
      remains: {
        day: number;
        sick: number;
        maxDayOffs: number;
        maxSick: number;
        system: string;
      };
    } = await response.json();
    expect(data.success).toBe(true);
    expect(data.remains).toEqual({
      day: 30,
      sick: 30,
      maxDayOffs: 30,
      maxSick: 30,
      system: "all-in",
    });
  });
});

test.describe("Погодження запиту", () => {
  test("Дозволяє власнику команди погоджувати запити", async ({
    browser,
    page,
    request,
  }) => {
    const owner = await createUser(request);
    const employee = await createUser(request);
    const team = await createTeam(request, owner, [employee.email]);
    const teamId = team.id;

    await loginInBrowser(page, employee);
    const description = `Тестове погодження ${Date.now()}`;
    await submitRequest(page, description, dateAfter(18), dateAfter(19));
    await expect(page.getByText(description, { exact: true })).toBeVisible();

    const ownerContext = await browser.newContext();
    const ownerPage = await ownerContext.newPage();
    await loginInBrowser(ownerPage, owner);
    await expect(
      ownerPage.getByText(description, { exact: true })
    ).toBeVisible();
    await ownerPage.getByText(description, { exact: true }).click();
    await ownerPage.getByRole("button", { name: "Погодити" }).click();
    await expect(ownerPage.getByText("Всі запити перевірені")).toBeVisible();

    const requests = await getOwnRequests(request, employee, teamId);
    expect(requests.requests[0]?.status).toBe("approved");
    await ownerContext.close();
  });

  test("Не дозволяє працівнику погоджувати запит", async ({
    page,
    request,
  }) => {
    const owner = await createUser(request);
    const employee = await createUser(request);
    const team = await createTeam(request, owner, [employee.email]);
    const teamId = team.id;
    const description = `Тестове відхилення погодження ${Date.now()}`;
    const createResponse = await request.post(apiUrl("requests"), {
      headers: { Authorization: `Bearer ${employee.accessToken}` },
      data: {
        teamId,
        startDate: dateAfter(20),
        endDate: dateAfter(21),
        halfDay: false,
        type: "day",
        description,
      },
    });
    await expect(
      createResponse,
      "Налаштування тестового запиту повиннно бути успішним"
    ).toBeOK();
    const createData: { request: { _id: string } } =
      await createResponse.json();

    await loginInBrowser(page, employee);
    await expect(
      page.getByText("Запити, що очікують на вашу перевірку")
    ).toHaveCount(0);

    const patchResponse = await request.patch(
      apiUrl(`requests/${createData.request._id}`),
      {
        headers: { Authorization: `Bearer ${employee.accessToken}` },
        data: { newStatus: "approved" },
      }
    );

    expect(patchResponse.status(), await patchResponse.text()).toBe(403);
    const requestResponse = await request.get(
      apiUrl(`requests/${createData.request._id}`),
      { headers: { Authorization: `Bearer ${employee.accessToken}` } }
    );
    await expect(
      requestResponse,
      "Пошук тестового запиту повинен бути успішним"
    ).toBeOK();
    const requestData: { request: { status: string } } =
      await requestResponse.json();
    expect(requestData.request.status).toBe("pending");
  });
});
