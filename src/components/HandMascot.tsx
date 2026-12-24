export type HandChoice = 'rock' | 'paper' | 'scissors';

const LABELS: Record<HandChoice, string> = {
  rock: 'Rock character',
  paper: 'Paper character',
  scissors: 'Scissors character',
};

export default function HandMascot({ choice, className = 'h-12 w-12' }: { choice: HandChoice; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" role="img" aria-label={LABELS[choice]} xmlns="http://www.w3.org/2000/svg">
      <title>{LABELS[choice]}</title>
      {choice === 'rock' && (
        <>
          <path d="M13 44 12 30q0-5 5-5h4l2-9q1-4 5-3 4 1 3 5l-1 7 3-13q1-4 5-3 4 1 3 5l-2 12 4-8q2-4 5-2 4 2 2 6l-5 18q-3 13-14 13H24q-10 0-11-9z" fill="#AAA8B8" stroke="#20233D" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="25" cy="38" r="2" fill="#20233D" /><circle cx="37" cy="38" r="2" fill="#20233D" />
          <path d="M26 45q5 4 10 0" fill="none" stroke="#20233D" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {choice === 'paper' && (
        <>
          <path d="M17 9h23l11 11v35H17z" fill="#FFF7E8" stroke="#20233D" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M40 9v12h11" fill="#B9A7F4" stroke="#20233D" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="27" cy="34" r="2.3" fill="#20233D" /><circle cx="40" cy="34" r="2.3" fill="#20233D" />
          <path d="M28 43q5 5 10 0" fill="none" stroke="#20233D" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {choice === 'scissors' && (
        <>
          <path d="m24 38 24-27M40 40 14 15" stroke="#20233D" strokeWidth="5" strokeLinecap="round" />
          <path d="m20 37 7 6-10 12q-5 5-10 0-4-5 1-10zM39 38l7-6 12 10q5 5 0 10-5 4-10-1z" fill="#F36F6F" stroke="#20233D" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="18" cy="47" r="2" fill="#20233D" /><circle cx="48" cy="47" r="2" fill="#20233D" />
        </>
      )}
    </svg>
  );
}
