import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Category } from "@/features/categories/types/category.types";
import { getErrorMessage } from "@/utils/getErrorMessage";
import type { Menu, MenuMutationPayload } from "../types/menu.types";

const menuFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tên món ăn không được để trống")
    .max(255, "Tên món ăn không được vượt quá 255 ký tự"),
  description: z.string().optional(),
  price: z.coerce
    .number({ invalid_type_error: "Giá bán phải là số hợp lệ" })
    .positive("Giá bán phải lớn hơn 0"),
  categoryId: z.coerce
    .number({ invalid_type_error: "Vui lòng chọn danh mục" })
    .int()
    .positive("Vui lòng chọn danh mục"),
});

type MenuFormValues = z.infer<typeof menuFormSchema>;

export interface MenuFormProps {
  initialData?: Menu | null;
  categories: Category[];
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onUploadImage: (imageFile: File) => Promise<string>;
  onSubmit: (payload: MenuMutationPayload) => Promise<void> | void;
}

export function MenuForm({
  initialData,
  categories,
  isSubmitting = false,
  errorMessage,
  onCancel,
  onUploadImage,
  onSubmit,
}: MenuFormProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MenuFormValues>({
    resolver: zodResolver(menuFormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      price: initialData?.price ?? 0,
      categoryId: initialData?.categoryId ?? categories[0]?.id ?? 0,
    },
  });
  useEffect(() => {
    reset({
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      price: initialData?.price ?? 0,
      categoryId: initialData?.categoryId ?? categories[0]?.id ?? 0,
    });
    setSelectedImage(null);
    setUploadError(null);
  }, [initialData, categories, reset]);

  async function handleFormSubmit(values: MenuFormValues) {
    setUploadError(null);
    try {
      const imageUrl = selectedImage
        ? await onUploadImage(selectedImage)
        : initialData?.imageUrl;
      await onSubmit({
        name: values.name.trim(),
        description: values.description?.trim() || undefined,
        price: values.price,
        categoryId: values.categoryId,
        imageUrl,
      });
    } catch (error) {
      if (selectedImage) {
        setUploadError(getErrorMessage(error, "Không tải được ảnh lên Cloudinary. Vui lòng thử lại."));
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-4"
      noValidate
    >
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-error"
        >
          {errorMessage}
        </div>
      ) : null}

      <Input
        label="Tên món ăn"
        placeholder="Ví dụ: Cơm tấm sườn bì chả"
        required
        error={errors.name?.message}
        {...register("name")}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="price"
          render={({ field }) => (
            <Input
              label="Giá bán (VNĐ)"
              type="text"
              inputMode="numeric"
              placeholder="Ví dụ: 28.000"
              required
              error={errors.price?.message}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value ? new Intl.NumberFormat("vi-VN").format(field.value) : ""}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "");
                field.onChange(digits ? Number(digits) : "");
              }}
            />
          )}
        />

        <Select
          label="Danh mục"
          required
          placeholder="Chọn danh mục"
          options={categories.map((category) => ({
            label: category.name,
            value: category.id,
          }))}
          error={errors.categoryId?.message}
          {...register("categoryId")}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="menu-description"
          className="block text-sm font-medium text-ink"
        >
          Mô tả món ăn
        </label>
        <textarea
          id="menu-description"
          rows={3}
          placeholder="Mô tả thành phần, hương vị..."
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          {...register("description")}
        />
      </div>

      <ImageUpload
        label="Ảnh món ăn"
        currentImageUrl={initialData?.imageUrl}
        selectedFile={selectedImage}
        onFileSelect={(file) => {
          setSelectedImage(file);
          setUploadError(null);
        }}
        error={uploadError ?? undefined}
        hint="Chọn JPEG, PNG hoặc WebP, tối đa 5 MB. Ảnh sẽ tải lên Cloudinary khi lưu món."
      />
      {initialData?.imageUrl && !selectedImage ? (
        <p className="-mt-2 text-xs text-secondary">
          Đang giữ ảnh hiện tại. Chọn ảnh khác để thay ảnh món ăn.
        </p>
      ) : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Hủy
        </Button>
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {isSubmitting ? "Đang lưu món và ảnh..." : initialData ? "Lưu thay đổi" : "Thêm món ăn"}
        </Button>
      </div>
    </form>
  );
}
