import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import { getErrorMessage, getHttpStatus } from "@/utils/getErrorMessage";
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "../hooks/useCategories";
import type { Category } from "../types/category.types";

const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tên danh mục không được để trống")
    .max(255, "Tên danh mục không được vượt quá 255 ký tự"),
  description: z
    .string()
    .max(500, "Mô tả không được vượt quá 500 ký tự")
    .optional(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export function AdminCategoriesPage() {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );

  const categoriesQuery = useCategoriesQuery();
  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation();
  const deleteMutation = useDeleteCategoryMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => {
    if (isModalOpen) {
      reset({
        name: editingCategory?.name ?? "",
        description: editingCategory?.description ?? "",
      });
    }
  }, [isModalOpen, editingCategory, reset]);

  const categories = categoriesQuery.data ?? [];
  const normalizedSearch = search.trim().toLowerCase();
  const filteredCategories = categories.filter(
    (category) =>
      normalizedSearch.length === 0 ||
      category.name.toLowerCase().includes(normalizedSearch) ||
      (category.description ?? "").toLowerCase().includes(normalizedSearch),
  );

  const isEndpointUnavailable =
    categoriesQuery.isError && getHttpStatus(categoriesQuery.error) === 404;

  function openCreateModal() {
    setEditingCategory(null);
    setIsModalOpen(true);
  }

  function openEditModal(category: Category) {
    setEditingCategory(category);
    setIsModalOpen(true);
  }

  async function onSubmit(values: CategoryFormValues) {
    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({
          id: editingCategory.id,
          name: values.name.trim(),
          description: values.description?.trim() || undefined,
        });
      } else {
        await createMutation.mutateAsync({
          name: values.name.trim(),
          description: values.description?.trim() || undefined,
        });
      }
      setIsModalOpen(false);
    } catch {
      // Lỗi đã được xử lý qua toast / inline alert.
    }
  }

  const columns: DataTableColumn<Category>[] = [
    {
      key: "id",
      header: "ID",
      render: (category) => (
        <span className="font-bold text-ink">#{category.id}</span>
      ),
    },
    {
      key: "name",
      header: "Tên danh mục",
      render: (category) => (
        <span className="font-semibold text-ink">{category.name}</span>
      ),
    },
    {
      key: "description",
      header: "Mô tả",
      render: (category) => (
        <span className="text-secondary">
          {category.description || "Không có mô tả"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Thao tác",
      className: "text-right",
      render: (category) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Pencil className="h-3.5 w-3.5" />}
            onClick={() => openEditModal(category)}
          >
            Sửa
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5 text-error" />}
            onClick={() => setDeletingCategory(category)}
            className="text-error hover:border-red-300 hover:bg-red-50"
          >
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  const activeError = editingCategory
    ? updateMutation.error
    : createMutation.error;
  const hasMutationError = editingCategory
    ? updateMutation.isError
    : createMutation.isError;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Quản lý danh mục
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Thêm, chỉnh sửa và quản lý các danh mục món ăn trên hệ thống.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
          disabled={isEndpointUnavailable}
        >
          Thêm danh mục
        </Button>
      </div>

      {categoriesQuery.isError ? (
        <EndpointNotice
          title={
            isEndpointUnavailable
              ? "Danh mục tạm thời chưa khả dụng"
              : "Không thể tải danh sách danh mục"
          }
          description={
            isEndpointUnavailable
              ? "Bạn có thể quản lý danh mục khi dịch vụ hoạt động trở lại."
              : getErrorMessage(categoriesQuery.error)
          }
          onRetry={() => categoriesQuery.refetch()}
        />
      ) : (
        <>
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Tìm danh mục theo tên hoặc mô tả..."
              className="max-w-md"
            />
          </div>

          <DataTable
            columns={columns}
            data={filteredCategories}
            rowKey={(category) => category.id}
            isLoading={categoriesQuery.isLoading}
            emptyTitle="Chưa có danh mục phù hợp"
          />
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? "Cập nhật danh mục" : "Thêm danh mục mới"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {hasMutationError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-error"
            >
              {getErrorMessage(activeError, "Thao tác không thành công.")}
            </div>
          ) : null}

          <Input
            label="Tên danh mục"
            placeholder="Ví dụ: Cơm văn phòng, Món nước"
            required
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="category-description"
              className="block text-sm font-medium text-ink"
            >
              Mô tả
            </label>
            <textarea
              id="category-description"
              rows={3}
              placeholder="Mô tả ngắn gọn về danh mục..."
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-xs font-medium text-error" role="alert">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {editingCategory ? "Cập nhật" : "Thêm danh mục"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deletingCategory !== null}
        onClose={() => setDeletingCategory(null)}
        onConfirm={() => {
          if (!deletingCategory) {
            return;
          }
          deleteMutation.mutate(deletingCategory.id, {
            onSuccess: () => setDeletingCategory(null),
          });
        }}
        isLoading={deleteMutation.isPending}
        title="Xác nhận xóa danh mục"
        message={`Bạn có chắc chắn muốn xóa danh mục "${deletingCategory?.name ?? ""}"? Danh mục đang chứa món ăn sẽ không thể xóa.`}
        confirmLabel="Xóa danh mục"
      />
    </div>
  );
}
