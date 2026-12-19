const REPO_URL = "https://github.com/masralai/psynapse";

const REQUIREMENTS = [
  { label: "Docker with Compose", value: "any Linux, macOS or Windows" },
  { label: "CPU and memory", value: "2 vCPU, 4 GB RAM to start" },
  { label: "Disk", value: "20 GB to start" },
  { label: "A model", value: "provider key or local model" },
];

const FAQS = [
  {
    q: "Is it free?",
    a: "You can clone and run it for nothing. If you use a hosted model, you pay that provider directly with your own key.",
  },
  {
    q: "Where is my data stored?",
    a: "In the database on your own machine, in the folder you mount in Compose. Back it up like any other folder.",
  },
  {
    q: "Can I use a local model?",
    a: "Yes. Point Psynapse at a local model and nothing leaves your network.",
  },
  {
    q: "Which hosted providers work?",
    a: "You add your own keys in the app. Pick the provider you already pay for.",
  },
  {
    q: "How do I update it?",
    a: "Pull the latest code and run docker compose up -d again.",
  },
  {
    q: "Can several people use one install?",
    a: "Yes, a small server handles light team use. Size it up if many people ask at once.",
  },
];

const SECTION_TITLE =
  "mb-3.5 text-[clamp(28px,4vw,44px)] font-bold leading-[1.05] tracking-[-0.025em] text-paper";

export function HostSection() {
  return (
    <section id="host" className="my-[110px]">
      <div className="grid items-start gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className={SECTION_TITLE}>Three lines to a running notebook.</h2>
          <p className="mb-5 max-w-[54ch] text-[16px] leading-[1.65] text-mute">
            Clone, add a provider key, start. Updates are a git pull away.
          </p>

          <pre className="overflow-x-auto rounded-[10px] border border-hair bg-room-2 px-[18px] py-4 font-mono text-[13px] leading-[1.8] text-copy">
            {`git clone ${REPO_URL}\ncd psynapse && cp .env.example .env\ndocker compose up -d`}
          </pre>

          <h3 className="mb-1 mt-9 text-[20px] font-bold text-paper">
            What you need
          </h3>
          <ul className="mb-[18px]">
            {REQUIREMENTS.map((req) => (
              <li
                key={req.label}
                className="flex justify-between gap-4 border-b border-hair py-3 text-[16px] text-copy"
              >
                <span>{req.label}</span>
                <span className="text-right text-mute">{req.value}</span>
              </li>
            ))}
          </ul>
          <span className="font-hand text-[24px] font-medium text-impulse">
            a small VPS is plenty
          </span>
        </div>

        <div>
          <h2 className={SECTION_TITLE}>Questions</h2>
          <div className="mt-5">
            {FAQS.map((item) => (
              <details key={item.q} className="qa-item border-b border-hair">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-[16px] font-semibold text-paper">
                  {item.q}
                </summary>
                <p className="mb-[18px] max-w-[56ch] text-[16px] leading-[1.65] text-mute">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
