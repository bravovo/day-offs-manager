import { SERVER_URL } from "@/configs/env";
import { authenticatedFetch } from "@/lib/auth";
import type { CurrentUserResponse, TeamsResponse } from "@/types/types";
import type { Metadata } from "next";
import Profile from "./components/Profile";

export const metadata: Metadata = {
  title: "Профіль",
  description: "Переглядайте та змінюйте дані свого профілю",
};

export default async function ProfilePage() {
  const [userResponse, teamsResponse] = await Promise.all([
    authenticatedFetch(`${SERVER_URL}/v1/auth/me`, { cache: "no-store" }),
    authenticatedFetch(`${SERVER_URL}/v1/teams`, { cache: "no-store" }),
  ]);

  if (!userResponse.ok) {
    throw new Error("Не вдалося завантажити дані користувача");
  }

  if (!teamsResponse.ok) {
    throw new Error("Не вдалося завантажити команди");
  }

  const [userData, teamData]: [CurrentUserResponse, TeamsResponse] =
    await Promise.all([userResponse.json(), teamsResponse.json()]);

  return <Profile user={userData.user} teams={teamData.teams} />;
}
