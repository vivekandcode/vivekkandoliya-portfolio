import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { img } from "../../lib/cloudinary";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";
import type { GalleryItem } from "../../types";

export function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<GalleryItem>("gallery").then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of files) {
        await api.create<GalleryItem>("gallery", { publicId: await api.uploadImage(file), caption: "" });
      }
      await load();
    } finally { setBusy(false); }
  };

  return (
    <div className="grid gap-4">
      <h2 className="font-display text-2xl font-extrabold">Gallery</h2>
      <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => upload(e.target.files)} />
      {loading ? <Loader label="Loading gallery..." /> : (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((g) => (
          <div key={g._id} className="grid gap-1">
            <img src={img(g.publicId, 300)} alt="" className="aspect-square w-full rounded-lg object-cover" />
            <Button type="button" onClick={async () => { await api.remove("gallery", g._id!); load(); }}>Delete</Button>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
