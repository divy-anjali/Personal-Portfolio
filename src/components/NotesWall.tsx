import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  documentId,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export type NoteColor = 'blue' | 'yellow' | 'pink' | 'lavender' | 'green';

interface StickyNote {
  id: string;
  text: string;
  color: NoteColor;
  tilt: number;
}

const PAGE_SIZE = 40;
const NOTE_MIN_LENGTH = 2;
const NOTE_MAX_LENGTH = 200;
const COOLDOWN_MS = 60_000;
const COOLDOWN_STORAGE_KEY = 'wall_last_posted_at';

const LINK_REGEX =
  /(https?:\/\/|www\.|[a-z0-9-]+\.(com|org|net|io|dev|co|me|app|ai|xyz|info|biz|uk|in|edu|gov|ly|gg|to|cc|tv|us|ca|de|fr)\b)/i;

const COLOR_OPTIONS: { id: NoteColor; label: string; bg: string; dot: string; border: string }[] = [
  {
    id: 'blue',
    label: 'Blue',
    bg: '#1F2A3E',
    dot: '#7FA8E8',
    border: 'rgba(159, 193, 248, 0.24)',
  },
  {
    id: 'yellow',
    label: 'Yellow',
    bg: '#353020',
    dot: '#E6CF7E',
    border: 'rgba(235, 214, 138, 0.24)',
  },
  {
    id: 'pink',
    label: 'Pink',
    bg: '#38232E',
    dot: '#E597BA',
    border: 'rgba(238, 166, 198, 0.24)',
  },
  {
    id: 'lavender',
    label: 'Lavender',
    bg: '#2A253D',
    dot: '#BFA9EC',
    border: 'rgba(196, 179, 240, 0.26)',
  },
  {
    id: 'green',
    label: 'Green',
    bg: '#1F3329',
    dot: '#86C9A5',
    border: 'rgba(142, 210, 173, 0.24)',
  },
];

const COLOR_MAP: Record<NoteColor, { bg: string; border: string }> = {
  blue: { bg: '#1F2A3E', border: 'rgba(159, 193, 248, 0.24)' },
  yellow: { bg: '#353020', border: 'rgba(235, 214, 138, 0.24)' },
  pink: { bg: '#38232E', border: 'rgba(238, 166, 198, 0.24)' },
  lavender: { bg: '#2A253D', border: 'rgba(196, 179, 240, 0.26)' },
  green: { bg: '#1F3329', border: 'rgba(142, 210, 173, 0.24)' },
};

function isValidNoteColor(value: unknown): value is NoteColor {
  return (
    value === 'blue' ||
    value === 'yellow' ||
    value === 'pink' ||
    value === 'lavender' ||
    value === 'green'
  );
}

function clampTilt(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return Math.max(-4, Math.min(4, value));
}

function parseNoteDoc(docSnap: QueryDocumentSnapshot): StickyNote | null {
  const data = docSnap.data();
  if (typeof data.text !== 'string') return null;
  return {
    id: docSnap.id,
    text: data.text,
    color: isValidNoteColor(data.color) ? data.color : 'lavender',
    tilt: clampTilt(data.tilt),
  };
}

function readLastPostedAt(): number {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLastPostedAt(timestampMs: number): void {
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(timestampMs));
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
}

function logFirestoreSafely(
  error: unknown,
  operationType: OperationType,
  path: string
): void {
  try {
    handleFirestoreError(error, operationType, path);
  } catch {
    // Structured error JSON has already been logged; keep UI resilient.
  }
}

