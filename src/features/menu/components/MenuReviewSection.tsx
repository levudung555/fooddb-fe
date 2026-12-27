import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Star } from "lucide-react";
import { EndpointNotice } from "@/components/common/EndpointNotice";
import { EmptyState } from "@/components/ui/EmptyState";
import { useMyOrdersQuery } from "@/features/orders/hooks/useOrders";
import type { Order } from "@/features/orders/types/order.types";
import { useAuthStore } from "@/stores/authStore";
import { formatDateTime } from "@/utils/formatDate";
import { useCreateReviewMutation, useMenuReviewsQuery } from "../hooks/useReviews";

export function MenuReviewSection({ menuId, order }: { menuId: number; order?: Order }) {
  const authenticated = useAuthStore((state) => state.isAuthenticated);
  const reviewsQuery = useMenuReviewsQuery(menuId);
  const ordersQuery = useMyOrdersQuery(authenticated && !order);
  const mutation = useCreateReviewMutation(menuId);
  const [orderId, setOrderId] = useState(order ? String(order.id) : "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const reviews = reviewsQuery.reviews.data ?? [];
  const candidateOrders = order ? [order] : (ordersQuery.data ?? []);
  const eligibleOrders = candidateOrders.filter(
    (order) => order.orderStatus === "DELIVERED" &&
      order.orderItems.some((item) => item.menuId === menuId) &&
      !reviews.some((review) => review.orderId === order.id),
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!orderId) return;
    mutation.mutate({
      orderId: Number(orderId), menuId, rating, comment: comment.trim() || undefined,
    });
  }

  return (
    <section className="mt-10 rounded-2xl border border-border bg-white p-5 shadow-card sm:p-8">
      <h2 className="text-xl font-extrabold">Đánh giá món ăn</h2>
      {!reviewsQuery.rating.isError && !reviewsQuery.rating.isLoading && (
        <p className="mt-1 flex items-center gap-1.5 text-sm text-secondary">
          <Star size={16} className="fill-amber-400 text-amber-500" aria-hidden="true" />
          {Number(reviewsQuery.rating.data ?? 0).toFixed(1)} / 10 · {reviews.length} đánh giá
        </p>
      )}
      {reviewsQuery.reviews.isLoading ? (
        <p role="status" className="mt-4 text-sm text-secondary">Đang tải đánh giá...</p>
      ) : reviewsQuery.reviews.isError ? (
        <EndpointNotice title="Chưa tải được đánh giá" description="Bạn vẫn có thể tiếp tục xem thông tin và chọn món."
          onRetry={() => {
            void reviewsQuery.reviews.refetch();
            void reviewsQuery.rating.refetch();
          }} />
      ) : reviews.length === 0 ? (
        <div className="mt-4"><EmptyState icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
          title="Chưa có đánh giá" description="Đánh giá món ăn sau khi đơn hàng đã được giao." /></div>
      ) : (
        <div className="mt-4 divide-y divide-border">
          {reviews.map((review) => (
            <article key={review.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold">{review.username || "Khách hàng"}</p>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                  <Star size={14} className="fill-amber-400 text-amber-500" aria-hidden="true" />{review.rating}/10
                </span>
              </div>
              {review.comment && <p className="mt-2 text-sm text-secondary">{review.comment}</p>}
              {review.createdAt && <p className="mt-2 text-xs text-secondary">{formatDateTime(review.createdAt)}</p>}
            </article>
          ))}
        </div>
      )}
      {authenticated && eligibleOrders.length > 0 && (
        <form onSubmit={submit} className="mt-5 space-y-3 rounded-xl bg-background p-4">
          <h3 className="font-bold">Đánh giá món ăn bạn đã nhận</h3>
          <label className="block text-sm font-medium" htmlFor="review-order">Đơn hàng đã giao</label>
          <select id="review-order" required value={orderId} onChange={(event) => setOrderId(event.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm">
            <option value="">Chọn đơn hàng</option>
            {eligibleOrders.map((order) => <option key={order.id} value={order.id}>Đơn #{order.id}</option>)}
          </select>
          <label className="block text-sm font-medium" htmlFor="review-rating">Điểm (1 đến 10)</label>
          <select id="review-rating" value={rating} onChange={(event) => setRating(Number(event.target.value))}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm">
            {Array.from({ length: 10 }, (_, index) => index + 1).map((score) => <option key={score} value={score}>{score}/10</option>)}
          </select>
          <label className="block text-sm font-medium" htmlFor="review-comment">Nhận xét (tùy chọn)</label>
          <textarea id="review-comment" maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)}
            className="min-h-20 w-full rounded-xl border border-border bg-white p-3 text-sm" />
          {mutation.isError && <p role="alert" className="text-sm text-error">Chưa gửi được đánh giá. Vui lòng kiểm tra lại đơn hàng và thử lại.</p>}
          <button type="submit" disabled={!orderId || mutation.isPending} className="action-link disabled:opacity-50">
            {mutation.isPending ? "Đang gửi..." : "Gửi đánh giá"}
          </button>
        </form>
      )}
      {!authenticated && <Link to="/login" className="mt-4 inline-flex text-sm font-semibold text-primary-hover">Đăng nhập để đánh giá sau khi nhận món</Link>}
    </section>
  );
}
