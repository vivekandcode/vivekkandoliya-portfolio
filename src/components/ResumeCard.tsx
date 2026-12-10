import type { ResumeItem } from "../types";
import { ResumePreview, getDownloadUrl, getFileExtension } from "./ResumePreview";

interface ResumeCardProps {
  item: ResumeItem;
}

/** Public-facing card with inline resume preview and direct download. */
export function ResumeCard({ item }: ResumeCardProps) {
  const ext = getFileExtension(item.fileName);
  const downloadUrl = getDownloadUrl(item.url, item.resourceType);

  return (
    <article className="grid gap-4 rounded-2xl border-2 border-ink bg-paper p-5 transition-all duration-200 hover:border-flame hover:shadow-[0_0_14px_rgba(56,189,248,0.2)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="inline-flex shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-sun px-2.5 py-1 font-display text-xs font-extrabold tracking-wider text-flame">
            {ext}
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-bold">{item.label}</h3>
            <p className="truncate text-xs opacity-60">{item.fileName}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4 font-semibold">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-2 underline-offset-4 transition hover:text-flame"
          >
            Open
          </a>
          <a
            href={downloadUrl}
            download={item.fileName}
            className="inline-flex h-9 items-center justify-center rounded-lg border-2 border-ink px-3 text-sm transition hover:border-flame hover:bg-sun hover:text-flame"
          >
            Download
          </a>
        </div>
      </div>

      <ResumePreview
        url={item.url}
        fileName={item.fileName}
        publicId={item.publicId}
        resourceType={item.resourceType}
        mode="full"
      />
    </article>
  );
}
