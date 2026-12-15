import { NavLink, Outlet } from "react-router-dom";
import { Button } from "./Button";

const NAV_ITEMS = [
  { to: "/admin/hero", label: "Hero" },
  { to: "/admin/animations", label: "Animations" },
  { to: "/admin/colors", label: "Section Colors" },
  { to: "/admin/status", label: "Status Tags" },
  { to: "/admin/contact", label: "Contact" },
  { to: "/admin/footer", label: "Footer" },
  { to: "/admin/skills", label: "Skills" },
  { to: "/admin/projects", label: "Projects" },
  { to: "/admin/milestones", label: "Milestones" },
  { to: "/admin/resume", label: "Resume" },
  { to: "/admin/gallery", label: "Gallery" },
];

export function AdminLayout({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-5 py-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-ink/50 pb-4">
        <h1 className="font-display text-3xl font-extrabold">Admin</h1>
        <div className="flex gap-2">
          <a
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-lg border-1 border-ink/50 px-3 font-semibold transition hover:bg-sun"
          >
            View site
          </a>
          <Button type="button" onClick={onLogout}>Log out</Button>
        </div>
      </header>

      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <nav aria-label="Admin sections" className="flex flex-wrap gap-2 md:flex-col">
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-lg border-1 px-3.5 py-2 font-semibold transition ${
                    isActive
                      ? "border-flame bg-sun text-flame shadow-[0_0_12px_rgba(56,189,248,0.25)]"
                      : "border-ink/50 bg-paper hover:border-ink hover:bg-sun/60"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 rounded-xl border-1 border-ink/50 bg-paper p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
