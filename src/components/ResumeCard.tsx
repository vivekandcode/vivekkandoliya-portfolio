import type { ResumeItem } from "../types";
import { MarqueeText } from "./MarqueeText";
import { ResumePreview, getDownloadUrl, getFileExtension } from "./ResumePreview";

interface ResumeCardProps {
  item: ResumeItem;
}

/** Public-facing card with inline resume preview and direct download. */
export function ResumeCard({ item }: ResumeCardProps) {
  const ext = getFileExtension(item.fileName);
  const downloadUrl = getDownloadUrl(item.url, item.resourceType);

  return (
    <article className="flex w-full min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-ink/50 bg-paper p-3 transition-all duration-200 hover:border-flame hover:shadow-[0_0_14px_rgba(56,189,248,0.2)] sm:gap-4 sm:p-5">
      <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:flex-1 sm:gap-3.5">
          <span className="inline-flex shrink-0 items-center justify-center rounded-lg border border-ink/50 bg-sun px-2 py-0.5 font-display text-[11px] font-extrabold tracking-wider text-flame sm:px-2.5 sm:py-1 sm:text-xs">
            {ext}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-bold sm:text-xl">
              <MarqueeText text={item.label} />
            </h3>
            <p className="text-[11px] opacity-60 sm:text-xs">
              <MarqueeText text={item.fileName} />
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-start gap-3 text-sm font-semibold sm:justify-end sm:gap-4 sm:text-base">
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
            className="inline-flex h-9 items-center justify-center rounded-lg border border-ink/50 px-3 text-sm transition hover:border-flame hover:bg-sun hover:text-flame"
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
