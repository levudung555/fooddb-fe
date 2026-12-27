import { ArrowRight, ArrowUpRight, Bike, Utensils } from "lucide-react";
import { Link } from "react-router-dom";
import pho from "@/assets/pho-bo.webp";

export function HomeHero() {
  return (
    <section className="bg-background">
      <div className="page-width grid items-center gap-y-8 py-9 md:grid-cols-[46%_54%] md:py-10 lg:py-11">
        <div className="animate-fade-up text-center md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#ffeadc] px-3.5 py-1.5 text-sm font-semibold text-[#b44416]">
            <Bike size={19} aria-hidden="true" />
            Đặt món trực tuyến
          </div>
          <h1 className="mt-4 text-[clamp(2.125rem,9.5vw,3.5rem)] font-extrabold leading-[1.16] tracking-[-0.055em] md:text-[clamp(2.5rem,5.05vw,4.25rem)]">
            Món ngon Việt,<br />
            <span className="relative inline-block text-primary">
              giao tận tay
              <svg viewBox="0 0 310 18" className="absolute -bottom-[0.25em] right-0 w-[83%]" aria-hidden="true">
                <path d="M2 15Q114 -9 301 8Q310 10 304 13Q150 2 6 18Z" fill="#ffb34f" />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-7 max-w-[27rem] text-[15px] leading-relaxed text-slate-600 md:mx-0 lg:mt-9 lg:text-[17px]">
            Từ tô phở nóng hổi đến ổ bánh mì giòn rụm, chọn món bạn thích và để Bếp Ngon lo phần còn lại.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-4 sm:gap-x-5 md:justify-start lg:mt-8 lg:gap-x-7">
            <Link to="/menu" className="group action-link min-h-12 gap-3 max-sm:px-4 shadow-lg shadow-primary/20 lg:min-h-[54px] lg:px-6 lg:text-base">
              Đặt món ngay <ArrowRight size={19} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <a href="#goi-y" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-colors hover:text-primary-hover lg:text-base">
              <Utensils size={17} aria-hidden="true" /> Khám phá
            </a>
          </div>
        </div>
        <div className="animate-fade-in relative mx-auto w-full max-w-lg md:max-w-none">
          <img src={pho} width={1536} height={1024} alt="Phở bò ăn kèm rau thơm, chanh và ớt" className="w-full mix-blend-multiply transition-transform duration-500 ease-out hover:scale-[1.02] [mask-image:linear-gradient(black_96%,transparent)]" />
          <Link
            to={`/menu?search=${encodeURIComponent("Phở bò")}`}
            className="animate-float-gentle group absolute bottom-[5%] left-[3%] flex items-center gap-3 rounded-2xl bg-white p-2 pl-4 shadow-[0_8px_28px_rgba(75,48,20,0.14)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:[animation-play-state:paused] lg:gap-5 lg:p-3 lg:pl-5"
          >
            <span className="text-sm font-bold lg:text-base">Phở bò</span>
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-soft text-primary-hover transition-colors duration-200 group-hover:bg-primary group-hover:text-white">
              <ArrowUpRight size={18} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
