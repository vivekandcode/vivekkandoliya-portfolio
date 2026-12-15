import { Fragment } from "react";
import type { Settings } from "../types";

interface FooterProps {
  settings: Settings;
  showResume?: boolean;
}

const DEFAULT_FOOTER_TAGLINE = "Open to new opportunities. Let's build something together.";

export function Footer({ settings: s, showResume = false }: FooterProps) {
  const displayName = s.footerName || s.name;
  const navLinks = [
    { href: "#top", label: "Home" },
    { href: "#projects", label: "Projects" },
    { href: "#skills", label: "Skills" },
    { href: "#contact", label: "Contact" },
    ...(showResume ? [{ href: "#resume", label: "Resume" }] : []),
  ];

  const socialLinks = [
    ...s.links.map((l) => ({ label: l.label, href: l.href, external: true })),
    ...(s.email ? [{ label: "Email", href: `mailto:${s.email}`, external: false }] : []),
  ];

  return (
    <footer className="mx-auto grid max-w-5xl gap-5 border-t-1 border-ink/50 px-5 py-10 text-left text-sm">
      <div className="grid gap-1">
        <p className="font-display text-lg font-">
          {displayName}
          {s.role ? `, ${s.role}` : ""}
        </p>
        <p className="opacity-80">{s.footerTagline || DEFAULT_FOOTER_TAGLINE}</p>
      </div>

      <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-left gap-x-2.5 gap-y-1 font-medium">
        {navLinks.map((item, i) => (
          <Fragment key={item.href}>
            {i > 0 && <span aria-hidden="true" className="opacity-45">·</span>}
            <a href={item.href} className="transition hover:text-flame font-extralight">
              {item.label}
            </a>
          </Fragment>
        ))}
      </nav>

      {socialLinks.length > 0 && (
        <nav aria-label="Social links" className="flex flex-wrap items-center justify-left gap-x-2.5 gap-y-1 font-semibold">
          {socialLinks.map((item, i) => (
            <Fragment key={item.label}>
              {i > 0 && <span aria-hidden="true" className="opacity-45">·</span>}
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
                className="transition hover:text-flame font-extralight"
              >
                {item.label}
              </a>
            </Fragment>
          ))}
        </nav>
      )}

      <p className="text-xs opacity-65">
        © {new Date().getFullYear()} {displayName} · Built with React &amp; Tailwind
      </p>
    </footer>
  );
}

