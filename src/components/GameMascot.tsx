import type { GameId } from '@/lib/games';

const ink = '#20233D';
const ivory = '#FFF7E8';
const coral = '#F36F6F';
const gold = '#FFC95C';
const mint = '#78DCCB';
const lavender = '#B9A7F4';

function Face({ x, y, color, radius = 15 }: { x: number; y: number; color: string; radius?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={radius} fill={color} stroke={ink} strokeWidth="3" />
      <circle cx={x - radius * 0.32} cy={y - radius * 0.12} r="1.8" fill={ink} />
      <circle cx={x + radius * 0.32} cy={y - radius * 0.12} r="1.8" fill={ink} />
      <path d={`M ${x - radius * 0.25} ${y + radius * 0.24} Q ${x} ${y + radius * 0.52} ${x + radius * 0.25} ${y + radius * 0.24}`} fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function TicTacToe() {
  return (
    <>
      <path d="M17 29 47 59m0-30L17 59" stroke={coral} strokeWidth="13" strokeLinecap="round" />
      <circle cx="87" cy="46" r="22" fill={mint} stroke={ink} strokeWidth="4" />
      <circle cx="80" cy="43" r="2" fill={ink} />
      <circle cx="94" cy="43" r="2" fill={ink} />
      <path d="M81 52q6 7 12 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="33" cy="72" r="3" fill={gold} />
      <circle cx="104" cy="75" r="3" fill={coral} />
    </>
  );
}

function RockPaperScissors() {
  return (
    <>
      <path d="m7 67 5-18 10-4 8-12 12 5 6 13 5 3-4 19-9 11-21-1z" fill="#AAA8B8" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
      <Face x={29} y={61} color="#AAA8B8" radius={11} />
      <path d="M50 28h29v45H50z" fill={ivory} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M64 28v13h15" fill={lavender} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="58" cy="52" r="1.8" fill={ink} />
      <circle cx="71" cy="52" r="1.8" fill={ink} />
      <path d="M59 60q5 5 11 0" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
      <path d="m103 43-13-27q-2-4 2-5l17 24m-3 8 16-28q2-4 5-1l-14 31" fill={ivory} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="108" cy="42" r="4" fill={gold} stroke={ink} strokeWidth="2.5" />
      <ellipse cx="97" cy="68" rx="8" ry="10" fill={coral} stroke={ink} strokeWidth="3" />
      <ellipse cx="119" cy="68" rx="8" ry="10" fill={mint} stroke={ink} strokeWidth="3" />
      <circle cx="94" cy="66" r="1.4" fill={ink} />
      <circle cx="100" cy="66" r="1.4" fill={ink} />
      <circle cx="116" cy="66" r="1.4" fill={ink} />
      <circle cx="122" cy="66" r="1.4" fill={ink} />
    </>
  );
}

function ConnectFour() {
  const discs = [
    { x: 15, color: coral },
    { x: 45, color: gold },
    { x: 75, color: mint },
    { x: 105, color: lavender },
  ];
  return (
    <>
      <path d="M12 82h104" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      {discs.map(({ x, color }) => (
        <g key={x}>
          <circle cx={x} cy="60" r="16" fill={color} stroke={ink} strokeWidth="3" />
          <circle cx={x - 5} cy="57" r="1.8" fill={ink} />
          <circle cx={x + 5} cy="57" r="1.8" fill={ink} />
          <path d={`M${x - 4} 65q4 4 8 0`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

function Chess() {
  return (
    <>
      <path d="M38 85h52M44 78h40l-5-13-8-7 7-14-10-10 3-13-8-8-7 8 3 13-10 10 7 14-8 7z" fill={lavender} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="m48 28-7-12 11 4 8-13 8 13 12-4-8 13" fill={gold} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="58" cy="48" r="2" fill={ink} />
      <circle cx="70" cy="48" r="2" fill={ink} />
      <path d="M58 56q6 5 12 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M33 90h62" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function Checkers() {
  return (
    <>
      <circle cx="47" cy="61" r="27" fill={coral} stroke={ink} strokeWidth="4" />
      <circle cx="47" cy="61" r="19" fill="none" stroke="#fff7e8" strokeWidth="2" opacity=".8" />
      <circle cx="41" cy="57" r="2" fill={ink} />
      <circle cx="53" cy="57" r="2" fill={ink} />
      <path d="M41 66q6 5 12 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="88" cy="54" r="27" fill={ink} stroke={ink} strokeWidth="4" />
      <circle cx="88" cy="54" r="19" fill="none" stroke="#fff7e8" strokeWidth="2" opacity=".8" />
      <circle cx="82" cy="50" r="2" fill={ivory} />
      <circle cx="94" cy="50" r="2" fill={ivory} />
      <path d="M82 59q6 5 12 0" fill="none" stroke={ivory} strokeWidth="2.5" strokeLinecap="round" />
      <path d="m75 21 5-9 8 7 8-7 5 9" fill={gold} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
    </>
  );
}

function Ludo() {
  const tokens = [
    { x: 37, y: 38, color: coral },
    { x: 88, y: 38, color: mint },
    { x: 37, y: 79, color: gold },
    { x: 88, y: 79, color: lavender },
  ];
  return (
    <>
      {tokens.map(({ x, y, color }) => (
        <g key={`${x}-${y}`}>
          <path d={`M${x - 12} ${y + 22}v-10a12 12 0 1 1 24 0v10z`} fill={color} stroke={ink} strokeWidth="3" />
          <Face x={x} y={y - 1} color={color} radius={11} />
        </g>
      ))}
    </>
  );
}

function Battleship() {
  return (
    <>
      <path d="M15 71h98l-13 19H31z" fill={coral} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M38 69V48h22V36h20v33M82 50h17v19" fill={ivory} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M47 48V31l18 17" fill={gold} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <Face x={70} y={56} color={ivory} radius={10} />
      <path d="M26 98q11-6 22 0t22 0 22 0 22 0" fill="none" stroke={mint} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function MemoryMatch() {
  return (
    <>
      <g transform="rotate(-9 47 58)">
        <rect x="17" y="21" width="48" height="70" rx="8" fill={coral} stroke={ink} strokeWidth="3.5" />
        <Face x={41} y={55} color="#FFF1CC" radius={16} />
        <path d="m27 32 6-5 6 5-6 5z" fill={gold} />
      </g>
      <g transform="rotate(8 86 55)">
        <rect x="64" y="18" width="48" height="70" rx="8" fill={mint} stroke={ink} strokeWidth="3.5" />
        <Face x={88} y={52} color="#FFF1CC" radius={16} />
        <path d="m74 29 6-5 6 5-6 5z" fill={gold} />
      </g>
      <path d="m62 9 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={gold} stroke={ink} strokeWidth="1.5" />
    </>
  );
}

function Gomoku() {
  return (
    <>
      <path d="M14 31h100M14 56h100M14 81h100M39 18v76M64 18v76M89 18v76" stroke={ink} strokeWidth="2" opacity=".45" />
      <circle cx="39" cy="31" r="11" fill={ivory} stroke={ink} strokeWidth="3" />
      <circle cx="64" cy="56" r="13" fill={coral} stroke={ink} strokeWidth="3" />
      <circle cx="89" cy="81" r="11" fill={ink} stroke={ink} strokeWidth="3" />
      <circle cx="60" cy="53" r="1.7" fill={ivory} />
      <circle cx="68" cy="53" r="1.7" fill={ivory} />
      <path d="M60 60q4 4 8 0" fill="none" stroke={ivory} strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function DotsAndBoxes() {
  return (
    <>
      <path d="M27 27h74v58H27z" fill={mint} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M27 27h74M27 56h74M64 27v58" stroke={ivory} strokeWidth="4" />
      {[ [27,27], [64,27], [101,27], [27,56], [64,56], [101,56], [27,85], [64,85], [101,85] ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={coral} stroke={ink} strokeWidth="2" />
      ))}
      <Face x={82} y={42} color={gold} radius={10} />
    </>
  );
}

function QuickGame() {
  return (
    <>
      <rect x="24" y="22" width="54" height="68" rx="9" fill={ivory} stroke={ink} strokeWidth="4" transform="rotate(-10 24 22)" />
      <rect x="51" y="18" width="54" height="68" rx="9" fill={lavender} stroke={ink} strokeWidth="4" transform="rotate(9 51 18)" />
      <path d="m40 46 6 6-6 6-6-6zm43-8 6 6-6 6-6-6z" fill={gold} stroke={ink} strokeWidth="2.5" />
      <circle cx="61" cy="72" r="13" fill={coral} stroke={ink} strokeWidth="3" />
      <path d="M55 72q6 7 12 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="108" cy="88" r="5" fill={mint} stroke={ink} strokeWidth="2" />
    </>
  );
}

const DRAWINGS: Record<GameId, () => JSX.Element> = {
  'tic-tac-toe': TicTacToe,
  'rock-paper-scissors': RockPaperScissors,
  'connect-four': ConnectFour,
  chess: Chess,
  checkers: Checkers,
  ludo: Ludo,
  battleship: Battleship,
  'memory-match': MemoryMatch,
  gomoku: Gomoku,
  'dots-and-boxes': DotsAndBoxes,
  nim: QuickGame,
  'word-scramble': QuickGame,
  'number-guess': QuickGame,
  'quick-math': QuickGame,
  'mini-trivia': QuickGame,
  'high-card': QuickGame,
  'coin-flip': QuickGame,
  'reaction-race': QuickGame,
  'simon-memory': QuickGame,
  'color-tap': QuickGame,
};

const LABELS: Record<GameId, string> = {
  'tic-tac-toe': 'Tic Tac Toe X and O rivals',
  'rock-paper-scissors': 'Rock Paper Scissors character trio',
  'connect-four': 'Connect Four friendly discs',
  chess: 'Chess king mascot',
  checkers: 'Checkers piece rivals',
  ludo: 'Ludo token team',
  battleship: 'Battleship captain',
  'memory-match': 'Memory Match character cards',
  gomoku: 'Gomoku stone mascot',
  'dots-and-boxes': 'Dots and Boxes mascot',
  nim: 'Nim stone challenge',
  'word-scramble': 'Word Scramble card game',
  'number-guess': 'Number Guess game',
  'quick-math': 'Quick Math game',
  'mini-trivia': 'Mini Trivia game',
  'high-card': 'High Card game',
  'coin-flip': 'Coin Flip Duel game',
  'reaction-race': 'Reaction Race game',
  'simon-memory': 'Simon Memory game',
  'color-tap': 'Color Tap game',
};

export default function GameMascot({ gameId, className = 'h-28 w-28' }: { gameId: GameId; className?: string }) {
  const Drawing = DRAWINGS[gameId];
  return (
    <svg
      className={className}
      viewBox="0 0 128 112"
      role="img"
      aria-label={LABELS[gameId]}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{LABELS[gameId]}</title>
      <Drawing />
    </svg>
  );
}
