import { useEffect, useState } from 'react'
import type { SrsCard } from '../db/db'
import { db } from '../db/db'
import SpeakerButton from '../components/SpeakerButton'
import StrokeOrderView from '../components/StrokeOrderView'
import WritingExercise from '../components/exercises/WritingExercise'
import { XIcon } from '../components/Icons'

export default function VocabScreen() {
  const [words, setWords] = useState<SrsCard[]>([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<SrsCard | null>(null)
  const [practiceChar, setPracticeChar] = useState<string | null>(null)

  useEffect(() => {
    // Use toArray() (no index required) and sort in JS to avoid Dexie
    // orderBy() failures on non-indexed fields.
    void db.srs.toArray().then((rows) => {
      setWords(rows.sort((a, b) => b.introducedAt - a.introducedAt))
    })
  }, [])

  const q = query.trim().toLowerCase()
  const filtered = words.filter((w) => {
    if (!q) return true
    return (
      w.hanzi.includes(q) ||
      w.pinyin.toLowerCase().includes(q) ||
      w.meaning.toLowerCase().includes(q)
    )
  })

  const selectedChars = selected ? Array.from(selected.hanzi) : []

  return (
    <div className="pt-safe px-4 pb-8">
      <div className="flex items-center justify-between py-4">
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
          Learned words
        </h1>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
          {words.length}
        </span>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search hanzi, pinyin or meaning…"
        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 font-semibold text-slate-800 outline-none placeholder:text-slate-400 focus:border-brand-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
      />

      {words.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <div className="text-5xl">📖</div>
          <p className="text-slate-400">
            No words yet. Complete a lesson and the new words will appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {filtered.map((w) => (
            <li
              key={w.id}
              className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm dark:bg-slate-800"
            >
              <button
                type="button"
                onClick={() => setSelected(w)}
                className="flex flex-1 items-center gap-3 text-left"
              >
                <span className="hanzi text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                  {w.hanzi}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-slate-700 dark:text-slate-200">
                    {w.pinyin}
                  </span>
                  <span className="block text-sm text-slate-400">{w.meaning}</span>
                </span>
              </button>
              <SpeakerButton text={w.hanzi} size="sm" />
            </li>
          ))}
        </ul>
      )}

      {/* Word detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-6 dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <h2 className="hanzi text-6xl font-extrabold leading-tight text-slate-800 dark:text-slate-100">
                {selected.hanzi}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-slate-400 active:text-slate-600"
                aria-label="Close"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <span className="text-2xl font-semibold text-slate-500 dark:text-slate-300">
                {selected.pinyin}
              </span>
              <SpeakerButton text={selected.hanzi} size="sm" />
            </div>
            <p className="mt-1 text-lg font-semibold text-slate-700 dark:text-slate-200">
              {selected.meaning}
            </p>

            {practiceChar ? (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setPracticeChar(null)}
                  className="mb-3 flex items-center gap-1 text-sm font-bold text-brand-600 dark:text-brand-400"
                >
                  ← Back to all characters
                </button>
                <WritingExercise
                  exercise={{
                    id: `vocab-${practiceChar}`,
                    type: 'writing',
                    prompt: '',
                    hanzi: practiceChar,
                    pinyin: selected.pinyin,
                    meaning: selected.meaning,
                    answer: practiceChar,
                  }}
                  onResult={() => setPracticeChar(null)}
                />
              </div>
            ) : (
              <>
                <h3 className="mt-6 mb-3 text-sm font-bold uppercase tracking-widest text-slate-400">
                  How to write
                </h3>
                <p className="mb-3 text-xs text-slate-400">
                  Tap a character to practice writing it.
                </p>
                <div className="flex flex-wrap justify-center gap-5">
                  {selectedChars.map((char, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPracticeChar(char)}
                        className="flex flex-col items-center gap-0.5 transition active:scale-95"
                      >
                        <span className="hanzi text-2xl font-bold text-slate-500 transition dark:text-slate-300">
                          {char}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-500">
                          ✏️ Write
                        </span>
                      </button>
                      <StrokeOrderView char={char} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
