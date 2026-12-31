import { AiEye } from "@/components/shared/ai-eye"

// Drawn for the always-dark panel, so the colors are fixed rather than themed.
const ink = "#051f20"
const mint = "#8eb69b"
const pale = "#daf1de"
const deep = "#163832"
const blue = "#60a5fa"
const violet = "#a78bfa"
const orange = "#fb923c"
const amber = "#fbbf24"
const pink = "#f472b6"

/** A rounded tile in the rubber style: flat colour with a light rim on top. */
function Tile({
  x,
  y,
  width,
  height,
  rx = 22,
  fill = deep,
}: {
  x: number
  y: number
  width: number
  height: number
  rx?: number
  fill?: string
}) {
  return (
    <>
      <rect x={x} y={y} width={width} height={height} rx={rx} fill={fill} />
      <rect
        x={x + 1}
        y={y + 1}
        width={width - 2}
        height={height - 2}
        rx={rx - 1}
        fill="none"
        stroke="url(#auth-rim)"
        strokeWidth="2"
      />
    </>
  )
}

/** A teammate: round badge, simple head and shoulders, the same happy eyes as our assistant. */
function Person({
  x,
  y,
  back,
  skin,
  hair,
  shirt,
  style,
}: {
  x: number
  y: number
  back: string
  skin: string
  hair: string
  shirt: string
  style: "bob" | "bun" | "short"
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="46" fill={back} />
      <circle r="45" fill="none" stroke="url(#auth-rim)" strokeWidth="2" />
      {style === "bob" ? (
        <path d="M-24 14V-6a24 24 0 0 1 48 0v20Z" fill={hair} />
      ) : style === "bun" ? (
        <circle cy="-31" r="10" fill={hair} />
      ) : null}
      {/* Shoulders, trimmed to the badge */}
      <path d="M-28 36C-24 16-12 12 0 12s24 4 28 24a46 46 0 0 1-56 0Z" fill={shirt} />
      <circle cy="-6" r="19" fill={skin} />
      <path
        d={
          style === "short"
            ? "M-19-9c0-25 38-25 38 0-10-2-15-6-18-10-4 5-11 9-20 10Z"
            : "M-20-7c-1-27 41-27 40 0-9-1-17-6-20-12-4 7-11 11-20 12Z"
        }
        fill={hair}
      />
      <path
        d="M-10-4q3-5 6 0M4-4q3-5 6 0M-5 4q5 4 10 0"
        fill="none"
        stroke={ink}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
  )
}

/** The team, their deals and messages, gathered around the assistant. Decorative. */
export function AuthIllustration({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 560 470" className={className}>
      <defs>
        <linearGradient id="auth-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.4" />
          <stop offset="0.45" stopColor="white" stopOpacity="0.04" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Who is connected to whom */}
      <g fill="none" stroke={mint} strokeOpacity="0.35" strokeWidth="2">
        <ellipse cx="280" cy="236" rx="214" ry="168" strokeDasharray="3 10" />
        <path
          d="M280 236 108 108M280 236 462 130M280 236 148 380M280 236 430 368"
          strokeDasharray="6 8"
        />
      </g>

      {/* The assistant */}
      <ellipse cx="280" cy="352" rx="78" ry="12" fill="black" opacity="0.25" />
      <Tile x={232} y={288} width={96} height={56} rx={24} fill={mint} />
      <circle cx="280" cy="316" r="9" fill={ink} />
      <AiEye face state="watch" x={190} y={126} width={180} height={180} className="size-45" />

      <g className="auth-float">
        <Person
          x={100}
          y={104}
          back="#1d4ed8"
          skin="#f2c29b"
          hair="#3b2417"
          shirt={blue}
          style="bob"
        />
        {/* A friendly message */}
        <Tile x={146} y={54} width={104} height={44} fill={pale} />
        <path d="M160 96l-6 14 18-12Z" fill={pale} />
        <path d="M164 70h62M164 82h40" stroke={deep} strokeWidth="6" strokeLinecap="round" />
      </g>

      <g className="auth-float [animation-delay:-1.6s]">
        <Person
          x={470}
          y={124}
          back="#6d28d9"
          skin="#8d5a3b"
          hair="#17110f"
          shirt={violet}
          style="bun"
        />
        {/* They liked it */}
        <Tile x={392} y={50} width={58} height={42} rx={18} fill={pink} />
        <path d="M421 83c-18-10-12-26 0-17 12-9 18 7 0 17Z" fill="white" />
      </g>

      <g className="auth-float [animation-delay:-3.2s]">
        <Person
          x={132}
          y={388}
          back="#c2410c"
          skin="#d99a6c"
          hair="#7c2d12"
          shirt={orange}
          style="short"
        />
        {/* A task done */}
        <Tile x={30} y={276} width={118} height={52} />
        <circle cx="56" cy="302" r="12" fill={mint} />
        <path
          d="m50 302 5 5 8-10"
          fill="none"
          stroke={ink}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M78 296h52M78 309h34"
          stroke={pale}
          strokeOpacity="0.7"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* The pipeline growing */}
      <g className="auth-float [animation-delay:-4.8s]">
        <Tile x={388} y={308} width={140} height={116} />
        <rect x="408" y="380" width="18" height="24" rx="6" fill={blue} />
        <rect x="434" y="366" width="18" height="38" rx="6" fill={violet} />
        <rect x="460" y="350" width="18" height="54" rx="6" fill={amber} />
        <rect x="486" y="332" width="18" height="72" rx="6" fill={mint} />
        <path
          d="M408 352l28-10 22-6 30-16"
          fill="none"
          stroke={pale}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="m478 318 14 0-3 13"
          fill="none"
          stroke={pale}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M330 58v18M321 67h18M60 204v14M53 211h14M504 232v14M497 239h14M262 430v14M255 437h14"
        stroke={mint}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}
