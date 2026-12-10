import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Underline } from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import Youtube from "@tiptap/extension-youtube";
import { useEffect, useRef, useState } from "react";
import {
  Bold, Italic, Underline as U, Heading1, Heading2, Heading3, Heading4,
  List, ListOrdered, Quote, Minus, Link as LinkIcon, Image as ImageIcon,
  AlignLeft, AlignCenter, AlignRight, Youtube as YT, Images as ImagesIcon,
} from "lucide-react";
import { uploadMany } from "@/lib/uploadMedia";
import { MediaLibraryPicker } from "@/pages/admin/MediaLibraryPicker";
import { toast } from "@/hooks/use-toast";
import { Video } from "./VideoNode";

interface Props {
  value: any;
  onChange: (json: any) => void;
  placeholder?: string;
  minHeight?: number;
}

export function RichTextEditor({ value, onChange, placeholder = "Start writing…", minHeight = 240 }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Image.configure({ inline: false }),
      Video,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
      Youtube.configure({ width: 640, height: 360, nocookie: true }),
    ],
    content: value || "",
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });

  const initialized = useRef(false);
  useEffect(() => {
    if (!editor || initialized.current) return;
    if (value) editor.commands.setContent(value);
    initialized.current = true;
  }, [editor, value]);

  const fileInput = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (!editor) return null;

  const insertImages = (urls: string[]) => {
    urls.forEach((src) => {
      if (src) editor.chain().focus().setImage({ src, alt: "" }).run();
    });
  };

  const insertAssets = (assets: { url: string; mime_type?: string | null }[]) => {
    assets.forEach((a) => {
      if (!a.url) return;
      const isVideo = (a.mime_type || "").startsWith("video/") || /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(a.url);
      if (isVideo) {
        (editor.chain().focus() as any).insertContent({ type: "video", attrs: { src: a.url } }).run();
      } else {
        editor.chain().focus().setImage({ src: a.url, alt: "" }).run();
      }
    });
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const out = await uploadMany(Array.from(files), { kind: "editor" });
      insertAssets(out.map((a) => ({ url: a.url, mime_type: a.mime_type })));
      toast({ title: `Inserted ${out.length} file${out.length === 1 ? "" : "s"}` });
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const insertYouTube = () => {
    const url = prompt("YouTube URL");
    if (url) editor.chain().focus().setYoutubeVideo({ src: url }).run();
  };
  const insertLink = () => {
    const url = prompt("URL");
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const Btn = ({ active, onClick, children, title, disabled }: any) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`p-1.5 rounded hover:bg-muted disabled:opacity-50 ${active ? "bg-muted text-primary" : "text-foreground"}`}
    >
      {children}
    </button>
  );

  return (
    <div className="border border-border rounded-md bg-background">
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-1 border-b border-border p-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 rounded-t-md">
        <Btn title="H1" active={editor.isActive("heading", { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}><Heading1 className="h-4 w-4" /></Btn>
        <Btn title="H2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className="h-4 w-4" /></Btn>
        <Btn title="H3" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 className="h-4 w-4" /></Btn>
        <Btn title="H4" active={editor.isActive("heading", { level: 4 })} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}><Heading4 className="h-4 w-4" /></Btn>
        <span className="w-px h-5 bg-border mx-1" />
        <Btn title="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className="h-4 w-4" /></Btn>
        <Btn title="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className="h-4 w-4" /></Btn>
        <Btn title="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}><U className="h-4 w-4" /></Btn>
        <input
          type="color"
          title="Color"
          onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
          className="w-6 h-6 rounded cursor-pointer border border-border"
        />
        <span className="w-px h-5 bg-border mx-1" />
        <Btn title="Bullets" onClick={() => editor.chain().focus().toggleBulletList().run()}><List className="h-4 w-4" /></Btn>
        <Btn title="Numbered" onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className="h-4 w-4" /></Btn>
        <Btn title="Quote" onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote className="h-4 w-4" /></Btn>
        <Btn title="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus className="h-4 w-4" /></Btn>
        <span className="w-px h-5 bg-border mx-1" />
        <Btn title="Align left" onClick={() => editor.chain().focus().setTextAlign("left").run()}><AlignLeft className="h-4 w-4" /></Btn>
        <Btn title="Align center" onClick={() => editor.chain().focus().setTextAlign("center").run()}><AlignCenter className="h-4 w-4" /></Btn>
        <Btn title="Align right" onClick={() => editor.chain().focus().setTextAlign("right").run()}><AlignRight className="h-4 w-4" /></Btn>
        <span className="w-px h-5 bg-border mx-1" />
        <Btn title="Link" onClick={insertLink}><LinkIcon className="h-4 w-4" /></Btn>
        <Btn title="Upload images or video" disabled={uploading} onClick={() => fileInput.current?.click()}><ImageIcon className="h-4 w-4" /></Btn>
        <Btn title="Insert from library (multi)" onClick={() => setLibraryOpen(true)}><ImagesIcon className="h-4 w-4" /></Btn>
        <Btn title="YouTube" onClick={insertYouTube}><YT className="h-4 w-4" /></Btn>
        <input
          ref={fileInput}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
      </div>
      <EditorContent
        editor={editor}
        className="prose prose-sm dark:prose-invert max-w-none p-3 focus:outline-none"
        style={{ minHeight }}
      />
      <MediaLibraryPicker
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onSelect={(urls) => insertImages(urls)}
      />
    </div>
  );
}

/** Read-only renderer */
export function RichTextRenderer({ value, className }: { value: any; className?: string }) {
  const editor = useEditor({
    editable: false,
    extensions: [
      StarterKit, Underline, TextStyle, Color,
      Image.configure({ inline: false }),
      Video,
      Link.configure({ openOnClick: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Youtube.configure({ width: 640, height: 360, nocookie: true }),
    ],
    content: value || "",
  });
  useEffect(() => {
    if (editor && value) editor.commands.setContent(value);
  }, [editor, value]);
  if (!editor) return null;
  return <EditorContent editor={editor} className={className} />;
}
