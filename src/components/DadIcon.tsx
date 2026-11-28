import type { DadType } from '../types';

interface DadIconProps {
  type: DadType;
  size?: number;
  face?: 'normal' | 'tired' | 'happy';
  pose?: 'stand' | 'support';
  flip?: boolean;
}

const INK = '#2c4a52';
const SKIN = '#ffe3c2';

const OUTFITS: Record<DadType, { main: string; sub: string }> = {
  suit: { main: '#4a5a74', sub: '#ffffff' },
  apron: { main: '#7a9e7e', sub: '#f3e2b8' },
  casual: { main: '#e0a458', sub: '#fdf6ec' },
  work: { main: '#6b7f59', sub: '#8ba888' },
  childcare: { main: '#82b4c9', sub: '#e9f6fb' },
};

function Face({ face }: { face: 'normal' | 'tired' | 'happy' }) {
  if (face === 'tired') {
    return (
      <>
        <path d="M20 17 h6 M30 17 h6" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M24 24 q4 -2.5 8 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M42 8 q3.4 5.4 0 7.4 q-3.4 -2 0 -7.4" fill="#a5d8ea" stroke="#357f96" strokeWidth="1" />
      </>
    );
  }
  if (face === 'happy') {
    return (
      <>
        <path d="M19.5 17 q3 -3.4 6.5 0 M30.5 17 q3 -3.4 6.5 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M23 22.5 q5 4 10 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      </>
    );
  }
  return (
    <>
      <circle cx="22.5" cy="16.5" r="1.7" fill={INK} />
      <circle cx="33.5" cy="16.5" r="1.7" fill={INK} />
      <path d="M24.5 23 q3.5 2.4 7 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  );
}

function Headwear({ type }: { type: DadType }) {
  switch (type) {
    case 'suit':
      return <path d="M14.5 13 a13.5 13.5 0 0 1 27 0 l0 -2.4 a13.5 11 0 0 0 -27 0 Z" fill="#3c3c46" />;
    case 'apron':
      return <path d="M14.5 12.5 a13.5 13.5 0 0 1 27 0 l-4 -1 a17 17 0 0 0 -19 0 Z" fill="#c96a87" />;
    case 'casual':
      return (
        <>
          <path d="M14.5 13 a13.5 13.5 0 0 1 27 0 Z" fill="#357f96" />
          <path d="M40 12.5 h9" stroke="#357f96" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'work':
      return (
        <>
          <path d="M13.5 13.5 a14.5 13 0 0 1 29 0 Z" fill="#e3b959" />
          <rect x="11" y="13" width="34" height="3.4" rx="1.7" fill="#c99a2e" />
        </>
      );
    case 'childcare':
      return <path d="M14.5 13 a13.5 13.5 0 0 1 27 0 l0 -2 a13.5 11.5 0 0 0 -27 0 Z" fill="#5d4a3a" />;
  }
}

function OutfitDetail({ type }: { type: DadType }) {
  switch (type) {
    case 'suit':
      return (
        <>
          <path d="M28 34 l-4.5 10 l4.5 5 l4.5 -5 Z" fill="#fff" />
          <path d="M28 36 l-2 3.4 l2 7 l2 -7 Z" fill="#c96a87" />
        </>
      );
    case 'apron':
      return (
        <>
          <path d="M19 36 h18 l-1.6 20 h-14.8 Z" fill="#f3e2b8" stroke={INK} strokeWidth="1.4" />
          <rect x="23.5" y="46" width="9" height="6" rx="1" fill="none" stroke={INK} strokeWidth="1.2" />
        </>
      );
    case 'casual':
      return <path d="M18 40 q10 4.5 20 0" fill="none" stroke="#c9853a" strokeWidth="2" />;
    case 'work':
      return (
        <>
          <path d="M20 34 v22 M36 34 v22" stroke="#54683f" strokeWidth="2.4" />
          <rect x="24" y="44" width="8" height="6" rx="1" fill="none" stroke="#54683f" strokeWidth="1.4" />
        </>
      );
    case 'childcare':
      return (
        <>
          {/* baby carrier + baby */}
          <path d="M19 36 q9 6 18 0 l-2 14 q-7 3 -14 0 Z" fill="#e58aa5" stroke={INK} strokeWidth="1.3" />
          <circle cx="28" cy="41" r="5.4" fill={SKIN} stroke={INK} strokeWidth="1.4" />
          <circle cx="26.2" cy="40.4" r="0.9" fill={INK} />
          <circle cx="29.8" cy="40.4" r="0.9" fill={INK} />
          <path d="M26 44 q2 1.6 4 0" fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" />
        </>
      );
  }
}

/** Full-body chibi dad supporter (line art). */
export default function DadIcon({ type, size = 64, face = 'normal', pose = 'stand', flip = false }: DadIconProps) {
  const outfit = OUTFITS[type];
  const armL = pose === 'support' ? 'M17.5 38 L6 30' : 'M17.5 38 L11 52';
  const armR = pose === 'support' ? 'M38.5 38 L50 30' : 'M38.5 38 L45 52';
  return (
    <svg
      width={size}
      height={size * 1.5}
      viewBox="0 0 56 84"
      role="img"
      aria-label={type}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* legs */}
      <path d="M23 58 v14 M33 58 v14" stroke={INK} strokeWidth="4.4" strokeLinecap="round" />
      <path d="M17.5 74.5 h9 M29.5 74.5 h9" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
      {/* arms */}
      <path d={armL} stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d={armR} stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* torso */}
      <path d="M17 34 q11 -4 22 0 l2.4 24 q-13.4 3.4 -26.8 0 Z" fill={outfit.main} stroke={INK} strokeWidth="2" />
      {/* head */}
      <circle cx="28" cy="16" r="13.5" fill={SKIN} stroke={INK} strokeWidth="2" />
      <Headwear type={type} />
      <Face face={face} />
      <OutfitDetail type={type} />
    </svg>
  );
}
