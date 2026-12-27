import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { getErrorMessage } from "@/utils/getErrorMessage";
import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  useRolesQuery,
  useUpdateRoleMutation,
} from "../hooks/useRoles";
import type { Role } from "../types/role.types";

const PROTECTED_ROLES = new Set(["USER", "ADMIN"]);

const roleFormSchema = z.object({
  role: z
    .string()
    .trim()
    .min(1, "Tên vai trò không được để trống")
    .max(255, "Tên vai trò không được vượt quá 255 ký tự"),
});

type RoleFormValues = z.infer<typeof roleFormSchema>;

export function AdminRolesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);

  const rolesQuery = useRolesQuery();
  const createRoleMutation = useCreateRoleMutation();
  const updateRoleMutation = useUpdateRoleMutation();
  const deleteRoleMutation = useDeleteRoleMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: { role: "" },
  });

  useEffect(() => {
    if (isModalOpen) {
      reset({ role: editingRole?.role ?? "" });
    }
  }, [isModalOpen, editingRole, reset]);

  function openCreateModal() {
    setEditingRole(null);
    setIsModalOpen(true);
  }

  function openEditModal(role: Role) {
    setEditingRole(role);
    setIsModalOpen(true);
  }

  async function onSubmit(values: RoleFormValues) {
    try {
      if (editingRole) {
        await updateRoleMutation.mutateAsync({
          id: editingRole.id,
          role: values.role.trim(),
        });
      } else {
        await createRoleMutation.mutateAsync({
          role: values.role.trim(),
        });
      }
      setIsModalOpen(false);
    } catch {
      // Lỗi được hiển thị qua interceptor / inline alert.
    }
  }

  const columns: DataTableColumn<Role>[] = [
    {
      key: "id",
      header: "ID",
      render: (role) => <span className="font-bold text-ink">#{role.id}</span>,
    },
    {
      key: "role",
      header: "Tên vai trò",
      render: (role) => {
        const isProtected = PROTECTED_ROLES.has(role.role);
        return (
          <div className="flex items-center gap-2">
            <Badge color={role.role === "ADMIN" ? "orange" : "blue"}>
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {role.role}
            </Badge>
            {isProtected ? (
              <span className="inline-flex items-center gap-1 text-xs text-secondary">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Mặc định (được bảo vệ)
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "Thao tác",
      className: "text-right",
      render: (role) => {
        const isProtected = PROTECTED_ROLES.has(role.role);
        return (
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isProtected}
              title={
                isProtected
                  ? "Không được chỉnh sửa vai trò mặc định USER hoặc ADMIN"
                  : "Chỉnh sửa vai trò"
              }
              leftIcon={<Pencil className="h-3.5 w-3.5" />}
              onClick={() => openEditModal(role)}
            >
              Sửa
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={isProtected}
              title={
                isProtected
                  ? "Không được xóa vai trò mặc định USER hoặc ADMIN"
                  : "Xóa vai trò"
              }
              leftIcon={<Trash2 className="h-3.5 w-3.5 text-error" />}
              onClick={() => setDeletingRole(role)}
              className="text-error hover:border-red-300 hover:bg-red-50"
            >
              Xóa
            </Button>
          </div>
        );
      },
    },
  ];

  const activeError = editingRole
    ? updateRoleMutation.error
    : createRoleMutation.error;
  const hasMutationError = editingRole
    ? updateRoleMutation.isError
    : createRoleMutation.isError;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Quản lý vai trò</h1>
          <p className="mt-1 text-sm text-secondary">
            Vai trò mặc định USER và ADMIN được bảo vệ, không thể sửa tên hoặc
            xóa. Tên vai trò sẽ được chuẩn hóa chữ in hoa ở máy chủ.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
        >
          Thêm vai trò
        </Button>
      </div>

      {rolesQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            rolesQuery.error,
            "Không thể tải danh sách vai trò.",
          )}
          onRetry={() => rolesQuery.refetch()}
        />
      ) : (
        <DataTable
          columns={columns}
          data={rolesQuery.data ?? []}
          rowKey={(role) => role.id}
          isLoading={rolesQuery.isLoading}
          emptyTitle="Chưa có vai trò nào"
        />
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRole ? "Cập nhật vai trò" : "Thêm vai trò mới"}
        size="sm"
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
            label="Tên vai trò"
            placeholder="Ví dụ: STAFF, MANAGER"
            required
            error={errors.role?.message}
            {...register("role")}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={
                createRoleMutation.isPending || updateRoleMutation.isPending
              }
            >
              {editingRole ? "Cập nhật" : "Thêm mới"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deletingRole !== null}
        onClose={() => setDeletingRole(null)}
        onConfirm={() => {
          if (!deletingRole) {
            return;
          }
          deleteRoleMutation.mutate(deletingRole.id, {
            onSuccess: () => setDeletingRole(null),
          });
        }}
        isLoading={deleteRoleMutation.isPending}
        title="Xác nhận xóa vai trò"
        message={`Bạn có chắc chắn muốn xóa vai trò "${deletingRole?.role ?? ""}"? Vai trò đang được gán cho tài khoản sẽ không thể xóa.`}
        confirmLabel="Xóa vai trò"
      />
    </div>
  );
}
