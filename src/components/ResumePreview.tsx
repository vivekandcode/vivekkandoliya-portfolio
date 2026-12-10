import { useState } from "react";
import { Loader } from "./Loader";

interface ResumePreviewProps {
  url: string;
  fileName: string;
  publicId?: string;
  resourceType?: string;
  mode?: "full" | "thumbnail";
}

export function getFileExtension(fileName: string): string {
  const parts = fileName.split(".");
  return parts.length > 1 ? parts.pop()!.toUpperCase() : "FILE";
}

export function getDownloadUrl(url: string, resourceType?: string): string {
  if (resourceType === "raw") return url;
  return url.includes("/upload/") ? url.replace("/upload/", "/upload/fl_attachment/") : url;
}

function isImageFile(fileName: string): boolean {
  return /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/i.test(fileName);
}

function isPdfFile(fileName: string, url: string): boolean {
  return /\.pdf$/i.test(fileName) || /\.pdf($|\?)/i.test(url);
}

function getPdfPageImageUrl(url: string, width: number, page = 1): string {
  if (!url.includes("/image/upload/")) return "";
  return url
    .replace("/image/upload/", `/image/upload/pg_${page},w_${width},f_auto,q_auto/`)
    .replace(/\.pdf($|\?)/i, ".jpg$1");
}

/** Reusable preview for resume files: full inline viewer on the site or compact thumbnail in admin. */
export function ResumePreview({ url, fileName, resourceType, mode = "full" }: ResumePreviewProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [fullImgFailed, setFullImgFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const ext = getFileExtension(fileName);
  const isImg = isImageFile(fileName);
  const isPdf = isPdfFile(fileName, url);

  if (mode === "thumbnail") {
    const pdfThumb = isPdf && resourceType !== "raw" ? getPdfPageImageUrl(url, 500, 1) : "";
    const thumbSrc = isImg ? url : pdfThumb;

    if (thumbSrc && !thumbFailed) {
      return (
        <div className="relative h-40 w-full overflow-hidden border-b-2 border-ink/20 bg-paper">
          <img
            src={thumbSrc}
            alt={fileName}
            loading="lazy"
            onError={() => setThumbFailed(true)}
            className="h-full w-full object-cover object-top transition duration-200 group-hover:scale-[1.02]"
          />
          <span className="absolute right-2 top-2 rounded-md border border-ink/40 bg-lilac/90 px-2 py-0.5 font-display text-[11px] font-extrabold tracking-wider text-flame">
            {ext}
          </span>
        </div>
      );
    }

    return (
      <div className="relative flex h-40 w-full flex-col items-center justify-center gap-2 border-b-2 border-ink/20 bg-paper/80 px-4 text-center">
        <span className="inline-flex items-center justify-center rounded-xl border-2 border-ink bg-sun px-3 py-1.5 font-display text-sm font-extrabold tracking-wider text-flame">
          {ext}
        </span>
        <span className="line-clamp-1 max-w-full text-xs opacity-65">{fileName}</span>
      </div>
    );
  }

  if (isImg) {
    return (
      <div className="relative min-h-[200px] overflow-hidden rounded-xl border-2 border-ink bg-lilac/40">
        {!loaded && (
          <div className="flex min-h-[200px] items-center justify-center">
            <Loader label="Loading resume..." />
          </div>
        )}
        <img
          src={url}
          alt={fileName}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={`max-h-[760px] w-full object-contain ${loaded ? "block" : "hidden"}`}
        />
      </div>
    );
  }

  if (isPdf) {
    const pdfPageUrl = resourceType !== "raw" ? getPdfPageImageUrl(url, 1400, 1) : "";

    if (pdfPageUrl && !fullImgFailed) {
      return (
        <div className="relative min-h-[240px] overflow-hidden rounded-xl border-2 border-ink bg-white/95">
          {!loaded && (
            <div className="flex min-h-[240px] items-center justify-center bg-lilac/40">
              <Loader label="Loading resume..." />
            </div>
          )}
          <img
            src={pdfPageUrl}
            alt={fileName}
            onLoad={() => setLoaded(true)}
            onError={() => {
              setFullImgFailed(true);
              setLoaded(false);
            }}
            className={`w-full object-contain ${loaded ? "block" : "hidden"}`}
          />
        </div>
      );
    }

    return (
      <div className="relative h-[520px] overflow-hidden rounded-xl border-2 border-ink bg-lilac/40 md:h-[680px]">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-lilac/40">
            <Loader label="Loading resume..." />
          </div>
        )}
        <iframe
          src={`${url}#view=FitH`}
          title={fileName}
          onLoad={() => setLoaded(true)}
          className="h-full w-full"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/30 bg-lilac/30 px-4 py-12 text-center">
      <span className="rounded-lg border-2 border-ink bg-sun px-3 py-1 font-display text-sm font-extrabold tracking-wider text-flame">
        {ext}
      </span>
      <p className="text-sm opacity-75">Inline preview is unavailable for .{ext.toLowerCase()} files. Use Open or Download above.</p>
    </div>
  );
}
