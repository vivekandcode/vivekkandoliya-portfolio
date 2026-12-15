import { Suspense, lazy, useEffect, useState, type FormEvent } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "../lib/api";
import { AdminLayout } from "../components/AdminLayout";
import { Button } from "../components/Button";
import { Loader } from "../components/Loader";

const AnimationsPage = lazy(() => import("./admin/AnimationsPage").then((m) => ({ default: m.AnimationsPage })));
const ColorsPage = lazy(() => import("./admin/ColorsPage").then((m) => ({ default: m.ColorsPage })));
const ContactPage = lazy(() => import("./admin/ContactPage").then((m) => ({ default: m.ContactPage })));
const FooterPage = lazy(() => import("./admin/FooterPage").then((m) => ({ default: m.FooterPage })));
const GalleryPage = lazy(() => import("./admin/GalleryPage").then((m) => ({ default: m.GalleryPage })));
const HeroPage = lazy(() => import("./admin/HeroPage").then((m) => ({ default: m.HeroPage })));
const MilestonesPage = lazy(() => import("./admin/MilestonesPage").then((m) => ({ default: m.MilestonesPage })));
const ProjectsPage = lazy(() => import("./admin/ProjectsPage").then((m) => ({ default: m.ProjectsPage })));
const ResumePage = lazy(() => import("./admin/ResumePage").then((m) => ({ default: m.ResumePage })));
const SkillsPage = lazy(() => import("./admin/SkillsPage").then((m) => ({ default: m.SkillsPage })));
const StatusTagsPage = lazy(() => import("./admin/StatusTagsPage").then((m) => ({ default: m.StatusTagsPage })));

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";

function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.login(new FormData(e.currentTarget).get("password") as string);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-32 grid max-w-sm gap-4 px-5">
      <h1 className="font-display text-4xl font-extrabold">Admin</h1>
      <input name="password" type="password" placeholder="Password" required autoFocus className={input} />
      {error && <p role="alert" className="font-semibold text-flame">{error}</p>}
      <Button isLoading={busy}>Log in</Button>
    </form>
  );
}

export default function Admin() {
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  useEffect(() => {
    api.me().then((r) => setState(r.admin ? "in" : "out")).catch(() => setState("out"));
  }, []);

  if (state === "loading") return <Loader fullScreen label="Checking session..." />;
  if (state === "out") return <Login onDone={() => setState("in")} />;

  const logout = async () => {
    await api.logout();
    setState("out");
  };

  return (
    <Suspense fallback={<Loader label="Loading section..." />}>
      <Routes>
        <Route element={<AdminLayout onLogout={logout} />}>
          <Route index element={<Navigate to="/admin/hero" replace />} />
          <Route path="hero" element={<HeroPage />} />
          <Route path="animations" element={<AnimationsPage />} />
          <Route path="colors" element={<ColorsPage />} />
          <Route path="status" element={<StatusTagsPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="footer" element={<FooterPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="milestones" element={<MilestonesPage />} />
          <Route path="resume" element={<ResumePage />} />
          <Route path="gallery" element={<GalleryPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
