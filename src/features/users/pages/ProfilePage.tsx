import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Shield,
  User as UserIcon,
  UserX,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { getErrorMessage } from "@/utils/getErrorMessage";
import {
  useAccountQuery,
  useDeactivateAccountMutation,
  useUpdateProfileMutation,
} from "../hooks/useUsers";

const profileInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Họ tên không được để trống")
    .max(255, "Họ tên không được vượt quá 255 ký tự"),
  phoneNumber: z
    .string()
    .trim()
    .min(1, "Số điện thoại không được để trống")
    .max(255, "Số điện thoại không được vượt quá 255 ký tự"),
  address: z
    .string()
    .trim()
    .min(1, "Địa chỉ không được để trống")
    .max(255, "Địa chỉ không được vượt quá 255 ký tự"),
});

type ProfileInfoValues = z.infer<typeof profileInfoSchema>;

const securitySchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Email không được để trống")
      .email("Email không hợp lệ")
      .max(255, "Email không được vượt quá 255 ký tự"),
    currentPassword: z
      .string()
      .min(1, "Cần nhập mật khẩu hiện tại để thay đổi email hoặc mật khẩu")
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Mật khẩu hiện tại không được vượt quá 72 byte",
      ),
    newPassword: z
      .string()
      .optional()
      .refine(
        (value) => !value || value.length >= 8,
        "Mật khẩu mới phải có ít nhất 8 ký tự",
      )
      .refine(
        (value) => !value || new TextEncoder().encode(value).length <= 72,
        "Mật khẩu mới không được vượt quá 72 byte UTF-8",
      ),
    confirmNewPassword: z.string().optional(),
  })
  .refine(
    (data) => !data.newPassword || data.newPassword === data.confirmNewPassword,
    {
      message: "Mật khẩu xác nhận không khớp",
      path: ["confirmNewPassword"],
    },
  );

type SecurityFormValues = z.infer<typeof securitySchema>;

