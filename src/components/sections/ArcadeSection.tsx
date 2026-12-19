import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Pause } from 'lucide-react';
import { SectionHeader } from '../animations/SectionHeader';
import { HudPanel } from '../hud/HudPanel';
import {
  createSandRun,
  MAX_LIVES,
  SAND_RUN_HEIGHT,
  SAND_RUN_WIDTH,
  type SandRunHandle,
  type SandRunResult,
} from '../arcade/sandRunEngine';
import {
  BOARD_SIZE,
  NAME_MAX_LENGTH,
  cleanPilotName,
  rankScores,
  type ScoreEntry,
} from '../../../api/_lib/scoreRules';

type Phase = 'menu' | 'playing' | 'paused' | 'over';

interface RunSummary {
  score: number;
  rank: number | null;
  isTop: boolean;
}

const LOCAL_SCORES_KEY = 'sandrun.scores.v1';
const LOCAL_PILOT_KEY = 'sandrun.pilot';

// The game screen stays dark in every site theme, so its overlays use fixed colors.
const SCREEN = {
  text: '#EFE6D8',
  muted: 'rgba(239, 230, 216, 0.72)',
  accent: '#E0983F',
  accentContrast: '#14100C',
  surface: '#1F1812',
  border: 'rgba(224, 152, 63, 0.5)',
  danger: '#FF7A6E',
};

function readLocalScores(): ScoreEntry[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LOCAL_SCORES_KEY) || '[]');
    return Array.isArray(parsed) ? rankScores(parsed as ScoreEntry[], 10) : [];
  } catch {
    return [];
  }
}

function writeLocalScores(entries: ScoreEntry[]): void {
  try {
    window.localStorage.setItem(LOCAL_SCORES_KEY, JSON.stringify(entries));
  } catch {
    /* storage unavailable (private mode): the run still shows for this visit */
  }
}

const formatScore = (value: number) => value.toLocaleString('en-US');

