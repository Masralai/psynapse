const FACTS = [
  {
    title: "Runs where you put it",
    body: "Laptop, home server or a small VPS. Docker Compose is all it needs.",
  },
  {
    title: "Your keys, your models",
    body: "Use hosted providers with your own API keys, or a local model.",
  },
  {
    title: "Answers you can check",
    body: "Each claim points back to the passage it came from.",
  },
];

export function FactsStrip() {
  return (
    <div className="mt-10 grid border-y border-hair md:grid-cols-3">
      {FACTS.map((fact, i) => (
        <div
          key={fact.title}
          className={
            i === 0
              ? "py-[30px] md:pr-7"
              : "border-t border-hair py-[30px] md:border-l md:border-t-0 md:pl-7 md:pr-7"
          }
        >
          <h3 className="mb-1.5 text-[21px] font-bold leading-[1.3] text-paper">
            {fact.title}
          </h3>
          <p className="text-[16px] leading-[1.65] text-mute">{fact.body}</p>
        </div>
      ))}
    </div>
  );
}
