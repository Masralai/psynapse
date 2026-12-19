const REPO_URL = "https://github.com/masralai/psynapse";

export function ClosingCta() {
  return (
    <div className="pb-[90px] pt-5">
      <h2 className="mb-6 max-w-[16ch] text-[clamp(34px,5vw,58px)] font-bold leading-[1.05] tracking-[-0.025em] text-paper">
        Clone it. Run it. Keep it.
      </h2>
      <a
        href={REPO_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-block rounded-md bg-impulse px-6 py-3 font-semibold text-impulse-fg transition-opacity duration-150 hover:opacity-90"
      >
        Get Psynapse on GitHub
      </a>
    </div>
  );
}
