import { AutoSelect } from "@/components/AutoSelect";
import { provinciaNames } from "@/lib/catalog";
/** Selector de ámbito (España o una provincia) que funciona también sin JavaScript. */
export function ProvSelect({ value, all = "España", label = "Ámbito" }: { value: string; all?: string | null; label?: string }) {
  return (
    <div className="mb-4"><AutoSelect name="p" label={label} value={value}>
      {all ? <option value="">{all}</option> : null}
      {Object.entries(provinciaNames).filter(([c]) => c !== "00").sort((a, b) => a[1].localeCompare(b[1], "es")).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
    </AutoSelect></div>
  );
}
export const provParam = (p: unknown, dflt = "") => (typeof p === "string" && /^\d{2}$/.test(p) && provinciaNames[p] && p !== "00" ? p : dflt);
