const BOX = "fill-room-3 stroke-hair-strong";
const LINE = "fill-none stroke-flow stroke-[1.5]";
const YES = "fill-none stroke-impulse stroke-[1.5]";
const LABEL = "fill-copy font-mono text-[13px]";
const SMALL = "fill-mute font-mono text-[11.5px]";
const HAND = "fill-impulse font-hand text-[22px]";

export function PrivacySection() {
  return (
    <section id="privacy" className="my-[110px]">
      <h2 className="mb-3.5 text-[clamp(28px,4vw,44px)] font-bold leading-[1.05] tracking-[-0.025em] text-paper">
        Where your data goes.
      </h2>
      <p className="mb-10 max-w-[54ch] text-[16px] leading-[1.65] text-mute">
        Documents and notes stay on your server. With a hosted model, only your
        question and the few passages it needs are sent, using your own key.
        With a local model, nothing leaves.
      </p>

      <div className="overflow-x-auto rounded-[14px] border border-hair bg-room-2 p-2">
        <svg
          viewBox="0 0 900 300"
          role="img"
          aria-label="Diagram: your browser talks to your Psynapse server, which stores documents locally and sends only the question and retrieved passages to a model provider."
          className="block h-auto w-full min-w-[720px]"
        >
          <rect className={BOX} x="20" y="100" width="150" height="90" rx="10" />
          <text x="95" y="150" textAnchor="middle" className={LABEL}>
            your browser
          </text>

          <rect
            x="290"
            y="40"
            width="330"
            height="220"
            rx="14"
            fill="none"
            stroke="var(--impulse)"
            strokeDasharray="5 5"
          />
          <text x="305" y="64" className={SMALL}>
            your server
          </text>

          <rect className={BOX} x="315" y="85" width="130" height="50" rx="8" />
          <text x="380" y="115" textAnchor="middle" className={LABEL}>
            web
          </text>
          <rect className={BOX} x="465" y="85" width="130" height="50" rx="8" />
          <text x="530" y="115" textAnchor="middle" className={LABEL}>
            api
          </text>
          <rect className={BOX} x="315" y="185" width="130" height="50" rx="8" />
          <text x="380" y="215" textAnchor="middle" className={LABEL}>
            database
          </text>
          <rect className={BOX} x="465" y="185" width="130" height="50" rx="8" />
          <text x="530" y="215" textAnchor="middle" className={LABEL}>
            worker
          </text>

          <rect className={BOX} x="730" y="100" width="150" height="90" rx="10" />
          <text x="805" y="140" textAnchor="middle" className={LABEL}>
            model provider
          </text>
          <text x="805" y="160" textAnchor="middle" className={SMALL}>
            or local model
          </text>

          <path className={LINE} d="M170 145H290" />
          <path className={YES} d="M620 145H730" />
          <path className={LINE} d="M445 110H465M445 210H465M530 135V185" />

          <text x="230" y="130" textAnchor="middle" className={SMALL}>
            questions
          </text>
          <text x="675" y="125" textAnchor="middle" className={SMALL}>
            question + passages
          </text>

          <text className={HAND} x="300" y="292">
            your documents never leave this box
          </text>
          <text className={HAND} x="600" y="230">
            local model? nothing goes out at all
          </text>
        </svg>
      </div>
    </section>
  );
}