export function ProfilePage() {
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [securityNotice, setSecurityNotice] = useState<string | null>(null);

  const accountQuery = useAccountQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const deactivateMutation = useDeactivateAccountMutation();

  const profileForm = useForm<ProfileInfoValues>({
    resolver: zodResolver(profileInfoSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
      address: "",
    },
  });

  const securityForm = useForm<SecurityFormValues>({
    resolver: zodResolver(securitySchema),
    defaultValues: {
      email: "",
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const account = accountQuery.data;

  useEffect(() => {
    if (!account) {
      return;
    }

    profileForm.reset({
      name: account.name ?? "",
      phoneNumber: account.phoneNumber ?? "",
      address: account.address ?? "",
    });
    securityForm.reset({
      email: account.email ?? "",
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    });
  }, [account, profileForm, securityForm]);

  if (accountQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <LoadingSpinner label="Đang tải thông tin tài khoản..." />
      </div>
    );
  }

  if (accountQuery.isError || !account) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <ErrorState
          message={getErrorMessage(
            accountQuery.error,
            "Không thể tải thông tin tài khoản.",
          )}
          onRetry={() => accountQuery.refetch()}
        />
      </div>
    );
  }

  async function handleSaveProfile(values: ProfileInfoValues) {
    if (!account) {
      return;
    }

    const nameChanged = values.name.trim() !== (account.name ?? "");
    const phoneChanged =
      values.phoneNumber.trim() !== (account.phoneNumber ?? "");
    const addressChanged = values.address.trim() !== (account.address ?? "");

    if (!nameChanged && !phoneChanged && !addressChanged && !selectedAvatar) {
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({
        name: nameChanged ? values.name : undefined,
        phoneNumber: phoneChanged ? values.phoneNumber : undefined,
        address: addressChanged ? values.address : undefined,
        imageFile: selectedAvatar,
      });
      setSelectedAvatar(null);
    } catch {
      // Lỗi đã được interceptor và form xử lý.
    }
  }

  async function handleSaveSecurity(values: SecurityFormValues) {
    if (!account) {
      return;
    }

    const normalizedEmail = values.email.trim().toLowerCase();
    const emailChanged = normalizedEmail !== account.email.toLowerCase();
    const hasNewPassword = Boolean(values.newPassword && values.newPassword.length > 0);

    if (!emailChanged && !hasNewPassword) {
      setSecurityNotice(
        "Vui lòng thay đổi email hoặc nhập mật khẩu mới trước khi lưu.",
      );
      return;
    }

    setSecurityNotice(null);

    try {
      await updateProfileMutation.mutateAsync({
        email: emailChanged ? normalizedEmail : undefined,
        password: hasNewPassword ? values.newPassword : undefined,
        currentPassword: values.currentPassword,
      });
      securityForm.setValue("currentPassword", "");
      securityForm.setValue("newPassword", "");
      securityForm.setValue("confirmNewPassword", "");
    } catch {
      // Lỗi đã được thông báo.
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
          Hồ sơ cá nhân
        </h1>
        <p className="mt-1.5 text-sm text-secondary">
          Quản lý thông tin liên hệ, ảnh đại diện và bảo mật tài khoản của bạn.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Cột trái: tóm tắt tài khoản */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <div className="flex flex-col items-center text-center">
              <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-primary-soft bg-primary-soft/50">
                {account.profileUrl ? (
                  <img
                    src={account.profileUrl}
                    alt={account.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-primary">
                    {account.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <h2 className="mt-4 text-lg font-bold text-ink">
                {account.name}
              </h2>
              <p className="mt-0.5 text-sm text-secondary">{account.email}</p>

              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {account.roles.map((roleName) => (
                  <Badge
                    key={roleName}
                    color={roleName === "ADMIN" ? "orange" : "blue"}
                  >
                    <Shield className="h-3 w-3" aria-hidden="true" />
                    {roleName}
                  </Badge>
                ))}
                <Badge color={account.isActive ? "green" : "red"}>
                  {account.isActive ? "Đang hoạt động" : "Đã vô hiệu hóa"}
                </Badge>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
              <div className="flex items-start gap-2.5 text-secondary">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{account.phoneNumber || "Chưa cập nhật số điện thoại"}</span>
              </div>
              <div className="flex items-start gap-2.5 text-secondary">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{account.address || "Chưa cập nhật địa chỉ"}</span>
              </div>
            </div>
          </div>

          {/* Khu vực vô hiệu hóa tài khoản */}
          <div className="rounded-2xl border border-red-200 bg-surface p-6 shadow-card">
            <h3 className="text-base font-bold text-ink">
              Vô hiệu hóa tài khoản
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-secondary">
              Khi vô hiệu hóa, tài khoản sẽ không thể đăng nhập và mọi phiên
              làm việc hiện tại sẽ bị chấm dứt. Dữ liệu đơn hàng lịch sử vẫn được
              bảo toàn.
            </p>
            <div className="mt-4">
              <Button
                variant="danger"
                size="sm"
                fullWidth
                leftIcon={<UserX className="h-4 w-4" />}
                onClick={() => setIsDeactivateOpen(true)}
              >
                Vô hiệu hóa tài khoản
              </Button>
            </div>
          </div>
        </aside>

        {/* Cột phải: form cập nhật hồ sơ & bảo mật */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <h3 className="text-lg font-bold text-ink">Thông tin cá nhân</h3>
            <p className="mt-1 text-sm text-secondary">
              Địa chỉ và số điện thoại này sẽ được dùng khi bạn đặt đơn hàng.
            </p>

            <form
              onSubmit={profileForm.handleSubmit(handleSaveProfile)}
              className="mt-5 space-y-4"
              noValidate
            >
              <ImageUpload
                label="Ảnh đại diện"
                currentImageUrl={account.profileUrl}
                selectedFile={selectedAvatar}
                onFileSelect={setSelectedAvatar}
              />

              <Input
                label="Họ và tên"
                required
                leftIcon={<UserIcon className="h-4 w-4" />}
                error={profileForm.formState.errors.name?.message}
                {...profileForm.register("name")}
              />

              <Input
                label="Số điện thoại"
                required
                leftIcon={<Phone className="h-4 w-4" />}
                error={profileForm.formState.errors.phoneNumber?.message}
                {...profileForm.register("phoneNumber")}
              />

              <Input
                label="Địa chỉ giao hàng"
                required
                leftIcon={<MapPin className="h-4 w-4" />}
                error={profileForm.formState.errors.address?.message}
                {...profileForm.register("address")}
              />

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={updateProfileMutation.isPending}
                >
                  Lưu thay đổi hồ sơ
                </Button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <h3 className="text-lg font-bold text-ink">
              Đổi email hoặc mật khẩu
            </h3>
            <p className="mt-1 text-sm text-secondary">
              Cần xác nhận mật khẩu hiện tại. Nếu thay đổi email, bạn sẽ cần
              đăng nhập lại bằng email mới.
            </p>

            {securityNotice ? (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                {securityNotice}
              </div>
            ) : null}

            <form
              onSubmit={securityForm.handleSubmit(handleSaveSecurity)}
              className="mt-5 space-y-4"
              noValidate
            >
              <Input
                label="Email"
                type="email"
                required
                leftIcon={<Mail className="h-4 w-4" />}
                error={securityForm.formState.errors.email?.message}
                {...securityForm.register("email")}
              />

              <Input
                label="Mật khẩu hiện tại"
                type={showCurrentPassword ? "text" : "password"}
                required
                leftIcon={<KeyRound className="h-4 w-4" />}
                error={securityForm.formState.errors.currentPassword?.message}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={
                      showCurrentPassword
                        ? "Ẩn mật khẩu hiện tại"
                        : "Hiện mật khẩu hiện tại"
                    }
                    className="rounded-md p-1.5 text-secondary hover:bg-slate-100 hover:text-ink"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                }
                {...securityForm.register("currentPassword")}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Mật khẩu mới (tùy chọn)"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Để trống nếu không đổi"
                  leftIcon={<KeyRound className="h-4 w-4" />}
                  error={securityForm.formState.errors.newPassword?.message}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword
                          ? "Ẩn mật khẩu mới"
                          : "Hiện mật khẩu mới"
                      }
                      className="rounded-md p-1.5 text-secondary hover:bg-slate-100 hover:text-ink"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  }
                  {...securityForm.register("newPassword")}
                />

                <Input
                  label="Xác nhận mật khẩu mới"
                  type="password"
                  placeholder="Nhập lại mật khẩu mới"
                  leftIcon={<KeyRound className="h-4 w-4" />}
                  error={
                    securityForm.formState.errors.confirmNewPassword?.message
                  }
                  {...securityForm.register("confirmNewPassword")}
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  variant="secondary"
                  isLoading={updateProfileMutation.isPending}
                >
                  Cập nhật bảo mật
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeactivateOpen}
        onClose={() => setIsDeactivateOpen(false)}
        onConfirm={() => deactivateMutation.mutate()}
        isLoading={deactivateMutation.isPending}
        title="Xác nhận vô hiệu hóa tài khoản"
        message="Bạn có chắc chắn muốn vô hiệu hóa tài khoản này? Sau khi xác nhận, bạn sẽ bị đăng xuất và không thể đăng nhập lại."
        confirmLabel="Vô hiệu hóa"
      />
    </div>
  );
}
