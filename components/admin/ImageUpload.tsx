"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUpload({
  imageUrl,
  newFile,
  onFileChange,
  onRemoveSaved,
  progress = 0,
  uploading = false,
  error = null,
  disabled = false,
}: {
  imageUrl?: string;
  newFile: File | null;
  onFileChange: (file: File | null) => void;
  onRemoveSaved?: () => void;
  progress?: number;
  uploading?: boolean;
  error?: string | null;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    if (!newFile) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(newFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [newFile]);

  const accept = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      setLocalError("Only JPEG, PNG or WebP images are allowed.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError("Image is larger than 5 MB.");
      return;
    }
    setLocalError(null);
    onFileChange(file);
  };

  const shown = preview || imageUrl || "";
  const message = localError || error;

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
        disabled={disabled || uploading}
      />
      {shown ? (
        <div className="group relative h-44 overflow-hidden rounded-xl border border-forest-950/8 bg-sand-100">
          <Image
            src={shown}
            alt="Room image preview"
            fill
            sizes="(max-width: 640px) 100vw, 576px"
            className="object-cover"
            unoptimized={shown.startsWith("blob:") || shown.startsWith("data:")}
          />
          {uploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-forest-950/60 text-xs font-semibold text-white">
              <Loader2 className="size-5 animate-spin" />
              Uploading {progress}%
            </div>
          )}
          {!uploading && !disabled && (
            <div className="absolute top-2 right-2 flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-8"
                onClick={() => inputRef.current?.click()}
              >
                <Upload className="size-3.5" />
                Replace
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="destructive"
                aria-label="Remove image"
                onClick={() => {
                  if (newFile) onFileChange(null);
                  else onRemoveSaved?.();
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            accept(e.dataTransfer.files?.[0]);
          }}
          className={`flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            drag
              ? "border-forest-500 bg-forest-50"
              : "border-forest-950/15 bg-sand-50 hover:border-forest-500/50"
          }`}
        >
          <span className="grid size-10 place-items-center rounded-full bg-white text-forest-700 shadow-sm">
            <ImageIcon className="size-5" />
          </span>
          <span className="text-sm font-semibold text-forest-950">
            Drag and drop an image, or click to choose
          </span>
          <span className="text-xs text-ink-500">
            JPEG, PNG or WebP · up to 5 MB
          </span>
        </button>
      )}
      {uploading && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-200">
          <div
            className="h-full rounded-full bg-forest-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {message && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
