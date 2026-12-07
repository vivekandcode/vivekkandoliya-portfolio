import { ColorSettings } from "../../components/ColorSettings";

export function ColorsPage() {
  return (
    <div className="grid gap-4">
      <h2 className="font-display text-2xl font-extrabold">Section Colors</h2>
      <ColorSettings />
    </div>
  );
}
