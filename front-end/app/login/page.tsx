import type { Metadata } from "next";
import Login from "@/app/login/components/Login";

export const metadata: Metadata = {
  title: "Авторизація",
  description: "Увійдіть у свій акаунт для керування відпустками",
};

export default async function LoginPageContainer({
  searchParams,
}: {
  searchParams: Promise<{ accountCreated?: string }>;
}) {
  const { accountCreated } = await searchParams;

  return <Login accountCreated={accountCreated === "1"} />;
}
