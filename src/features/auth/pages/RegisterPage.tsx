import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Lock, Mail, MapPin, Phone, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthStore } from "@/stores/authStore";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { useAuthActions } from "../hooks/useAuth";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Họ tên không được để trống")
      .max(255, "Họ tên không được vượt quá 255 ký tự"),
    email: z
      .string()
      .trim()
      .min(1, "Email không được để trống")
      .email("Email không hợp lệ")
      .max(255, "Email không được vượt quá 255 ký tự"),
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
    password: z
      .string()
      .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Mật khẩu không được vượt quá 72 byte UTF-8",
      ),
    confirmPassword: z
      .string()
      .min(1, "Vui lòng nhập lại mật khẩu"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { registerMutation } = useAuthActions();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      address: "",
      password: "",
      confirmPassword: "",
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(values: RegisterFormValues) {
    try {
      // Chỉ gửi đúng các trường Backend yêu cầu; confirmPassword chỉ kiểm tra ở Frontend.
      await registerMutation.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber.trim(),
        address: values.address.trim(),
        password: values.password,
      });
    } catch {
      // Lỗi đã được hiển thị qua thông báo bên dưới form.
    }
  }

  const submitError = registerMutation.isError
    ? getErrorMessage(registerMutation.error, "Đăng ký tài khoản thất bại.")
    : null;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-ink">Tạo tài khoản mới</h2>
        <p className="mt-1.5 text-sm text-secondary">
          Đăng ký tài khoản khách hàng Bếp Ngon để đặt món và theo dõi đơn hàng.
        </p>
      </div>

      {submitError ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-error"
        >
          {submitError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Họ và tên"
          type="text"
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          required
          leftIcon={<UserIcon className="h-4 w-4" />}
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="nhapemail@example.com"
          required
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Số điện thoại"
          type="tel"
          autoComplete="tel"
          placeholder="0912345678"
          required
          leftIcon={<Phone className="h-4 w-4" />}
          error={errors.phoneNumber?.message}
          {...register("phoneNumber")}
        />

        <Input
          label="Địa chỉ giao hàng"
          type="text"
          autoComplete="street-address"
          placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
          required
          leftIcon={<MapPin className="h-4 w-4" />}
          error={errors.address?.message}
          {...register("address")}
        />

        <Input
          label="Mật khẩu"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Tối thiểu 8 ký tự"
          hint="Mật khẩu từ 8 ký tự và không vượt quá 72 byte."
          required
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              className="rounded-md p-1.5 text-secondary transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
          {...register("password")}
        />

        <Input
          label="Xác nhận mật khẩu"
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          required
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? "Ẩn mật khẩu xác nhận"
                  : "Hiện mật khẩu xác nhận"
              }
              className="rounded-md p-1.5 text-secondary transition-colors hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
          {...register("confirmPassword")}
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={registerMutation.isPending}
          >
            Đăng ký tài khoản
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-sm text-secondary">
        Đã có tài khoản?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary hover:text-primary-hover hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
