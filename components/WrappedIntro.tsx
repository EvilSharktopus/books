"use client";

import { useEffect, useState } from "react";

// The opening of Bookmarked: a closed book with the reader's photo (if they
// have one) and the title on its cover. It waits there until the viewer taps
// or clicks. Then the cover swings open, a few pages turn, and the first
// slide takes over. A second tap skips the rest.

const OPEN_MS = 3300;
const PAGES = [0, 1, 2, 3];

export default function WrappedIntro({
  name,
  year,
  photo,
  onDone,
}: {
  name: string;
  year: number;
  /** Cover photo (URL or data URL). Falls back to a designed cover. */
  photo?: string | null;
  onDone: () => void;
}) {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!opened) return;
    const t = setTimeout(onDone, OPEN_MS);
    return () => clearTimeout(t);
  }, [opened, onDone]);

  function handleTap() {
    if (opened) return onDone(); // second tap skips
    // No page-turning for viewers who prefer reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onDone();
    setOpened(true);
  }

  return (
    <button
      type="button"
      onClick={handleTap}
      aria-label={`${name}, Bookmarked, Books ${year}. ${opened ? "Tap to skip." : "Tap to open."}`}
      className={`relative w-full h-[32rem] flex items-center justify-center cursor-pointer overflow-hidden ${opened ? "wi-open" : ""}`}
    >
      <style>{`
        .wi-scene { perspective: 1600px; }
        .wi-book { position: relative; width: 10rem; height: 15rem; transform-style: preserve-3d;
          animation: wiRise .7s cubic-bezier(.34,1.4,.64,1) both; }
        .wi-leaf { position: absolute; inset: 0; transform-origin: left center; transform-style: preserve-3d; }
        .wi-face { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 3px 8px 8px 3px; overflow: hidden; }
        .wi-back { transform: rotateY(180deg); border-radius: 8px 3px 3px 8px; }
        .wi-cover { z-index: 10; }
        .wi-paper { background: linear-gradient(90deg, #e9e2d0 0%, #faf6ea 12%, #fdfaf1 100%); }
        .wi-paper-back { background: linear-gradient(270deg, #e9e2d0 0%, #faf6ea 12%, #fdfaf1 100%); }
        .wi-face.wi-paper, .wi-face.wi-paper-back { box-shadow: inset 0 0 0 1px #d8cfb8, 0 6px 14px #0004; }
        .wi-shade { position: absolute; inset: 0; background: linear-gradient(90deg, #0007, #0002 60%, #0000); opacity: 0; }
        .wi-lines { position: absolute; inset: 18% 14%; background: repeating-linear-gradient(#0000 0 9px, #c9c1ad 9px 10px); opacity: .7; }
        .wi-hint { animation: wiPulse 1.8s ease-in-out infinite; }

        /* Nothing below runs until the viewer taps. */
        .wi-open .wi-scene { animation: wiOut .45s ease-in 2.8s both; }
        .wi-open .wi-shift { animation: wiCentre 1s ease-in-out both; }
        .wi-open .wi-cover { animation: wiFlip 1s cubic-bezier(.45,.05,.3,1) both; }
        .wi-open .wi-page { animation: wiFlip .75s cubic-bezier(.45,.05,.3,1) both; animation-delay: inherit; }
        .wi-open .wi-shade { animation: wiShade .75s ease-in-out both; animation-delay: inherit; }
        .wi-open .wi-hint { display: none; }

        @keyframes wiRise { from { opacity: 0; transform: translateY(30px) scale(.85); } to { opacity: 1; transform: none; } }
        @keyframes wiCentre { to { transform: translateX(50%); } }
        @keyframes wiFlip { to { transform: rotateY(-180deg); } }
        @keyframes wiShade { 0% { opacity: 0; } 50% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes wiOut { to { opacity: 0; transform: scale(1.5); } }
        @keyframes wiPulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
      `}</style>
      <div className="wi-scene">
        <div className="wi-shift" style={{ transformStyle: "preserve-3d" }}>
          <div className="wi-book">
            {/* the page block the book rests on */}
            <div className="wi-face wi-paper">
              <div className="wi-lines" />
            </div>
            {PAGES.map((i) => (
              <div key={i} style={{ animationDelay: `${0.85 + i * 0.3}s`, position: "absolute", inset: 0, zIndex: 9 - i, transformStyle: "preserve-3d" }}>
                <div className="wi-leaf wi-page">
                  <div className="wi-face wi-paper" style={{ animationDelay: "inherit" }}>
                    <div className="wi-lines" />
                    <div className="wi-shade" />
                  </div>
                  <div className="wi-face wi-back wi-paper-back" style={{ animationDelay: "inherit" }}>
                    <div className="wi-lines" />
                    <div className="wi-shade" />
                  </div>
                </div>
              </div>
            ))}
            <div className="wi-leaf wi-cover">
              <div
                className="wi-face flex flex-col items-center text-center"
                style={{
                  background: "linear-gradient(150deg, #4c1d95 0%, #312e81 60%, #1e1b4b 100%)",
                  boxShadow: "0 10px 30px #0008",
                }}
              >
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="" className="absolute inset-0 w-full h-full object-cover" />
                )}
                {/* darkens the foot of the cover so the title reads over any photo */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: photo
                      ? "linear-gradient(180deg, #0000 45%, #1e1b4bcc 72%, #1e1b4b 100%)"
                      : "none",
                    boxShadow: "inset 0 0 0 2px #1e1b4b, inset 0 0 0 4px #fcd34d, inset 10px 0 14px -8px #0009",
                  }}
                />
                <div className={`relative flex flex-col items-center px-3 ${photo ? "mt-auto pb-4" : "my-auto"}`}>
                  {!photo && <span className="text-2xl mb-2">🔖</span>}
                  <span className="text-amber-300 font-extrabold text-2xl leading-tight break-words max-w-full drop-shadow">{name}</span>
                  <span className="text-white font-bold text-[13px] tracking-[0.22em] uppercase mt-1">Bookmarked</span>
                  <span className="text-white/80 text-[11px] tracking-[0.2em] uppercase mt-0.5">Books {year}</span>
                </div>
              </div>
              <div className="wi-face wi-back wi-paper-back" />
            </div>
          </div>
        </div>
      </div>
      <span className="wi-hint absolute bottom-5 inset-x-0 text-white text-sm font-semibold">
        <span className="sm:hidden">Tap to open</span>
        <span className="hidden sm:inline">Click to open</span>
      </span>
    </button>
  );
}
