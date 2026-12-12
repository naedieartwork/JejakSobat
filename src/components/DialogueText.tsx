import React from 'react';
import { motion } from 'framer-motion';

interface DialogueTextProps {
  text: string;
  slideId: number;
  replayCount?: number;
  durationSec?: number | null;
  breathPauseAfterToken?: string;
  breathPauseSec?: number;
}

const KEYWORD_STYLES: Array<{ phrase: string; className: string }> = [
  {
    phrase: 'Hexago Park',
    className: 'text-emerald-700 font-extrabold',
  },
  {
    phrase: 'Taman Satwa',
    className: 'text-emerald-700 font-extrabold',
  },
  {
    phrase: 'para satwa',
    className: 'text-orange-600 font-extrabold',
  },
  {
    phrase: 'labirin',
    className: 'text-amber-700 font-extrabold',
  },
  {
    phrase: 'makanan',
    className: 'text-red-600 font-extrabold',
  },
  {
    phrase: 'daging ayam',
    className: 'text-orange-700 font-extrabold',
  },
  {
    phrase: 'buah jeruk',
    className: 'text-orange-600 font-extrabold',
  },
  {
    phrase: 'jajanan terbuka',
    className: 'text-rose-600 font-extrabold',
  },
  {
    phrase: 'pintu utama',
    className: 'text-emerald-700 font-extrabold',
  },
  {
    phrase: 'telur',
    className: 'text-amber-700 font-extrabold',
  },
  {
    phrase: 'bayam',
    className: 'text-emerald-700 font-extrabold',
  },
  {
    phrase: 'susu',
    className: 'text-sky-700 font-extrabold',
  },
];

interface Token {
  text: string;
  highlightClass?: string;
}

function tokenizeDialogue(input: string): Token[] {
  const tokens: Token[] = [];
  let cursor = 0;

  while (cursor < input.length) {
    if (input[cursor] === ' ') {
      cursor += 1;
      continue;
    }

    const matchedKeyword = KEYWORD_STYLES.find((kw) =>
      input.slice(cursor).toLowerCase().startsWith(kw.phrase.toLowerCase())
    );

    if (matchedKeyword) {
      const exactSlice = input.slice(
        cursor,
        cursor + matchedKeyword.phrase.length
      );
      tokens.push({
        text: exactSlice,
        highlightClass: matchedKeyword.className,
      });
      cursor += matchedKeyword.phrase.length;
    } else {
      const nextSpace = input.indexOf(' ', cursor);
      const end = nextSpace === -1 ? input.length : nextSpace;
      const word = input.slice(cursor, end);

      tokens.push({ text: word });
      cursor = end;
    }
  }

  return tokens;
}

export const DialogueText: React.FC<DialogueTextProps> = ({
  text,
  slideId,
  replayCount = 0,
  durationSec,
  breathPauseAfterToken,
  breathPauseSec = 0.45,
}) => {
  const tokens = tokenizeDialogue(text);

  const pauseTokenIndex = breathPauseAfterToken
    ? tokens.findIndex((token) => token.text.includes(breathPauseAfterToken))
    : -1;
  const activeBreathPause = pauseTokenIndex >= 0 ? breathPauseSec : 0;

  // Estimate fallback duration if metadata isn't ready yet
  const targetTotalSec =
    durationSec && Number.isFinite(durationSec) && durationSec > 0
      ? durationSec
      : Math.max(2.2, tokens.length * 0.25 + activeBreathPause);

  // Finish revealing words cleanly just before the audio clip ends
  const revealWindowSec = Math.max(
    0.9,
    targetTotalSec - 0.35 - activeBreathPause
  );
  const stepDelay =
    tokens.length > 1 ? revealWindowSec / (tokens.length - 1) : 0;

  return (
    <p
      aria-live="polite"
      className="text-slate-800 font-bold text-base sm:text-lg lg:text-xl leading-snug sm:leading-relaxed"
    >
      {tokens.map((token, idx) => {
        const extraPause =
          pauseTokenIndex >= 0 && idx > pauseTokenIndex ? activeBreathPause : 0;
        const delay = idx * stepDelay + extraPause;

        return (
          <React.Fragment key={`${slideId}-${replayCount}-${idx}`}>
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.22,
                delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`inline-block ${token.highlightClass ?? ''}`}
            >
              {token.text}
            </motion.span>
            {idx < tokens.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </p>
  );
};
