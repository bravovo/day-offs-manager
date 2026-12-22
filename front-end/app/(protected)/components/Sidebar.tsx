import Link from "next/link";
import { LayoutDashboard, UserRound, UsersRound } from "lucide-react";

import { logout } from "@/lib/logout";
import LogoutButton from "./LogoutButton";

type NavigationItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
};

const navigationItems: NavigationItem[] = [
  {
    href: "/dashboard",
    label: "Робоче середовище",
    icon: LayoutDashboard,
  },
  { href: "/teams", label: "Команди", icon: UsersRound },
  { href: "/profile", label: "Профіль", icon: UserRound },
];

export default function Sidebar({ hasTeam }: { hasTeam: boolean }) {
  const visibleNavigationItems = hasTeam
    ? navigationItems
    : navigationItems.filter((item) => item.href !== "/dashboard");

  return (
    <aside
      className="fixed bottom-0 left-0 z-10 flex w-full shrink-0 flex-col bg-teal-950
       text-white md:inset-y-0 md:h-screen md:w-64"
    >
      <nav className="flex-1 py-4">
        <ul className="flex justify-around gap-1 md:flex-col">
          {visibleNavigationItems.map((item) => (
            <li key={item.href}>
              <Link
                aria-label={item.label}
                title={item.label}
                href={item.href}
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 py-2.5
                  text-xs font-bold text-white transition-colors duration-200 hover:bg-teal-700
                  md:justify-start md:rounded-none md:px-3 md:text-sm"
              >
                <item.icon aria-hidden="true" size={20} />
                <span className="hidden md:inline">{item.label}</span>
              </Link>
            </li>
          ))}
          <li className="block md:hidden">
            <form action={logout}>
              <LogoutButton />
            </form>
          </li>
        </ul>
      </nav>

      <div className="hidden border-t border-teal-800 px-2 py-5 md:block">
        <form action={logout}>
          <LogoutButton />
        </form>
      </div>
    </aside>
  );
}
