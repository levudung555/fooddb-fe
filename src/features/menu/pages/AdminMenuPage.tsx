import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { FoodImage } from "@/components/common/FoodImage";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useCategoriesQuery } from "@/features/categories/hooks/useCategories";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrency } from "@/utils/formatCurrency";
import { getErrorMessage, getHttpStatus } from "@/utils/getErrorMessage";
import { MenuForm } from "../components/MenuForm";
import {
  useCreateMenuMutation,
  useDeleteMenuMutation,
  useMenusQuery,
  useUpdateMenuMutation,
  useUploadMenuImageMutation,
} from "../hooks/useMenus";
import type { Menu, MenuMutationPayload } from "../types/menu.types";

export function AdminMenuPage() {
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [deletingMenu, setDeletingMenu] = useState<Menu | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const categoriesQuery = useCategoriesQuery();
  const menusQuery = useMenusQuery({
    categoryId: selectedCategoryId ? Number(selectedCategoryId) : undefined,
    search: debouncedSearch.trim() || undefined,
  });

  const createMutation = useCreateMenuMutation();
  const updateMutation = useUpdateMenuMutation();
  const deleteMutation = useDeleteMenuMutation();
  const uploadImageMutation = useUploadMenuImageMutation();

  const categories = categoriesQuery.data ?? [];
  const menus = menusQuery.data ?? [];

  const categoryNameMap = new Map<number, string>();
  for (const category of categories) {
    categoryNameMap.set(category.id, category.name);
  }

  const isMenuEndpointUnavailable =
    menusQuery.isError && getHttpStatus(menusQuery.error) === 404;

  function openCreateModal() {
    setEditingMenu(null);
    setIsModalOpen(true);
  }

  function openEditModal(item: Menu) {
    setEditingMenu(item);
    setIsModalOpen(true);
  }

  async function handleFormSubmit(payload: MenuMutationPayload) {
    try {
      if (editingMenu) {
        await updateMutation.mutateAsync({
          id: editingMenu.id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setIsModalOpen(false);
    } catch {
      // Lỗi được hiển thị qua inline error hoặc toast.
    }
  }

  async function handleUploadImage(imageFile: File) {
    const response = await uploadImageMutation.mutateAsync(imageFile);
    if (!response.data) {
      throw new Error("Cloudinary chưa trả về đường dẫn ảnh.");
    }
    return response.data;
  }

  const columns: DataTableColumn<Menu>[] = [
    {
      key: "image",
      header: "Hình ảnh",
      render: (item) => (
        <div className="h-12 w-16 overflow-hidden rounded-xl border border-border bg-background">
          <FoodImage src={item.imageUrl} alt={item.name} />
        </div>
      ),
    },
    {
      key: "name",
      header: "Tên món ăn",
      render: (item) => (
        <div>
          <p className="font-bold text-ink">{item.name}</p>
          {item.description ? (
            <p className="line-clamp-2 max-w-xs text-xs text-secondary">
              {item.description}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "category",
      header: "Danh mục",
      render: (item) => (
        <Badge color="neutral">
          {categoryNameMap.get(item.categoryId) ||
            `Danh mục #${item.categoryId}`}
        </Badge>
      ),
    },
    {
      key: "price",
      header: "Giá bán",
      render: (item) => (
        <span className="font-bold text-primary">
          {formatCurrency(item.price)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Thao tác",
      className: "text-right",
      render: (item) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Pencil className="h-3.5 w-3.5" />}
            onClick={() => openEditModal(item)}
          >
            Sửa
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5 text-error" />}
            onClick={() => setDeletingMenu(item)}
            className="text-error hover:border-red-300 hover:bg-red-50"
          >
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  const activeError = editingMenu
    ? updateMutation.isError
      ? getErrorMessage(updateMutation.error)
      : uploadImageMutation.isError
        ? getErrorMessage(uploadImageMutation.error)
        : null
    : createMutation.isError
      ? getErrorMessage(createMutation.error)
      : uploadImageMutation.isError
        ? getErrorMessage(uploadImageMutation.error)
        : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Quản lý thực đơn
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Quản lý danh sách món ăn, danh mục và giá bán.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
          disabled={isMenuEndpointUnavailable}
        >
          Thêm món ăn
        </Button>
      </div>

      {menusQuery.isError ? (
        <EndpointNotice
          title={
            isMenuEndpointUnavailable
              ? "Thực đơn tạm thời chưa khả dụng"
              : "Không thể tải danh sách món ăn"
          }
          description={
            isMenuEndpointUnavailable
              ? "Bạn có thể quản lý món ăn khi dịch vụ thực đơn hoạt động trở lại."
              : getErrorMessage(menusQuery.error)
          }
          onRetry={() => menusQuery.refetch()}
        />
      ) : (
        <>
          <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card sm:grid-cols-12">
            <div className="sm:col-span-7">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Tìm món ăn theo tên..."
              />
            </div>
            <div className="sm:col-span-5">
              <Select
                aria-label="Lọc theo danh mục"
                value={selectedCategoryId}
                onChange={(event) => setSelectedCategoryId(event.target.value)}
                options={[
                  { label: "Tất cả danh mục", value: "" },
                  ...categories.map((category) => ({
                    label: category.name,
                    value: category.id,
                  })),
                ]}
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={menus}
            rowKey={(item) => item.id}
            isLoading={menusQuery.isLoading}
            emptyTitle="Chưa có món ăn phù hợp"
          />
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMenu ? "Chỉnh sửa món ăn" : "Thêm món ăn mới"}
        size="lg"
      >
        <MenuForm
          initialData={editingMenu}
          categories={categories}
          isSubmitting={createMutation.isPending || updateMutation.isPending || uploadImageMutation.isPending}
          errorMessage={activeError}
          onCancel={() => setIsModalOpen(false)}
          onUploadImage={handleUploadImage}
          onSubmit={handleFormSubmit}
        />
      </Modal>

      <ConfirmDialog
        isOpen={deletingMenu !== null}
        onClose={() => setDeletingMenu(null)}
        onConfirm={() => {
          if (!deletingMenu) {
            return;
          }
          deleteMutation.mutate(deletingMenu.id, {
            onSuccess: () => setDeletingMenu(null),
          });
        }}
        isLoading={deleteMutation.isPending}
        title="Xác nhận xóa món ăn"
        message={`Bạn có chắc chắn muốn xóa món "${deletingMenu?.name ?? ""}" khỏi thực đơn?`}
        confirmLabel="Xóa món"
      />
    </div>
  );
}
