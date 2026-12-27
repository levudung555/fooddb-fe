import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { APP_CONFIG } from "@/config/constants";
import { Button } from "./Button";

export interface ImageUploadProps {
  label?: string;
  currentImageUrl?: string | null;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  error?: string;
  hint?: string;
}

const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ImageUpload({
  label = "Hình ảnh",
  currentImageUrl,
  selectedFile,
  onFileSelect,
  error,
  hint = "Hỗ trợ JPEG, PNG, WebP (tối đa 5 MB).",
}: ImageUploadProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      return;
    }

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setLocalError("Chỉ chấp nhận định dạng ảnh JPEG, PNG hoặc WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > APP_CONFIG.maxImageSizeBytes) {
      setLocalError("Dung lượng ảnh không được vượt quá 5 MB.");
      event.target.value = "";
      return;
    }

    setLocalError(null);
    onFileSelect(file);
  }

  function handleClearSelection() {
    setLocalError(null);
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const displayedPreview = previewUrl ?? currentImageUrl ?? null;
  const displayedError = error ?? localError ?? undefined;

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-ink">
        {label}
      </label>

      <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border bg-background/50 p-4 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface">
          {displayedPreview ? (
            <img
              src={displayedPreview}
              alt="Xem trước hình ảnh"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-8 w-8 text-secondary/60" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              {displayedPreview ? "Chọn ảnh khác" : "Tải ảnh lên"}
            </Button>

            {selectedFile ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 className="h-4 w-4 text-error" />}
                onClick={handleClearSelection}
                className="text-error hover:bg-red-50"
              >
                Bỏ ảnh đã chọn
              </Button>
            ) : null}
          </div>

          <p className="text-xs text-secondary">
            {selectedFile ? `Đã chọn: ${selectedFile.name}` : hint}
          </p>
        </div>
      </div>

      {displayedError ? (
        <p className="text-xs font-medium text-error" role="alert">
          {displayedError}
        </p>
      ) : null}
    </div>
  );
}
