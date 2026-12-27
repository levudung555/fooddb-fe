import { useState } from "react";
import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { ErrorState } from "@/components/ui/ErrorState";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import type { User } from "@/features/auth/types/auth.types";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { useAllUsersQuery } from "../hooks/useUsers";

export function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const usersQuery = useAllUsersQuery();
  const users = usersQuery.data ?? [];

  const availableRoles = Array.from(
    new Set(users.flatMap((user) => user.roles ?? [])),
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      user.name.toLowerCase().includes(normalizedSearch) ||
      user.email.toLowerCase().includes(normalizedSearch) ||
      (user.phoneNumber ?? "").toLowerCase().includes(normalizedSearch);

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && user.isActive) ||
      (statusFilter === "INACTIVE" && !user.isActive);

    const matchesRole =
      roleFilter === "ALL" || user.roles?.includes(roleFilter);

    return matchesSearch && matchesStatus && matchesRole;
  });

  const columns: DataTableColumn<User>[] = [
    {
      key: "id",
      header: "ID",
      render: (user) => <span className="font-bold text-ink">#{user.id}</span>,
    },
    {
      key: "avatar",
      header: "Ảnh đại diện",
      render: (user) => (
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-border bg-primary-soft text-sm font-bold text-primary">
          {user.profileUrl ? (
            <img
              src={user.profileUrl}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            user.name.charAt(0).toUpperCase()
          )}
        </div>
      ),
    },
    {
      key: "name",
      header: "Họ tên",
      render: (user) => <span className="font-semibold text-ink">{user.name}</span>,
    },
    {
      key: "email",
      header: "Email",
      render: (user) => <span className="text-secondary">{user.email}</span>,
    },
    {
      key: "phoneNumber",
      header: "Số điện thoại",
      render: (user) => (
        <span className="text-secondary">
          {user.phoneNumber || "Chưa cập nhật"}
        </span>
      ),
    },
    {
      key: "roles",
      header: "Vai trò",
      render: (user) => (
        <div className="flex flex-wrap gap-1">
          {(user.roles ?? []).map((roleName) => (
            <Badge
              key={roleName}
              color={roleName === "ADMIN" ? "orange" : "blue"}
            >
              <Shield className="h-3 w-3" aria-hidden="true" />
              {roleName}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "isActive",
      header: "Trạng thái",
      render: (user) => (
        <Badge color={user.isActive ? "green" : "red"}>
          {user.isActive ? "Hoạt động" : "Đã vô hiệu hóa"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">
          Quản lý người dùng
        </h1>
        <p className="mt-1 text-sm text-secondary">
          Xem thông tin tài khoản và vai trò. Tính năng khóa và phân quyền hiện chưa khả dụng.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card sm:grid-cols-12">
        <div className="sm:col-span-6">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm theo tên, email, số điện thoại..."
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Lọc theo vai trò"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            options={[
              { label: "Tất cả vai trò", value: "ALL" },
              ...availableRoles.map((roleName) => ({
                label: roleName,
                value: roleName,
              })),
            ]}
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={[
              { label: "Tất cả trạng thái", value: "ALL" },
              { label: "Đang hoạt động", value: "ACTIVE" },
              { label: "Đã vô hiệu hóa", value: "INACTIVE" },
            ]}
          />
        </div>
      </div>

      {usersQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            usersQuery.error,
            "Không thể tải danh sách người dùng.",
          )}
          onRetry={() => usersQuery.refetch()}
        />
      ) : (
        <DataTable
          columns={columns}
          data={filteredUsers}
          rowKey={(user) => user.id}
          isLoading={usersQuery.isLoading}
          emptyTitle="Không tìm thấy người dùng phù hợp"
          emptyDescription="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc."
        />
      )}
    </div>
  );
}
