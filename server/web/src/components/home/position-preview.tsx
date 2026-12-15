"use client";

import Image from "next/image";
import { useState } from "react";
import { Shuffle } from "lucide-react";

interface PreviewProps {
  examples: { white: string; black: string; alt: string; caption: string }[];
  labels: { boardLabel: string; white: string; black: string; independent: string; shuffle: string };
}

export function PositionPreview({ examples, labels }: PreviewProps) {
  const [index, setIndex] = useState(0);
  const position = examples[index];

  return (
    <div className="position-preview">
      <div className="preview-heading"><span className="preview-label">{labels.boardLabel}</span><span className="preview-format">CHESS960V2</span></div>
      <div className="preview-player"><span className="player-avatar player-black" aria-hidden="true">♟</span><div><strong>{labels.black}</strong><span>{position.black}</span></div><span className="player-choice">{labels.independent}</span></div>
      <div className="preview-board" role="img" aria-label={position.alt}>
        {Array.from({ length: 64 }, (_, square) => {
          const row = Math.floor(square / 8);
          const col = square % 8;
          const piece = row === 0 ? `b${position.black[col]}` : row === 1 ? "bP" : row === 6 ? "wP" : row === 7 ? `w${position.white[col]}` : null;
          return <div className={`preview-square ${(row + col) % 2 ? "square-dark" : "square-light"}`} key={square}>
            {col === 0 && <span className="rank-label">{8 - row}</span>}
            {row === 7 && <span className="file-label">{"abcdefgh"[col]}</span>}
            {piece && <Image src={`/pieces/${piece}.svg`} alt="" width={56} height={56} draggable={false} className="preview-piece" />}
          </div>;
        })}
      </div>
      <div className="preview-player"><span className="player-avatar player-white" aria-hidden="true">♟</span><div><strong>{labels.white}</strong><span>{position.white}</span></div><span className="player-choice">{labels.independent}</span></div>
      <div className="preview-bottom"><span aria-live="polite">{position.caption}</span><button type="button" className="preview-shuffle" onClick={() => setIndex((current) => (current + 1) % examples.length)}><Shuffle className="size-4" />{labels.shuffle}</button></div>
    </div>
  );
}
