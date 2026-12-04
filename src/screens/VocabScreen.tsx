import { useEffect, useState } from 'react'
import type { SrsCard } from '../db/db'
import { db } from '../db/db'
import SpeakerButton from '../components/SpeakerButton'

export default function VocabScreen() {
  const [words, setWords] = useState<SrsCard[]>([])
  const [query, setQuery] = useState('')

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
              <div className="hanzi text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                {w.hanzi}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-700 dark:text-slate-200">
                  {w.pinyin}
                </div>
                <div className="text-sm text-slate-400">{w.meaning}</div>
              </div>
              <SpeakerButton text={w.hanzi} size="sm" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
