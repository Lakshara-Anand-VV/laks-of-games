export type GameId =
  | 'tic-tac-toe'
  | 'rock-paper-scissors'
  | 'connect-four'
  | 'chess'
  | 'checkers'
  | 'ludo'
  | 'battleship'
  | 'memory-match'
  | 'gomoku'
  | 'dots-and-boxes';

export type GameInfo = {
  id: GameId;
  name: string;
  tagline: string;
  description: string;
  howToPlay: string;
  players: string;
  maxPlayers: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: 'Classic' | 'Board' | 'Strategy' | 'Party';
  color: string;
};

export const GAMES: GameInfo[] = [
  {
    id: 'tic-tac-toe',
    name: 'Tic Tac Toe',
    tagline: 'Three in a row wins it all',
    description: 'The timeless duel of X and O on a 3x3 grid. Simple to learn, hard to master.',
    howToPlay: 'Take turns placing X or O in an empty square. Get three in a row horizontally, vertically, or diagonally to win.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Easy',
    category: 'Classic',
    color: 'bg-rose-100 text-rose-900',
  },
  {
    id: 'rock-paper-scissors',
    name: 'Rock Paper Scissors',
    tagline: 'Best of 3 or 5, no excuses',
    description: 'Choose in secret, reveal together, and out-guess your friend across rounds.',
    howToPlay: 'Choose rock, paper, or scissors without seeing your opponent’s choice. Rock beats scissors, scissors beat paper, and paper beats rock. First to win 2 rounds (best of 3) or 3 rounds (best of 5) wins.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Easy',
    category: 'Party',
    color: 'bg-amber-100 text-amber-900',
  },
  {
    id: 'connect-four',
    name: 'Connect Four',
    tagline: 'Drop discs, build a line of four',
    description: 'Stack discs into columns and be the first to connect four in any direction.',
    howToPlay: 'Choose a column to drop your disc. Connect four of your discs horizontally, vertically, or diagonally before your opponent.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Easy',
    category: 'Classic',
    color: 'bg-emerald-100 text-emerald-900',
  },
  {
    id: 'chess',
    name: 'Chess',
    tagline: 'The ultimate battle of minds',
    description: 'Full online chess with castling, en passant, promotion, check and checkmate.',
    howToPlay: 'White moves first. Select one of your pieces, then a highlighted legal square. Checkmate your opponent’s king to win; you can also offer a draw or resign.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Hard',
    category: 'Board',
    color: 'bg-violet-100 text-violet-900',
  },
  {
    id: 'checkers',
    name: 'Checkers',
    tagline: 'Jump, capture, promote to king',
    description: 'Classic diagonal captures with multi-jumps and king promotion on an 8x8 board.',
    howToPlay: 'Move your pieces diagonally on dark squares. Jump opposing pieces to capture them; captures are required when available. Reach the far edge to become a king. Win by capturing all opposing pieces or blocking every move.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Medium',
    category: 'Board',
    color: 'bg-rose-100 text-rose-900',
  },
  {
    id: 'ludo',
    name: 'Ludo',
    tagline: 'Race your tokens home',
    description: 'Roll the dice, capture rivals and race all four tokens home. 2 to 4 players.',
    howToPlay: 'Roll a 6 to move a token out of base, then move a token by the dice roll. Land on an opponent to send them home; roll a 6 for another turn. Get all four tokens home first.',
    players: '2-4 players',
    maxPlayers: 4,
    difficulty: 'Medium',
    category: 'Board',
    color: 'bg-amber-100 text-amber-900',
  },
  {
    id: 'battleship',
    name: 'Battleship',
    tagline: 'Hide your fleet, hunt theirs',
    description: 'Place ships secretly, call your shots and sink the enemy fleet first.',
    howToPlay: 'Place your fleet, then take turns firing at a square on the enemy grid. Hits reveal ship sections; sink every enemy ship section to win.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Medium',
    category: 'Strategy',
    color: 'bg-emerald-100 text-emerald-900',
  },
  {
    id: 'memory-match',
    name: 'Memory Match',
    tagline: 'Flip, remember, collect pairs',
    description: 'Take turns flipping cards and score a point for every pair you uncover.',
    howToPlay: 'Flip two cards each turn to find matching characters. A match earns a point and another turn; otherwise, remember the cards and let your opponent play. The most pairs wins.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Easy',
    category: 'Party',
    color: 'bg-violet-100 text-violet-900',
  },
  {
    id: 'gomoku',
    name: 'Gomoku',
    tagline: 'Five stones in a row',
    description: 'Place stones on a 15x15 board and be the first to line up five in a row.',
    howToPlay: 'Take turns placing one stone on an empty intersection. Be the first to connect five stones in a row horizontally, vertically, or diagonally.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Medium',
    category: 'Strategy',
    color: 'bg-slate-800 text-slate-100',
  },
  {
    id: 'dots-and-boxes',
    name: 'Dots and Boxes',
    tagline: 'Claim boxes, chain your turns',
    description: 'Draw lines between dots, complete boxes for points and keep the streak alive.',
    howToPlay: 'Take turns drawing one line between neighboring dots. Complete the fourth side of a box to claim it and take another turn. The player with the most boxes wins.',
    players: '2 players',
    maxPlayers: 2,
    difficulty: 'Medium',
    category: 'Strategy',
    color: 'bg-amber-100 text-amber-900',
  },
];

export function getGame(id: string): GameInfo | undefined {
  return GAMES.find((g) => g.id === id);
}
