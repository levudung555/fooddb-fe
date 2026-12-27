import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { dishes } from "@/assets/dishes";

// Các từ khóa tìm nhanh, độc lập với danh mục và tình trạng bán của thực đơn.
const suggestions = [
  { name: "Phở bò", image: dishes.pho, color: "bg-[#fff3e7]" },
  { name: "Cơm tấm", image: dishes.comtam, color: "bg-[#fff7dc]" },
  { name: "Bánh mì", image: dishes.banhmi, color: "bg-[#fff0e9]" },
  { name: "Gỏi cuốn", image: dishes.goicuon, color: "bg-[#eff7e9]" },
  { name: "Bún chả", image: dishes.buncha, color: "bg-[#fff4e4]" },
  { name: "Trà đào", image: dishes.tradao, color: "bg-[#ffefe9]" },
  { name: "Cà phê", image: dishes.caphe, color: "bg-[#faf1e4]" },
  { name: "Chè khúc bạch", image: dishes.chekhucbach, color: "bg-[#fff0f3]" },
];

// Nhân đôi danh sách để dải gợi ý chạy ngang liên tục không bị giật khi quay vòng.
const marqueeItems = [
  ...suggestions.map((item) => ({ ...item, isDuplicate: false })),
  ...suggestions.map((item) => ({ ...item, isDuplicate: true })),
];

const AUTO_SCROLL_SPEED_PX_PER_SEC = 48;

export function DishSuggestions() {
  const stripRef = useRef<HTMLDivElement>(null);
  const pauseUntilRef = useRef<number>(0);
  const [isPaused, setIsPaused] = useState(false);

  function getLoopWidth(list: HTMLDivElement): number {
    const firstDuplicate = list.children[suggestions.length] as HTMLElement | undefined;
    const firstItem = list.children[0] as HTMLElement | undefined;
    if (firstDuplicate && firstItem) {
      return firstDuplicate.offsetLeft - firstItem.offsetLeft;
    }
    return list.scrollWidth / 2;
  }

  useEffect(() => {
    const list = stripRef.current;
    if (!list) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || isPaused) {
      return;
    }

    let animationFrameId = 0;
    let lastTimestamp = 0;
    let fractionalScroll = list.scrollLeft;

    const stepFrame = (timestamp: number) => {
      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
      }

      const elapsedMs = Math.min(timestamp - lastTimestamp, 64);
      lastTimestamp = timestamp;

      if (timestamp >= pauseUntilRef.current) {
        const loopWidth = getLoopWidth(list);
        if (loopWidth > 0) {
          fractionalScroll += (AUTO_SCROLL_SPEED_PX_PER_SEC * elapsedMs) / 1000;
          if (fractionalScroll >= loopWidth) {
            fractionalScroll -= loopWidth;
          }
          list.scrollLeft = fractionalScroll;
        }
      } else {
        fractionalScroll = list.scrollLeft;
      }

      animationFrameId = window.requestAnimationFrame(stepFrame);
    };

    animationFrameId = window.requestAnimationFrame(stepFrame);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [isPaused]);

  function move(direction: number) {
    const list = stripRef.current;
    if (!list || !list.children[1]) return;

    const step =
      list.children[1].getBoundingClientRect().left -
      list.children[0].getBoundingClientRect().left;
    const loopWidth = getLoopWidth(list);

    // Tạm dừng tự chạy trong 1.2 giây để hiệu ứng bấm nút lướt mượt mà.
    pauseUntilRef.current = performance.now() + 1200;

    if (direction < 0 && list.scrollLeft <= 1 && loopWidth > 0) {
      list.scrollLeft = loopWidth;
    } else if (direction > 0 && loopWidth > 0 && list.scrollLeft >= loopWidth) {
      list.scrollLeft -= loopWidth;
    }

    const targetLeft = Math.max(0, list.scrollLeft + direction * step);
    list.scrollTo({ left: targetLeft, behavior: "smooth" });
  }

  return (
    <section
      id="goi-y"
      className="animate-fade-up page-width pt-8 sm:pt-10"
      aria-label="Gợi ý tìm món"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[22px] font-extrabold sm:text-3xl">Hôm nay ăn gì?</h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Gợi ý trước"
            onClick={() => move(-1)}
            className="grid h-10 w-10 place-items-center rounded-full border border-border transition-all duration-150 hover:border-primary hover:text-primary-hover active:scale-95"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Gợi ý tiếp theo"
            onClick={() => move(1)}
            className="grid h-10 w-10 place-items-center rounded-full bg-primary text-white transition-all duration-150 hover:bg-primary-hover active:scale-95"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={stripRef}
        className="dish-strip"
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => {
          pauseUntilRef.current = performance.now() + 1500;
          setIsPaused(false);
        }}
      >
        {marqueeItems.map(({ name, image, color, isDuplicate }) => (
          <Link
            key={isDuplicate ? `${name}-dup` : name}
            to={`/menu?search=${encodeURIComponent(name)}`}
            aria-label={isDuplicate ? undefined : `Tìm món ${name}`}
            aria-hidden={isDuplicate || undefined}
            tabIndex={isDuplicate ? -1 : undefined}
            className={`group flex flex-col items-center gap-2 rounded-2xl px-1 py-3 text-center text-xs font-bold transition duration-300 hover:-translate-y-1 hover:shadow-soft focus-visible:outline-offset-[-3px] sm:gap-3 sm:py-4 sm:text-base ${color}`}
          >
            <img
              src={image}
              alt=""
              width={112}
              height={112}
              className="aspect-square w-[72%] max-w-28 mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-[1.22]"
            />
            {name}
          </Link>
        ))}
      </div>
    </section>
  );
}
