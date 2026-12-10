import { useRef, useState } from "react";
import { uploadMany, UploadedAsset } from "@/lib/uploadMedia";
import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Props {
  kind?: string;
  ownerType?: string | null;
  ownerId?: string | null;
  multiple?: boolean;
  accept?: string;
  /** Called with an array of public URLs after upload succeeds */
  onUploaded?: (urls: string[], assets: UploadedAsset[]) => void;
  /** Optional label */
  label?: string;
  /** Show recently uploaded thumbs */
  showPreview?: boolean;
}

export function MediaUploader({
  kind = "misc",
  ownerType = null,
  ownerId = null,
  multiple = true,
  accept = "image/*,video/*",
  onUploaded,
  label = "Upload from device",
  showPreview = true,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [recent, setRecent] = useState<UploadedAsset[]>([]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setProgress({ done: 0, total: files.length });
    try {
      const arr = Array.from(files);
      const out = await uploadMany(arr, {
        kind,
        ownerType,
        ownerId,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      setRecent((r) => [...out, ...r]);
      onUploaded?.(out.map((a) => a.url), out);
      toast({ title: `Uploaded ${out.length} file${out.length === 1 ? "" : "s"}` });
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeRecent = (id: string) => setRecent((r) => r.filter((a) => a.id !== id));

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="border-2 border-dashed border-border rounded-md p-4 flex items-center justify-between gap-3 bg-background"
      >
        <div className="flex items-center gap-3">
          <Upload className="h-5 w-5 text-muted-foreground" />
          <div className="text-sm">
            <div className="font-medium">{label}</div>
            <div className="text-xs text-muted-foreground">
              Drag &amp; drop or click — multiple files supported
            </div>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          {busy ? `Uploading ${progress.done}/${progress.total}` : "Choose files"}
        </Button>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {showPreview && recent.length > 0 && (
        <div className="grid grid-cols-4 md:grid-cols-6 gap-2 mt-3">
          {recent.map((a) => (
            <div key={a.id} className="relative aspect-square border rounded overflow-hidden">
              <img src={a.url} className="w-full h-full object-cover" alt="" />
              <button
                type="button"
                onClick={() => removeRecent(a.id)}
                className="absolute top-1 right-1 p-0.5 bg-background/90 rounded"
                title="Remove from list (does not delete file)"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
