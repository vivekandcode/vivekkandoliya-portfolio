import { useEffect, useState, type CSSProperties } from "react";
import { useContent } from "../lib/useContent";
import { img } from "../lib/cloudinary";
import { applyGlobalBackground, buildLinearGradient, resolveColors } from "../lib/colors";
import { BouncyName } from "../components/BouncyName";
import { KeyboardBackdrop } from "../components/KeyboardBackdrop";
import { SkillsBackdrop } from "../components/SkillsBackdrop";
import { Section } from "../components/Section";
import { BackToTop } from "../components/BackToTop";
import { ChatLauncher } from "../components/ChatLauncher";
import { StatusTags } from "../components/StatusTags";
import { Skeleton } from "../components/Skeleton";
import { ContactForm } from "../components/ContactForm";
import { Loader } from "../components/Loader";
import { ResumeCarousel } from "../components/ResumeCarousel";
import { Footer } from "../components/Footer";
import { ProjectsWindow } from "../components/ProjectsWindow";

export default function Home() {
  const { settings: s, skills, projects, achievements, gallery, resumes, reviews, loading } = useContent();
  const groups = [...new Set(skills.map((k) => k.group))];
  const skillIconMap = new Map(
    skills.filter((k) => k.iconUrl).map((k) => [k.name.toLowerCase(), k.iconUrl!]),
  );
  const [step, setStep] = useState(0);

  const keyboardTyping = s.keyboardTyping === true;
  const highlightTitleOnType = keyboardTyping && s.highlightTitleOnType === true;

  useEffect(() => {
    if (!keyboardTyping || !s.name.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setStep((prev) => (prev + 1) % s.name.length), 500);
    return () => clearInterval(id);
  }, [keyboardTyping, s.name]);

  const activeChar = keyboardTyping ? (s.name[step] ?? "") : "";
  const activeLetterIndex =
    !highlightTitleOnType || activeChar === " " ? -1 : s.name.slice(0, step).replace(/ /g, "").length;

  const colors = resolveColors(s.colors);
  useEffect(() => {
    applyGlobalBackground(colors.globalBackground);
  }, [colors.globalBackground]);
  const nameAt = (i: number) => colors.nameTitle[i % colors.nameTitle.length];
  const logoAt = (i: number) => colors.logo[i % colors.logo.length];
  const themeVars = {
    "--name-c0": nameAt(0),
    "--name-c1": nameAt(1),
    "--name-c2": nameAt(2),
    "--name-c3": nameAt(3),
    "--logo-c0": logoAt(0),
    "--logo-c1": logoAt(1),
    "--logo-c2": logoAt(2),
    "--logo-c3": logoAt(3),
    "--project-hover-bg": buildLinearGradient("120deg", colors.projectHover),
    "--email-hover-bg": buildLinearGradient("120deg", colors.emailHover),
    "--nav-hover-color": colors.navHover,
    "--skill-hover-color": colors.skillHover,
  } as CSSProperties;

  return (
    <div style={themeVars} className="transition-colors duration-500">
      <header className="sticky top-0 z-40 bg-lilac/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <a
            href="#top"
            className="logo-badge rounded-lg px-2.5 py-0.5 font-display text-2xl font-extrabold text-slate-950 shadow-md shadow-sky-500/20 hover:scale-105"
          >
            {s.logoText || s.name.split(" ").map((w) => w[0]).join("")}
          </a>
          <nav className="flex gap-6 font-medium">
            {[
              { href: "#skills", label: "Skills", mobile: false },
              { href: "#projects", label: "Projects", mobile: false },
              ...(resumes.length > 0 ? [{ href: "#resume", label: "Resume", mobile: false }] : []),
              { href: "#contact", label: "Contact", mobile: true },
            ].map(({ href, label, mobile }) => (
              <a
                key={href}
                href={href}
                className={`${mobile ? "inline-block" : "hidden sm:inline-block"} nav-link-hover relative py-0.5 transition-all duration-200 hover:-translate-y-0.5 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:transition-transform after:duration-200 hover:after:scale-x-100`}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="relative mx-auto min-h-[75vh] max-w-5xl overflow-hidden px-5 pt-12 md:pt-24">
          <KeyboardBackdrop text={s.name} activeChar={activeChar} />
          <div className="pointer-events-none relative z-10">
            <BouncyName text={s.name} activeIndex={activeLetterIndex} />
            <p className="mt-6 font-display text-2xl font-semibold">{s.role}</p>
            <p className="mb-7 mt-3 max-w-xl text-xl">{s.tagline}</p>
            {loading ? (
              <div className="flex flex-wrap gap-2.5">
                <Skeleton className="h-9 w-48 rounded-full" />
                <Skeleton className="h-9 w-36 rounded-full" />
              </div>
            ) : (
              <StatusTags
                tags={
                  s.statusTags ??
                  (s.available ? [{ id: "default", label: s.available, show: true, live: true }] : [])
                }
              />
            )}
          </div>
        </section>

        <div className="relative overflow-hidden">
          <SkillsBackdrop names={skills.map((k) => k.name)} />
          <div className="relative z-10">
            <Section id="skills" title={s.skillsTitle || "What I work with"}>
              {loading ? (
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                  {[0, 1, 2].map((g) => (
                    <div key={g} className="grid gap-3">
                      <Skeleton className="h-6 w-28" />
                      <div className="flex flex-wrap gap-2">
                        <Skeleton className="h-8 w-20 rounded-full" />
                        <Skeleton className="h-8 w-24 rounded-full" />
                        <Skeleton className="h-8 w-16 rounded-full" />
                        <Skeleton className="h-8 w-20 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                  {groups.map((g) => (
                    <div key={g}>
                      <h3 className="font-display text-xl font-semibold">{g}</h3>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {skills.filter((k) => k.group === g).map((k) => (
                          <li key={k._id ?? k.name} className="skill-tag-hover inline-flex items-center gap-1.5 rounded-full border border-ink/50 bg-paper px-3 py-0.5 text-[0.95rem] font-medium transition hover:-rotate-3 hover:scale-105">
                            {k.iconUrl && (
                              <img src={k.iconUrl} alt="" loading="lazy" className="size-4 shrink-0 object-contain" />
                            )}
                            <span>{k.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        </div>

        <Section id="projects" title={s.projectsTitle || "Things I've built"}>
          {loading ? (
            <div className="grid overflow-hidden rounded-2xl border border-ink/50 bg-paper md:grid-cols-[1fr_2fr]">
              <div className="divide-y divide-ink/25 border-b border-ink/50 p-4 md:border-b-0 md:border-r">
                {[0, 1, 2].map((n) => (
                  <div key={n} className="py-3">
                    <Skeleton className="h-6 w-3/4" />
                  </div>
                ))}
              </div>
              <div className="grid gap-4 p-6">
                <Skeleton className="h-9 w-56" />
                <Skeleton className="h-5 w-full max-w-md" />
                <Skeleton className="h-5 w-4/5 max-w-sm" />
              </div>
            </div>
          ) : (
            <ProjectsWindow projects={projects} skillIconMap={skillIconMap} />
          )}
        </Section>

        <Section id="achievements" title={s.achievementsTitle || "Wins and milestones"}>
          <ol className="grid gap-8 border-l-4 border-ink/50 pl-6">
            {loading ? (
              [0, 1, 2].map((n) => (
                <li key={n} className="relative grid gap-2 sm:grid-cols-[6rem_1fr] sm:gap-4">
                  <span className="absolute -left-[2.15rem] top-2 size-4 rounded-full border-4 border-ink/50 bg-flame" />
                  <Skeleton className="h-7 w-16" />
                  <div className="grid gap-2">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-72 max-w-full" />
                  </div>
                </li>
              ))
            ) : achievements.map((a) => (
              <li key={a._id ?? a.title} className="relative grid gap-1 sm:grid-cols-[6rem_1fr] sm:gap-4">
                <span className="absolute -left-[2.15rem] top-2 size-4 rounded-full border-4 border-ink/50 bg-flame" />
                <span className="font-display text-2xl font-extrabold">{a.year}</span>
                <div><h3 className="font-display text-xl font-semibold">{a.title}</h3><p className="max-w-lg">{a.detail}</p></div>
              </li>
            ))}
          </ol>
        </Section>

        {(loading || resumes.length > 0) && (
          <Section id="resume" title={s.resumeTitle || "Resume"}>
            {loading ? (
              <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-ink/50 bg-paper p-6">
                <Loader label="Loading resume..." />
              </div>
            ) : (
              <ResumeCarousel items={resumes} />
            )}
          </Section>
        )}

        {gallery.length > 0 && (
          <Section id="gallery" title="Gallery">
            <div className="columns-2 gap-4 md:columns-3">
              {gallery.map((g) => (
                <img key={g._id} src={img(g.publicId)} alt={g.caption ?? ""} loading="lazy" className="mb-4 w-full rounded-xl border border-ink/50" />
              ))}
            </div>
          </Section>
        )}

        {reviews.length > 0 && (
          <Section id="reviews" title="Kind words">
            <div className="grid gap-5 md:grid-cols-2">
              {reviews.map((r) => (
                <figure key={r._id} className="rounded-2xl border border-ink/50 bg-paper p-6">
                  <blockquote className="text-lg">{r.text}</blockquote>
                  <figcaption className="mt-4 font-semibold">{r.author}{r.role && <span className="font-normal">, {r.role}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </Section>
        )}

        <Section id="contact" title={s.contactTitle || "Let's build something"}>
          <ContactForm />
        </Section>
      </main>

      <Footer settings={s} showResume={resumes.length > 0} />

      <BackToTop />
      <ChatLauncher />
    </div>
  );
}
