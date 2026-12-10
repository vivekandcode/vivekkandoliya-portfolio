import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { FileDropUpload } from "../../components/FileDropUpload";
import { Loader } from "../../components/Loader";
import { SectionTitleField } from "../../components/SectionTitleField";
import { ResumeItemCard } from "../../components/admin/ResumeItemCard";
import type { ResumeItem } from "../../types";

function defaultLabel(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim() || fileName;
}

export function ResumePage() {
  const [items, setItems] = useState<ResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => api.list<ResumeItem>("resumes").then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const upload = async (files: FileList) => {
    setBusy(true);
    setError("");
    try {
      for (const file of files) {
        const { publicId, url, resourceType } = await api.uploadFile(file);
        const created = await api.create<ResumeItem>("resumes", {
          label: defaultLabel(file.name),
          fileName: file.name,
          publicId,
          url,
          resourceType,
          visible: true,
        });
        setItems((prev) => [...prev, created]);
      }
      await load();
    } catch (err) {
      setError((err as Error).message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const updateLabel = async (id: string, label: string) => {
    await api.update("resumes", id, { label });
    setItems((prev) => prev.map((r) => (r._id === id ? { ...r, label } : r)));
  };

  const toggleVisible = async (id: string, visible: boolean) => {
    setItems((prev) => prev.map((r) => (r._id === id ? { ...r, visible } : r)));
    try {
      await api.update("resumes", id, { visible });
    } catch (err) {
      setError((err as Error).message || "Failed to update visibility");
      await load();
    }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    await api.reorder("resumes", next.map((r) => r._id!));
  };

  const remove = async (id: string) => {
    setError("");
    try {
      await api.remove("resumes", id);
      setItems((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError((err as Error).message || "Failed to delete file");
    }
  };

  return (
    <div className="grid gap-4">
      <h2 className="font-display text-2xl font-extrabold">Resume</h2>

      <SectionTitleField settingKey="resumeTitle" fallback="Resume" />

      <FileDropUpload
        accept=".pdf,.doc,.docx,application/pdf,image/*"
        multiple
        busy={busy}
        label="Upload resume files"
        hint="Supports multiple PDFs, documents, or images (stored on Cloudinary)"
        onFiles={upload}
      />

      {error && (
        <p role="alert" className="rounded-lg border border-flame/40 bg-sun/60 px-3 py-2 text-sm font-semibold text-flame">
          {error}
        </p>
      )}

      {loading ? (
        <Loader label="Loading resumes..." />
      ) : items.length === 0 ? (
        <p className="text-sm opacity-70">No resume files uploaded yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <ResumeItemCard
              key={item._id}
              item={item}
              index={i}
              total={items.length}
              onUpdateLabel={updateLabel}
              onToggleVisible={toggleVisible}
              onMove={move}
              onDelete={remove}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
