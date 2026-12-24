const AVATAR_LABELS: Record<string, string> = {
  rocket: 'Rocket',
  ghost: 'Ghost',
  ninja: 'Ninja',
  fox: 'Fox',
  panda: 'Panda',
  dragon: 'Dragon',
  alien: 'Space friend',
  wizard: 'Wizard',
};

const FACE_COLORS: Record<string, string> = {
  rocket: '#F36F6F',
  ghost: '#B9A7F4',
  ninja: '#20233D',
  fox: '#F3A56B',
  panda: '#FFF7E8',
  dragon: '#78DCCB',
  alien: '#A8D890',
  wizard: '#B9A7F4',
};

export default function PlayerAvatar({ avatar, className = 'h-12 w-12' }: { avatar: string; className?: string }) {
  const label = AVATAR_LABELS[avatar] ?? 'Player';
  const color = FACE_COLORS[avatar] ?? '#FFC95C';
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`${label} avatar`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{label} avatar</title>
      <circle cx="32" cy="34" r="22" fill={color} stroke="#20233D" strokeWidth="3" />
      {avatar === 'fox' && <path d="m12 22-3-15 17 10m26 5 3-15-17 10" fill={color} stroke="#20233D" strokeWidth="3" strokeLinejoin="round" />}
      {avatar === 'panda' && <><circle cx="15" cy="17" r="9" fill="#20233D" /><circle cx="49" cy="17" r="9" fill="#20233D" /></>}
      {avatar === 'dragon' && <path d="m18 18-3-12 13 8m21 4 3-12-13 8" fill="#FFC95C" stroke="#20233D" strokeWidth="3" strokeLinejoin="round" />}
      {avatar === 'alien' && <><path d="M32 11V5m0 0-5-3m5 3 5-3" stroke="#20233D" strokeWidth="3" strokeLinecap="round" /><ellipse cx="24" cy="33" rx="4" ry="6" fill="#20233D" /><ellipse cx="40" cy="33" rx="4" ry="6" fill="#20233D" /><path d="M27 45q5 4 10 0" fill="none" stroke="#20233D" strokeWidth="2.5" strokeLinecap="round" /></>}
      {avatar === 'ghost' && <path d="M14 48V29a18 18 0 0 1 36 0v19l-7-5-6 6-6-6-7 6z" fill="#FFF7E8" stroke="#20233D" strokeWidth="3" strokeLinejoin="round" />}
      {avatar === 'ghost' && <><circle cx="25" cy="31" r="2.3" fill="#20233D" /><circle cx="39" cy="31" r="2.3" fill="#20233D" /><path d="M27 39q5 4 10 0" fill="none" stroke="#20233D" strokeWidth="2.5" strokeLinecap="round" /></>}
      {avatar === 'ninja' && <path d="M12 30h40v12H12z" fill="#F36F6F" stroke="#20233D" strokeWidth="3" />}
      {avatar === 'wizard' && <><path d="m15 22 17-20 18 20z" fill="#B9A7F4" stroke="#20233D" strokeWidth="3" strokeLinejoin="round" /><path d="M20 20h24" stroke="#FFC95C" strokeWidth="4" strokeLinecap="round" /></>}
      {avatar === 'rocket' && <><path d="M32 8q18 9 10 31l-10 9-10-9Q14 17 32 8z" fill="#FFF7E8" stroke="#20233D" strokeWidth="3" /><circle cx="32" cy="27" r="6" fill="#78DCCB" stroke="#20233D" strokeWidth="2.5" /><path d="m22 37-8 8 12-1m16-7 8 8-12-1" fill="#FFC95C" stroke="#20233D" strokeWidth="2.5" strokeLinejoin="round" /></>}
      {avatar !== 'alien' && avatar !== 'ghost' && avatar !== 'rocket' && (
        <>
          <circle cx="25" cy="34" r="2.3" fill={avatar === 'ninja' ? '#FFF7E8' : '#20233D'} />
          <circle cx="39" cy="34" r="2.3" fill={avatar === 'ninja' ? '#FFF7E8' : '#20233D'} />
          <path d="M27 43q5 5 10 0" fill="none" stroke={avatar === 'ninja' ? '#FFF7E8' : '#20233D'} strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {avatar === 'fox' && <path d="M25 42q7-7 14 0-7 8-14 0" fill="#FFF7E8" stroke="#20233D" strokeWidth="2" />}
      {avatar === 'panda' && <><ellipse cx="24" cy="33" rx="5" ry="7" fill="#20233D" /><ellipse cx="40" cy="33" rx="5" ry="7" fill="#20233D" /><circle cx="25" cy="33" r="1.5" fill="#FFF7E8" /><circle cx="39" cy="33" r="1.5" fill="#FFF7E8" /></>}
      <circle cx="14" cy="51" r="3" fill="#FFC95C" />
      <circle cx="51" cy="13" r="3" fill="#F36F6F" />
    </svg>
  );
}
