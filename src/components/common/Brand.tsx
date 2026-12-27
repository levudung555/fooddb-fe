import { Soup } from "lucide-react";

export function Brand() {
  return (
    <span className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xl font-extrabold tracking-[-0.055em] text-ink sm:text-2xl">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-white shadow-sm sm:h-11 sm:w-11">
        <Soup size={27} strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span>Bếp <span className="text-primary">Ngon</span></span>
    </span>
  );
}
