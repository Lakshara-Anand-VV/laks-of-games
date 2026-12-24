import { useState } from 'react';
import { getAvatarList, getPlayerId, setAvatar as saveAvatar, setNickname } from '@/lib/identity';
import PlayerAvatar from '@/components/PlayerAvatar';

export default function NamePrompt({ onSave }: { onSave: (name: string) => void }) {
  const [name, setName] = useState('');
  const [avatar, setSelectedAvatar] = useState(getAvatarList()[0]);

  const submit = () => {
    const clean = name.trim().slice(0, 18);
    if (!clean) return;
    setNickname(clean);
    saveAvatar(avatar);
    getPlayerId();
    onSave(clean);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-arcade-navy/65 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md p-6 animate-victory">
        <h2 className="text-xl font-bold">Welcome to Lakhs of Games</h2>
        <p className="mt-1 text-sm text-slate-400">Choose your player look and a nickname before the first round.</p>
        <input
          className="input mt-5"
          placeholder="Your nickname"
          maxLength={18}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          autoFocus
        />
        <div className="mt-4 grid grid-cols-4 gap-2">
          {getAvatarList().map((a) => (
            <button
              key={a}
              onClick={() => setSelectedAvatar(a)}
              aria-label={`Choose ${a} avatar`}
              aria-pressed={avatar === a}
              className={`flex h-14 items-center justify-center rounded-xl border transition ${
                avatar === a ? 'border-sky-500 bg-slate-800' : 'border-slate-700 bg-slate-900 hover:bg-slate-800'
              }`}
            >
              <PlayerAvatar avatar={a} className="h-12 w-12" />
            </button>
          ))}
        </div>
        <button onClick={submit} disabled={!name.trim()} className="btn-primary mt-5 w-full">
          Start Playing
        </button>
      </div>
    </div>
  );
}
