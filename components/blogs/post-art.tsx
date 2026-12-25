import type { Post } from "@/data/posts";

/** The drawing on each post card. */
export function PostArt({ slug }: { slug: Post["slug"] }) {
  switch (slug) {
    case "what-happens-when-you-hit-enter":
      return (
        <svg
          className="fill"
          viewBox="0 0 720 520"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="An Enter key sending a packet through three servers"
        >
          <g fill="none" stroke="var(--ink)" strokeWidth="2">
            <path d="M330 268H440M440 268V140H560M440 268H560M440 268V396H560" />
          </g>
          <g fill="var(--ink)">
            <rect x="552" y="104" width="128" height="72" rx="36" />
            <rect x="552" y="232" width="128" height="72" rx="36" />
            <rect x="552" y="360" width="128" height="72" rx="36" />
          </g>
          <g fill="var(--pale)" fontFamily="var(--sans)" fontSize="22" textAnchor="middle">
            <text x="616" y="147">
              DNS
            </text>
            <text x="616" y="275">
              TCP
            </text>
            <text x="616" y="403">
              HTTP
            </text>
          </g>
          <path
            d="M112 152h206a26 26 0 0 1 26 26v196a26 26 0 0 1-26 26H190a26 26 0 0 1-26-26v-70h-52a26 26 0 0 1-26-26V178a26 26 0 0 1 26-26z"
            fill="var(--ink)"
          />
          <path
            d="M116 134h198a24 24 0 0 1 24 24v186a24 24 0 0 1-24 24H194a24 24 0 0 1-24-24v-68h-54a24 24 0 0 1-24-24v-94a24 24 0 0 1 24-24z"
            fill="var(--wash)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
          <path
            d="M288 184v66h-92m22-22-22 22 22 22"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g fill="var(--wash)" stroke="var(--ink)" strokeWidth="2">
            <circle cx="384" cy="268" r="10" />
            <circle cx="440" cy="204" r="10" />
            <circle cx="500" cy="140" r="10" />
            <circle cx="500" cy="396" r="10" />
          </g>
        </svg>
      );
    case "commit-or-rollback":
      return (
        <svg
          className="fill"
          viewBox="0 0 520 520"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Two stacks of ledger blocks: one complete, one undone"
        >
          <g fill="var(--ink)">
            <rect x="64" y="342" width="172" height="46" rx="23" />
            <rect x="64" y="286" width="172" height="46" rx="23" />
            <rect x="64" y="230" width="172" height="46" rx="23" />
            <rect x="64" y="174" width="172" height="46" rx="23" />
            <rect x="284" y="342" width="172" height="46" rx="23" />
            <rect x="284" y="286" width="172" height="46" rx="23" />
          </g>
          <g fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="3 8" strokeLinecap="round">
            <rect x="284" y="230" width="172" height="46" rx="23" />
            <rect x="284" y="174" width="172" height="46" rx="23" />
          </g>
          <path
            d="M300 150c14-52 108-62 138-10m-2-30 4 32-32 2"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m122 130 20 20 40-44"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g fill="var(--ink)" fontFamily="var(--sans)" fontSize="24" textAnchor="middle">
            <text x="150" y="430">
              Commit
            </text>
            <text x="370" y="430">
              Rollback
            </text>
          </g>
        </svg>
      );
  }
}