export const ArcadeSection: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SandRunHandle | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const overPanelRef = useRef<HTMLDivElement | null>(null);
  const resumeButtonRef = useRef<HTMLButtonElement | null>(null);
  const pilotRef = useRef('');
  const runIdRef = useRef(0);

  const [phase, setPhase] = useState<Phase>('menu');
  const [nameDraft, setNameDraft] = useState('');
  const [nameError, setNameError] = useState('');
  const [pilot, setPilot] = useState('');
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [localScores, setLocalScores] = useState<ScoreEntry[]>([]);
  const [sharedScores, setSharedScores] = useState<ScoreEntry[] | null>(null);
  const [boardLoaded, setBoardLoaded] = useState(false);

  const isShared = sharedScores !== null;
  const board = (isShared ? sharedScores : localScores).slice(0, BOARD_SIZE);
  const topEntry = board[0];

  // Load the remembered pilot name, this device's runs, and the shared board
  useEffect(() => {
    let cancelled = false;
    setLocalScores(readLocalScores());
    try {
      const remembered = cleanPilotName(window.localStorage.getItem(LOCAL_PILOT_KEY));
      if (remembered) setNameDraft(remembered);
    } catch {
      /* storage unavailable */
    }

    fetch('/api/scores', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled) return;
        if (json?.ok && json.shared && Array.isArray(json.scores)) {
          setSharedScores(rankScores(json.scores as ScoreEntry[]));
        }
      })
      .catch(() => {
        /* offline or API missing: fall back to this device's scores */
      })
      .finally(() => {
        if (!cancelled) setBoardLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleGameOver = useCallback((result: SandRunResult) => {
    const name = pilotRef.current;
    const runId = runIdRef.current;

    // Always keep the run on this device first, so it is never lost if the network fails
    let localRank: number | null = null;
    if (result.score > 0) {
      const merged = rankScores([...readLocalScores(), { name, score: result.score }], 10);
      writeLocalScores(merged);
      setLocalScores(merged);
      const idx = merged.findIndex((e) => e.name === name && e.score === result.score);
      localRank = idx === -1 ? null : idx + 1;
    }
    setSummary({ score: result.score, rank: localRank, isTop: localRank === 1 });
    setPhase('over');

    if (result.score <= 0) return;

    fetch('/api/scores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ name, score: result.score, durationMs: result.durationMs }),
    })
      .then((res) => res.json().catch(() => null))
      .then((json) => {
        if (!json || !json.shared || !Array.isArray(json.scores)) return;
        const scores = rankScores(json.scores as ScoreEntry[]);
        setSharedScores(scores);
        if (!json.ok || runIdRef.current !== runId) return;
        const first = scores[0];
        setSummary({
          score: result.score,
          rank: typeof json.rank === 'number' ? json.rank : null,
          isTop: Boolean(first && first.name === name && first.score === result.score),
        });
      })
      .catch(() => {
        /* keep the local result */
      });
  }, []);

  const handlePauseChange = useCallback((paused: boolean) => {
    setPhase((current) => {
      if (paused && current === 'playing') return 'paused';
      if (!paused && current === 'paused') return 'playing';
      return current;
    });
  }, []);

  // Create the engine once; it pauses and stops drawing whenever the screen scrolls out of view
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const engine = createSandRun(canvas, {
      onGameOver: handleGameOver,
      onPauseChange: handlePauseChange,
    });
    engineRef.current = engine;

    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) engine.setVisible(entry.isIntersecting);
        },
        { threshold: 0.15 }
      );
      observer.observe(stage);
    }

    return () => {
      observer?.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, [handleGameOver, handlePauseChange]);

  // Keyboard focus follows the overlays. The result panel itself takes focus (not its button),
  // so a Space key still held from firing cannot restart the run before the score is seen.
  useEffect(() => {
    if (phase === 'over') overPanelRef.current?.focus({ preventScroll: true });
    if (phase === 'paused') resumeButtonRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const launch = (name: string) => {
    pilotRef.current = name;
    runIdRef.current += 1;
    setPilot(name);
    setSummary(null);
    setPhase('playing');
    (document.activeElement as HTMLElement | null)?.blur?.();
    // Bring the whole screen into view so the ship is not hidden under the fixed bars
    stageRef.current?.scrollIntoView({ block: 'center', behavior: 'auto' });
    engineRef.current?.start();
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const name = cleanPilotName(nameDraft);
    if (!name) {
      setNameError(`Enter a pilot name of 2 to ${NAME_MAX_LENGTH} characters.`);
      nameInputRef.current?.focus();
      return;
    }
    setNameError('');
    setNameDraft(name);
    try {
      window.localStorage.setItem(LOCAL_PILOT_KEY, name);
    } catch {
      /* storage unavailable */
    }
    launch(name);
  };

  const handleRename = () => {
    engineRef.current?.toMenu();
    setSummary(null);
    setPhase('menu');
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
      nameInputRef.current?.select();
    }, 0);
  };

  const rankLine = !summary
    ? ''
    : summary.score <= 0
    ? 'No raiders down — no score this run'
    : summary.isTop
    ? `${pilot} holds the top spot`
    : summary.rank
    ? `${pilot} — rank ${summary.rank} on the board`
    : `${pilot} — run recorded`;

  const overlayClass =
    'absolute inset-0 flex flex-col items-center justify-center-safe overflow-y-auto px-4 py-4 sm:px-6 sm:py-8 text-center';
  const overlayStyle: React.CSSProperties = {
    backgroundColor: 'rgba(15, 11, 8, 0.8)',
    color: SCREEN.text,
  };
  const primaryButtonClass =
    'chamfer-sm px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFE6D8]';
  const primaryButtonStyle: React.CSSProperties = {
    backgroundColor: SCREEN.accent,
    color: SCREEN.accentContrast,
  };

  return (
    <section
      id="arcade"
      className="relative py-24 md:py-32 px-5 sm:px-8 lg:pl-36 lg:pr-16 border-t"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeader
          index="07"
          kicker="ARCADE"
          title="SAND RUN"
          subtitle="Raiders are coming in over the ridge, and they shoot back. Give your callsign, take the skimmer out and see how long your three lives last."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Game screen */}
          <div className="lg:col-span-7">
            <div
              ref={stageRef}
              className="chamfer-md relative mx-auto lg:mx-0 overflow-hidden"
              style={{
                // Sized so the whole screen fits between the fixed header and the bottom strip
                width: `min(100%, ${SAND_RUN_WIDTH}px, max(260px, calc((100svh - var(--arcade-chrome, 190px)) * ${SAND_RUN_WIDTH} / ${SAND_RUN_HEIGHT})))`,
                aspectRatio: `${SAND_RUN_WIDTH} / ${SAND_RUN_HEIGHT}`,
                backgroundColor: '#120D09',
                border: '1px solid var(--border-strong)',
              }}
            >
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="Sand Run game screen"
                className="block h-full w-full select-none"
                style={{ touchAction: phase === 'playing' ? 'none' : 'auto' }}
              />

              {phase === 'playing' && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.setPaused(true)}
                  aria-label="Pause game"
                  className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(20, 14, 8, 0.6)',
                    border: `1px solid ${SCREEN.border}`,
                    color: SCREEN.text,
                  }}
                >
                  <Pause className="h-4 w-4" />
                </button>
              )}

              {phase === 'menu' && (
                <div className={overlayClass} style={overlayStyle}>
                  <h3 className="font-display text-xl sm:text-2xl uppercase tracking-[0.14em]">
                    Sand Run
                  </h3>
                  <p className="mt-2 mb-5 max-w-[30ch] text-sm leading-relaxed" style={{ color: SCREEN.muted }}>
                    Enter a pilot name to fly. Your score goes on the board under this name.
                  </p>
                  <form onSubmit={handleStart} noValidate className="flex w-full flex-col items-center">
                    <label
                      htmlFor="arcade-pilot-name"
                      className="mb-2 font-mono text-[0.6875rem] uppercase tracking-[0.2em]"
                      style={{ color: SCREEN.muted }}
                    >
                      Pilot name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="arcade-pilot-name"
                      type="text"
                      value={nameDraft}
                      onChange={(e) => {
                        setNameDraft(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      maxLength={NAME_MAX_LENGTH * 2}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="e.g. NOVA"
                      aria-invalid={Boolean(nameError)}
                      aria-describedby="arcade-pilot-error"
                      className="w-full max-w-[260px] px-3 py-3 text-center font-mono text-base tracking-[0.08em] outline-none focus-visible:outline-2 focus-visible:outline-[#E0983F]"
                      style={{
                        backgroundColor: SCREEN.surface,
                        border: `1px solid ${SCREEN.border}`,
                        color: SCREEN.text,
                      }}
                    />
                    <div
                      id="arcade-pilot-error"
                      role="alert"
                      className="mt-2 mb-2 min-h-[18px] font-mono text-xs"
                      style={{ color: SCREEN.danger }}
                    >
                      {nameError}
                    </div>
                    <button type="submit" className={primaryButtonClass} style={primaryButtonStyle}>
                      Launch
                    </button>
                  </form>
                </div>
              )}

              {phase === 'paused' && (
                <div className={overlayClass} style={overlayStyle}>
                  <h3 className="font-display text-xl sm:text-2xl uppercase tracking-[0.14em]">Paused</h3>
                  <p className="mt-2 mb-5 text-sm" style={{ color: SCREEN.muted }}>
                    Press P or use the button to keep flying.
                  </p>
                  <button
                    ref={resumeButtonRef}
                    type="button"
                    onClick={() => engineRef.current?.setPaused(false)}
                    className={primaryButtonClass}
                    style={primaryButtonStyle}
                  >
                    Resume
                  </button>
                </div>
              )}

              {phase === 'over' && summary && (
                <div
                  ref={overPanelRef}
                  tabIndex={-1}
                  role="group"
                  aria-label="Run result"
                  className={`${overlayClass} outline-none`}
                  style={overlayStyle}
                >
                  <h3 className="font-display text-xl sm:text-2xl uppercase tracking-[0.14em]">
                    {summary.isTop ? 'New top score' : 'Game over'}
                  </h3>
                  <div
                    className="mt-2 font-display text-4xl sm:text-5xl tabular-nums"
                    style={{ color: SCREEN.accent }}
                  >
                    {formatScore(summary.score)}
                  </div>
                  <p
                    className="mt-2 mb-5 font-mono text-xs uppercase tracking-[0.1em] break-words max-w-full"
                    aria-live="polite"
                  >
                    {rankLine}
                  </p>
                  <button
                    type="button"
                    onClick={() => launch(pilotRef.current)}
                    className={primaryButtonClass}
                    style={primaryButtonStyle}
                  >
                    Fly again
                  </button>
                  <button
                    type="button"
                    onClick={handleRename}
                    className="mt-4 font-mono text-[0.6875rem] uppercase tracking-[0.12em] underline underline-offset-4"
                    style={{ color: SCREEN.muted }}
                  >
                    Change pilot name
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Score board and controls */}
          <div className="lg:col-span-5 space-y-4">
            <HudPanel accentCorner>
              <div className="p-5 md:p-6">
                <div
                  className="mb-3 font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  Top score
                </div>
                {topEntry ? (
                  <>
                    <div
                      className="font-display text-3xl md:text-4xl tabular-nums"
                      style={{ color: 'var(--accent)' }}
                    >
                      {formatScore(topEntry.score)}
                    </div>
                    <div className="mt-2 font-mono text-sm tracking-[0.08em] break-words" style={{ color: 'var(--text)' }}>
                      {topEntry.name}
                    </div>
                  </>
                ) : (
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {boardLoaded
                      ? 'No score yet. The first pilot to finish a run takes the top spot.'
                      : 'Loading the board…'}
                  </p>
                )}
              </div>
            </HudPanel>

            <HudPanel>
              <div className="p-5 md:p-6">
                <div
                  className="mb-3 font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  Best pilots
                </div>
                {board.length > 0 ? (
                  <ol className="font-mono text-[0.8125rem]">
                    {board.map((entry, i) => {
                      const mine = Boolean(pilot) && entry.name === pilot;
                      return (
                        <li
                          key={`${entry.name}-${entry.score}`}
                          className="grid grid-cols-[28px_1fr_auto] gap-2 py-2 border-b last:border-b-0"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <span className="tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span
                            className="truncate"
                            style={{ color: mine ? 'var(--accent)' : 'var(--text)' }}
                          >
                            {entry.name}
                          </span>
                          <span className="tabular-nums" style={{ color: 'var(--accent)' }}>
                            {formatScore(entry.score)}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    {boardLoaded ? 'The board is empty.' : 'Loading the board…'}
                  </p>
                )}
                {boardLoaded && !isShared && (
                  <p className="mt-3 font-mono text-[0.6875rem] leading-relaxed" style={{ color: 'var(--text-subtle)' }}>
                    Scores are being kept on this device.
                  </p>
                )}
              </div>
            </HudPanel>

            <HudPanel>
              <div className="p-5 md:p-6">
                <div
                  className="mb-3 font-mono text-[0.6875rem] uppercase tracking-[0.22em]"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  How to play
                </div>
                <p className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    {Array.from({ length: MAX_LIVES }, (_, i) => (
                      <Heart key={i} className="h-4 w-4" fill="#FF4D6A" stroke="#FF4D6A" />
                    ))}
                  </span>
                  <span>
                    You have {MAX_LIVES} lives. Every hit takes one, and the run ends when all are gone.
                  </span>
                </p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[0.8125rem]">
                  <dt className="font-mono whitespace-nowrap" style={{ color: 'var(--text)' }}>← → ↑ ↓ / WASD</dt>
                  <dd style={{ color: 'var(--text-muted)' }}>Steer the skimmer</dd>
                  <dt className="font-mono" style={{ color: 'var(--text)' }}>Space</dt>
                  <dd style={{ color: 'var(--text-muted)' }}>Hold to fire</dd>
                  <dt className="font-mono" style={{ color: 'var(--text)' }}>Mouse</dt>
                  <dd style={{ color: 'var(--text-muted)' }}>Move to steer, hold click to fire</dd>
                  <dt className="font-mono" style={{ color: 'var(--text)' }}>Touch</dt>
                  <dd style={{ color: 'var(--text-muted)' }}>Drag to steer and fire</dd>
                  <dt className="font-mono" style={{ color: 'var(--text)' }}>P</dt>
                  <dd style={{ color: 'var(--text-muted)' }}>Pause</dd>
                </dl>
              </div>
            </HudPanel>
          </div>
        </div>
      </div>
    </section>
  );
};
