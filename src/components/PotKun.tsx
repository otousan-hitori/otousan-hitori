interface PotKunProps {
  size?: number;
  /** full = body with legs (for the gauge walk cycle), face = kettle only */
  variant?: 'full' | 'face';
  walking?: boolean;
  tired?: boolean;
  /** seconds per walk cycle */
  cycleSec?: number;
  sweat?: boolean;
}

const STROKE = '#357f96';
const INK = '#2c4a52';

/** ポットくん — light-blue line-art electric kettle mascot. */
export default function PotKun({
  size = 64,
  variant = 'face',
  walking = false,
  tired = false,
  cycleSec = 0.9,
  sweat = false,
}: PotKunProps) {
  const full = variant === 'full';
  const viewBox = full ? '0 0 104 122' : '0 0 104 88';
  const cycle = `${cycleSec}s`;
  const face = tired ? (
    <>
      {/* tired eyes: half-closed */}
      <path d="M38 52 l9 0" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M57 52 l9 0" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M47 63 q5 -3 10 0" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ) : (
    <>
      <circle cx="42" cy="51" r="2.8" fill={INK} />
      <circle cx="62" cy="51" r="2.8" fill={INK} />
      <path d="M46 61 Q52 66 58 61" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    </>
  );

  const body = (
    <g fill="none" stroke={STROKE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {/* lid knob */}
      <circle cx="52" cy="17" r="4.5" fill="#a5d8ea" />
      {/* lid */}
      <path d="M33 27 Q52 17 71 27" fill="#cfeef7" />
      {/* spout */}
      <path d="M33 38 L20 29 Q16 25 21 22 L34 28" fill="#dff3f9" />
      {/* handle */}
      <path d="M71 33 Q88 40 79 58" />
      {/* waving arm (right side, raised) */}
      <path d="M74 44 Q86 34 88 24" />
      <circle cx="88.5" cy="21" r="4" fill="#dff3f9" />
      {/* body */}
      <path d="M32 29 L36 68 Q37 77 46 77 L60 77 Q69 77 70 68 L72 34 Q60 28 52 28 Q42 28 32 29 Z" fill="#dff3f9" />
      {/* base */}
      <path d="M40 82 L66 82" />
    </g>
  );

  const bowTie = (
    <g fill="#e58aa5" stroke="#c96a87" strokeWidth="1.4">
      <path d="M52 71 L43 66 L43 76 Z" />
      <path d="M52 71 L61 66 L61 76 Z" />
      <circle cx="52" cy="71" r="2.4" />
    </g>
  );

  const sweatDrop = (sweat || tired) && (
    <path
      d="M84 30 q5 8 0 11 q-5 -3 0 -11"
      fill="#a5d8ea"
      stroke={STROKE}
      strokeWidth="1.6"
      transform="translate(2,-6)"
    />
  );

  if (!full) {
    return (
      <svg width={size} height={size * (88 / 104)} viewBox={viewBox} role="img" aria-label="ポットくん">
        {body}
        {face}
        {bowTie}
        {sweatDrop}
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size * (122 / 104)}
      viewBox={viewBox}
      role="img"
      aria-label="ポットくん"
      className={tired ? 'pot-tired' : undefined}
      style={{ ['--cycle' as string]: cycle }}
    >
      {/* legs behind body */}
      <g stroke={INK} strokeWidth="4" strokeLinecap="round">
        <g className={walking ? 'pot-leg-l' : undefined}>
          <line x1="46" y1="76" x2="45" y2="98" />
          <ellipse cx="42" cy="101" rx="6" ry="3" fill={INK} stroke="none" />
        </g>
        <g className={walking ? 'pot-leg-r' : undefined}>
          <line x1="58" y1="76" x2="59" y2="98" />
          <ellipse cx="62" cy="101" rx="6" ry="3" fill={INK} stroke="none" />
        </g>
      </g>
      <g className={walking ? 'pot-bob' : undefined}>
        {body}
        {face}
        {bowTie}
        {sweatDrop}
      </g>
    </svg>
  );
}
