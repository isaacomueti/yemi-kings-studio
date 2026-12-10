import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CROSS_TARGETS, CrossTarget } from "@/lib/crossPost";

interface Props {
  value: CrossTarget[];
  onChange: (v: CrossTarget[]) => void;
  exclude?: CrossTarget;
  disabled?: boolean;
}

export function CrossPostPicker({ value, onChange, exclude, disabled }: Props) {
  const opts = CROSS_TARGETS.filter((t) => t.key !== exclude);
  const toggle = (k: CrossTarget) =>
    onChange(value.includes(k) ? value.filter((v) => v !== k) : [...value, k]);
  return (
    <div className="border border-white/10 rounded p-3 space-y-2">
      <Label className="text-xs uppercase tracking-wider text-white/70">
        Also create an independent copy in
      </Label>
      <p className="text-[11px] text-muted-foreground">
        On save, a separate, fully editable copy is created in each section you tick. Editing one
        never touches the others.
      </p>
      <div className="grid grid-cols-2 gap-2 pt-1">
        {opts.map((t) => (
          <label
            key={t.key}
            className={`flex items-center gap-2 text-sm ${
              disabled ? "opacity-50 pointer-events-none" : "cursor-pointer"
            }`}
          >
            <Checkbox
              checked={value.includes(t.key)}
              onCheckedChange={() => toggle(t.key)}
            />
            {t.label}
          </label>
        ))}
      </div>
      {disabled && (
        <p className="text-[11px] text-muted-foreground italic">
          Cross-posting is only available when creating a new entry.
        </p>
      )}
    </div>
  );
}
