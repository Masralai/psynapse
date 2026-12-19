import { HeroGraphCanvas } from "./HeroGraphCanvas";

export function Hero() {
  return (
    <header className="relative grid min-h-[84vh] place-items-center overflow-hidden px-6 pb-10 pt-20 text-center">
      <HeroGraphCanvas />
      <div className="relative max-w-[740px]">
        <h1 className="mb-5 text-[clamp(40px,7vw,80px)] font-extrabold leading-none tracking-[-0.035em] text-paper [text-shadow:0_0_36px_var(--room),0_0_12px_var(--room)]">
          Every source, one connected answer.
        </h1>
        <p className="mx-auto mb-7 max-w-[48ch] text-[19px] leading-[1.65] text-sub [text-shadow:0_0_18px_var(--room)]">
          Psynapse is a research notebook you run yourself. Your documents link
          up to your question, and the answer stays on your server.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <a
            href="#host"
            className="inline-block rounded-md bg-impulse px-6 py-3 font-semibold text-impulse-fg transition-opacity duration-150 hover:opacity-90"
          >
            Clone and run
          </a>
          <a
            href="#tour"
            className="inline-block rounded-md border border-hair-strong bg-room/75 px-6 py-3 font-semibold text-paper transition-colors duration-150 hover:border-impulse/60"
          >
            Take the tour
          </a>
        </div>
        <span className="mt-[22px] block -rotate-2 font-hand text-[26px] font-medium text-impulse">
          no account, no upload, just docker
        </span>
      </div>
    </header>
  );
}
