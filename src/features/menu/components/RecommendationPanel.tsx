import { useState, type FormEvent } from "react";
import { Lightbulb, Sparkles } from "lucide-react";
import { MenuCard } from "./MenuCard";
import { Link } from "react-router-dom";
import { useCategoriesQuery } from "@/features/categories/hooks/useCategories";
import { useAuthStore } from "@/stores/authStore";
import { useRecommendationMutation } from "../hooks/useRecommendations";

export function RecommendationPanel() {
  const [prompt, setPrompt] = useState("");
  const [sharePrompt, setSharePrompt] = useState(false);
  const authenticated = useAuthStore((state) => state.isAuthenticated);
  const recommendation = useRecommendationMutation();
  const categories = useCategoriesQuery();
  const categoryNames = new Map(
    (categories.data ?? []).map((category) => [category.id, category.name]),
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt.trim()) return;
    recommendation.mutate({ prompt: prompt.trim(), sharePrompt });
  }

  return (
    <section className="page-width mt-8 sm:mt-10">
      <div className="rounded-2xl border border-primary/15 bg-background p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-hover">
            <Lightbulb size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">Gợi ý món theo khẩu vị</h2>
            <p className="mt-1 text-sm text-secondary">Mô tả món bạn đang muốn ăn để nhận tối đa ba gợi ý.</p>
          </div>
        </div>
        {authenticated ? <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="sr-only" htmlFor="recommendation-prompt">Bạn muốn ăn gì?</label>
          <textarea
            id="recommendation-prompt"
            value={prompt}
            maxLength={300}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Ví dụ: món nước ít cay, có thịt bò..."
            className="min-h-20 w-full rounded-xl border border-border bg-white p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-start gap-2 text-xs leading-relaxed text-secondary">
              <input
                type="checkbox"
                checked={sharePrompt}
                onChange={(event) => setSharePrompt(event.target.checked)}
                className="mt-0.5 accent-primary"
              />
              Cho phép chia sẻ yêu cầu này với Gemini để tạo gợi ý
            </label>
            <button
              type="submit"
              disabled={!prompt.trim() || recommendation.isPending}
              className="action-link disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles size={16} aria-hidden="true" />
              {recommendation.isPending ? "Đang tìm món..." : "Gợi ý món"}
            </button>
          </div>
        </form> : <Link to="/login" className="mt-4 inline-flex text-sm font-semibold text-primary-hover">Đăng nhập để nhận gợi ý món ăn</Link>}
        {recommendation.isError && (
          <p role="alert" className="mt-3 text-sm text-error">
            Chưa thể tạo gợi ý lúc này. Bạn vui lòng thử lại.
          </p>
        )}
        {recommendation.isSuccess && (
          recommendation.data.data?.length ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
              {recommendation.data.data.map((item) => (
                <MenuCard key={item.id} item={item} categoryName={categoryNames.get(item.categoryId)} />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-secondary">Chưa tìm được món phù hợp. Bạn thử mô tả khẩu vị khác nhé.</p>
          )
        )}
      </div>
    </section>
  );
}
