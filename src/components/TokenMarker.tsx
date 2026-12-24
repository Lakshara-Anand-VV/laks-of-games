const TOKEN_COLORS: Record<string, string> = {
  red: '#F36F6F',
  green: '#78DCCB',
  yellow: '#FFC95C',
  blue: '#B9A7F4',
};

export default function TokenMarker({ color, className = 'h-5 w-5' }: { color: string; className?: string }) {
  const fill = TOKEN_COLORS[color] ?? '#B9A7F4';
  return (
    <svg className={className} viewBox="0 0 24 24" role="img" aria-label={`${color} game token`} xmlns="http://www.w3.org/2000/svg">
      <title>{color} game token</title>
      <circle cx="12" cy="12" r="9" fill={fill} stroke="#20233D" strokeWidth="2" />
      <circle cx="9" cy="10" r="1" fill="#20233D" />
      <circle cx="15" cy="10" r="1" fill="#20233D" />
      <path d="M9 14q3 3 6 0" fill="none" stroke="#20233D" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