export const NotesWall: React.FC = () => {
  const [liveNotes, setLiveNotes] = useState<StickyNote[]>([]);
  const [olderNotes, setOlderNotes] = useState<StickyNote[]>([]);
  const [enteringIds, setEnteringIds] = useState<Set<string>>(() => new Set());
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const [draft, setDraft] = useState('');
  const [selectedColor, setSelectedColor] = useState<NoteColor>('lavender');
  const [honeypot, setHoneypot] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justPosted, setJustPosted] = useState(false);

  const hasLoadedInitialRef = useRef(false);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const cursorDocRef = useRef<QueryDocumentSnapshot | null>(null);
  const hasOlderPagesRef = useRef(false);
  const enterTimersRef = useRef<number[]>([]);
  const postedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const notesPath = 'notes';
    const liveQuery = query(
      collection(db, notesPath),
      orderBy('createdAt', 'desc'),
      orderBy(documentId(), 'desc'),
      limit(PAGE_SIZE)
    );

    const unsubscribe = onSnapshot(
      liveQuery,
      (snapshot) => {
        const nextNotes: StickyNote[] = [];
        const newIds: string[] = [];

        for (const docSnap of snapshot.docs) {
          const parsed = parseNoteDoc(docSnap);
          if (!parsed) continue;
          nextNotes.push(parsed);

          if (hasLoadedInitialRef.current && !seenIdsRef.current.has(parsed.id)) {
            newIds.push(parsed.id);
          }
          seenIdsRef.current.add(parsed.id);
        }

        if (!hasLoadedInitialRef.current) {
          hasLoadedInitialRef.current = true;
        }

        if (!hasOlderPagesRef.current) {
          cursorDocRef.current =
            snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;
          setHasMore(snapshot.docs.length === PAGE_SIZE);
        }

        setLiveNotes(nextNotes);
        setIsUnavailable(false);
        setIsLoading(false);

        if (newIds.length > 0) {
          setEnteringIds((prev) => {
            const next = new Set(prev);
            for (const id of newIds) next.add(id);
            return next;
          });

          const timer = window.setTimeout(() => {
            setEnteringIds((prev) => {
              const next = new Set(prev);
              for (const id of newIds) next.delete(id);
              return next;
            });
          }, 550);
          enterTimersRef.current.push(timer);
        }
      },
      (error) => {
        logFirestoreSafely(error, OperationType.LIST, notesPath);
        setIsUnavailable(true);
        setIsLoading(false);
      }
    );

    return () => {
      unsubscribe();
      for (const timer of enterTimersRef.current) {
        window.clearTimeout(timer);
      }
      enterTimersRef.current = [];
      if (postedTimerRef.current !== null) {
        window.clearTimeout(postedTimerRef.current);
      }
    };
  }, []);

  const displayedNotes = useMemo(() => {
    const merged: StickyNote[] = [...liveNotes];
    const seen = new Set(liveNotes.map((n) => n.id));
    for (const note of olderNotes) {
      if (!seen.has(note.id)) {
        seen.add(note.id);
        merged.push(note);
      }
    }
    return merged;
  }, [liveNotes, olderNotes]);

  const handleLoadOlder = async () => {
    const cursor = cursorDocRef.current;
    if (!cursor || isLoadingMore) return;

    setIsLoadingMore(true);
    const notesPath = 'notes';

    try {
      const olderQuery = query(
        collection(db, notesPath),
        orderBy('createdAt', 'desc'),
        orderBy(documentId(), 'desc'),
        startAfter(cursor),
        limit(PAGE_SIZE)
      );
      const snapshot = await getDocs(olderQuery);
      const fetched: StickyNote[] = [];

      for (const docSnap of snapshot.docs) {
        const parsed = parseNoteDoc(docSnap);
        if (!parsed) continue;
        seenIdsRef.current.add(parsed.id);
        fetched.push(parsed);
      }

      hasOlderPagesRef.current = true;
      cursorDocRef.current =
        snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;
      setHasMore(snapshot.docs.length === PAGE_SIZE);
      setOlderNotes((prev) => [...prev, ...fetched]);
    } catch (error) {
      logFirestoreSafely(error, OperationType.LIST, notesPath);
      setIsUnavailable(true);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setFormError('');

    // Silent honeypot rejection to deter automated spam
    if (honeypot.trim().length > 0) {
      setDraft('');
      setHoneypot('');
      return;
    }

    const trimmed = draft.trim();
    if (trimmed.length < NOTE_MIN_LENGTH) {
      setFormError('Write at least 2 characters.');
      return;
    }
    if (trimmed.length > NOTE_MAX_LENGTH) {
      setFormError('Keep your note to 200 characters or less.');
      return;
    }
    if (LINK_REGEX.test(trimmed)) {
      setFormError('Links are not allowed on the wall.');
      return;
    }

    const elapsed = Date.now() - readLastPostedAt();
    if (elapsed < COOLDOWN_MS) {
      const waitSeconds = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
      setFormError(`Please wait ${waitSeconds}s before posting again.`);
      return;
    }

    setIsSubmitting(true);
    const notesPath = 'notes';
    const tilt = Math.round((Math.random() * 8 - 4) * 10) / 10;

    try {
      await addDoc(collection(db, notesPath), {
        text: trimmed,
        color: selectedColor,
        tilt,
        createdAt: serverTimestamp(),
      });

      writeLastPostedAt(Date.now());
      setDraft('');
      setFormError('');
      setIsUnavailable(false);
      setJustPosted(true);

      if (postedTimerRef.current !== null) {
        window.clearTimeout(postedTimerRef.current);
      }
      postedTimerRef.current = window.setTimeout(() => {
        setJustPosted(false);
        postedTimerRef.current = null;
      }, 2400);
    } catch (error) {
      logFirestoreSafely(error, OperationType.CREATE, notesPath);
      setIsUnavailable(true);
      setFormError('The wall is unavailable right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const composerPalette = COLOR_MAP[selectedColor];

  return (
    <div id="notes-wall" className="w-full select-text">
      {/* Header matching site typography */}
      <div className="flex items-center gap-2 mb-2 sm:mb-3">
        <span
          className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
          style={{ boxShadow: '0 0 8px #BFC3FF' }}
        />
        <span className="font-dm text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#BFC3FF] font-medium">
          Anonymous Wall
        </span>
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-4">
          <h3 className="font-dm text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-white leading-none">
            Leave a note.
          </h3>
        </div>
        <p className="mt-2 font-dm text-xs sm:text-[13px] text-[#DAD8EA] leading-relaxed font-light max-w-lg">
          Thoughts or feedback on my portfolio, or anything else. No name or email needed.
        </p>
      </div>

      {/* Dark rounded board panel */}
      <div
        data-lenis-prevent
        className="relative rounded-[18px] bg-[rgba(10,10,14,0.48)] border-[0.5px] border-[rgba(255,255,255,0.18)] p-4 sm:p-5 lg:max-h-[540px] lg:overflow-y-auto shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
      >
        {/* Small paper tag at top-left of board */}
        <div className="inline-flex items-center mb-4 px-3 py-1 rounded-[4px] bg-[#262530] border border-white/15 shadow-[0_4px_12px_rgba(0,0,0,0.3)] -rotate-1">
          <span className="font-caveat text-[17px] leading-none text-[#EAE8F5] tracking-wide">
            Tell me something…
          </span>
        </div>

        {/* Unavailability banner (never displays raw technical errors) */}
        {isUnavailable && (
          <div
            role="status"
            className="mb-4 rounded-[12px] bg-[rgba(255,255,255,0.06)] border border-white/15 px-3.5 py-2.5 font-dm text-xs text-[#DAD8EA]"
          >
            The wall is unavailable right now.
          </div>
        )}

        {/* Responsive sticky-note grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-4">
          {/* First cell: blank new-note composer card */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative min-h-[248px] rounded-[6px] p-3.5 pt-5 flex flex-col justify-between shadow-[0_8px_20px_rgba(0,0,0,0.34)] transition-colors duration-200"
            style={{
              backgroundColor: composerPalette.bg,
              border: `1px solid ${composerPalette.border}`,
            }}
          >
            {/* Tape strip */}
            <span
              aria-hidden="true"
              className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3.5 rounded-[2px] bg-white/15 border border-white/10"
            />

            {/* Hidden honeypot field */}
            <div className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden" aria-hidden="true">
              <label htmlFor="wall-website">Website</label>
              <input
                id="wall-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <textarea
              id="wall-note-textarea"
              value={draft}
              maxLength={NOTE_MAX_LENGTH}
              onChange={(e) => {
                setDraft(e.target.value.slice(0, NOTE_MAX_LENGTH));
                if (formError) setFormError('');
              }}
              placeholder="Write something…"
              aria-label="Write an anonymous note"
              rows={4}
              className="w-full flex-1 bg-transparent resize-none font-caveat text-[21px] leading-[1.22] text-[#F0EEF7] placeholder:text-[#DAD8EA]/45 focus:outline-none"
            />

            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between gap-2 min-h-[14px]">
                <span className="font-dm text-[10px] leading-tight text-rose-300 truncate">
                  {formError || (justPosted ? 'Pinned!' : '')}
                </span>
                <span className="font-dm text-[10px] text-[#DAD8EA]/55 tabular-nums flex-shrink-0">
                  {draft.length}/{NOTE_MAX_LENGTH}
                </span>
              </div>

              <div className="pt-2 border-t border-white/10">
                <div
                  className="flex items-center gap-[10px] p-[3px] flex-nowrap"
                  role="radiogroup"
                  aria-label="Note color"
                >
                  {COLOR_OPTIONS.map((opt) => {
                    const active = selectedColor === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={`${opt.label} note`}
                        onClick={() => setSelectedColor(opt.id)}
                        className={`w-4 h-4 flex-shrink-0 rounded-full transition-transform cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF] ${
                          active
                            ? 'ring-2 ring-white ring-offset-1 ring-offset-[#14141C] scale-110'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: opt.dot }}
                      />
                    );
                  })}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-pill-primary mt-3 w-full h-10 px-3.5 font-dm text-[12px] font-semibold flex items-center justify-center whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF]"
                >
                  {isSubmitting ? 'Sticking…' : 'Stick it'}
                </button>
              </div>
            </div>
          </form>

          {/* Loading placeholders before first snapshot */}
          {isLoading &&
            Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={`loading-${idx}`}
                aria-hidden="true"
                className="min-h-[196px] rounded-[6px] bg-white/[0.04] border border-white/10"
              />
            ))}

          {/* Empty state when wall loaded cleanly with no notes */}
          {!isLoading && !isUnavailable && displayedNotes.length === 0 && (
            <div className="min-h-[196px] rounded-[6px] border border-dashed border-white/15 flex items-center justify-center p-4 text-center">
              <p className="font-caveat text-[20px] text-[#DAD8EA]/60 leading-snug">
                No notes yet. Be the first to pin one.
              </p>
            </div>
          )}

          {/* Pinned sticky notes (rendered strictly as plain text) */}
          {displayedNotes.map((note) => {
            const palette = COLOR_MAP[note.color];
            const isEntering = enteringIds.has(note.id);
            return (
              <article
                key={note.id}
                className={`sticky-note-card relative min-h-[196px] rounded-[6px] p-4 pt-6 flex items-start ${
                  isEntering ? 'sticky-note-enter' : ''
                }`}
                style={
                  {
                    backgroundColor: palette.bg,
                    border: `1px solid ${palette.border}`,
                    '--note-tilt': `${note.tilt}deg`,
                  } as React.CSSProperties
                }
              >
                {/* Semi-transparent tape strip at top */}
                <span
                  aria-hidden="true"
                  className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3.5 rounded-[2px] bg-white/16 border border-white/10 pointer-events-none"
                />

                <p className="font-caveat text-[22px] leading-[1.24] text-[#F0EEF7] whitespace-pre-wrap break-words w-full">
                  {note.text}
                </p>
              </article>
            );
          })}
        </div>

        {/* Pagination link */}
        {hasMore && !isUnavailable && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={handleLoadOlder}
              disabled={isLoadingMore}
              className="link-secondary font-dm text-xs font-medium cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF] rounded px-2 py-1"
            >
              <span>{isLoadingMore ? 'Loading older notes…' : 'Show older notes'}</span>
              <span className="text-sm font-semibold">›</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesWall;
