import { useState } from 'react'
import { go } from '../app/router'
import { useApp } from '../app/store'
import { setMastery } from '../core/exercises'
import { parseToken } from '../core/tokens'
import type { CharItem, ScriptSet } from '../core/types'
import { AudioButton, PageTitle, ProgressBar, VoiceNotice, Word } from '../ui/kit'
import { StrokeView } from '../ui/StrokeView'

const shade = (m: number) =>
  m >= 5 ? 'bg-brand-500 text-white border-brand-700' : m >= 3 ? 'bg-brand-200 border-brand-400' : m >= 1 ? 'bg-brand-50 border-brand-200' : 'bg-surface border-line'

export function ScriptHub({ setId }: { setId?: string }) {
  const { pack, lang } = useApp()
  const set = pack.scripts.find((s) => s.id === setId) ?? pack.scripts[0]
  const [sel, setSel] = useState<CharItem | null>(null)
  if (!set) return null
  const m = setMastery(set, lang.chars)
  const learned = set.items.filter((c) => lang.chars[c.id]).length

  return (
    <div>
      <PageTitle sub={set.description}>Script</PageTitle>
      {pack.scripts.length > 1 && (
        <div className="mb-4 flex gap-2 overflow-x-auto">
          {pack.scripts.map((s) => (
            <a
              key={s.id}
              href={`#/script/${s.id}`}
              className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-2 font-extrabold ${s.id === set.id ? 'border-sky-300 bg-sky-50 text-sky-600' : 'border-line bg-surface text-mute'}`}
            >
              <span lang={pack.locale} className="text-lg">{s.badge}</span>
              {s.name}
            </a>
          ))}
        </div>
      )}
      <VoiceNotice />
      <div className="card my-4 flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="flex justify-between text-sm font-extrabold">
            <span>{learned} of {set.items.length} learned</span>
            <span className="text-mute">{Math.round(m * 100)}% mastered</span>
          </div>
          <ProgressBar value={m} className="mt-2" />
        </div>
        <button className="btn btn-primary" onClick={() => go(`/lesson/${set.id}`)}>
          {learned === 0 ? 'Start learning' : learned < set.items.length ? 'Learn next' : 'Practice'}
        </button>
      </div>
      <Grid set={set} onPick={setSel} />
      {sel && <CharDetail item={sel} set={set} onClose={() => setSel(null)} />}
    </div>
  )
}

function Grid({ set, onPick }: { set: ScriptSet; onPick: (c: CharItem) => void }) {
  const { pack, lang, show, textLocale } = useApp()
  const byId = new Map(set.items.map((c) => [c.id, c]))
  const cell = (c: CharItem) => (
    <button
      key={c.id}
      onClick={() => onPick(c)}
      className={`flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-b-4 transition-transform hover:-translate-y-0.5 ${shade(lang.chars[c.id] ?? 0)}`}
    >
      <span lang={textLocale} className="text-2xl font-bold sm:text-3xl">{show(c.alt ? `${c.char}{${c.alt}}` : c.char)}</span>
      <span className="max-w-full truncate px-1 text-[11px] font-extrabold opacity-70">{c.reading.length <= 7 ? c.reading : c.meaning}</span>
    </button>
  )
  if (set.layout)
    return (
      <div className="grid grid-cols-5 gap-2">
        {set.layout.flat().map((id, i) => {
          const c = id ? byId.get(id) : null
          return c ? cell(c) : <div key={'gap' + i} />
        })}
      </div>
    )
  return (
    <div lang={pack.locale} className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
      {set.items.map(cell)}
    </div>
  )
}

function CharDetail({ item, set, onClose }: { item: CharItem; set: ScriptSet; onClose: () => void }) {
  const { pack, lang, show, textLocale, p } = useApp()
  const tok = item.alt ? `${item.char}{${item.alt}}` : item.char
  const examples = pack.vocab.filter((v) => parseToken(v.w).text.includes(item.char)).slice(0, 4)
  const mastery = lang.chars[item.id] ?? 0
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <div className="pop max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <div lang={textLocale} className="text-6xl font-bold">{show(tok)}</div>
            {item.alt && pack.variants && (
              <div className="mt-1 text-sm font-bold text-mute">
                {pack.variants[0]} <span lang={pack.locale}>{item.char}</span> · {pack.variants[1]}{' '}
                <span lang={pack.altLocale}>{item.alt}</span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-2xl font-black text-gray-400 hover:text-ink" aria-label="Close">✕</button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <AudioButton text={item.speak ?? item.char} />
          <div>
            <div className="text-xl font-black">{item.reading}</div>
            {item.meaning && <div className="font-bold text-mute">{item.meaning}</div>}
          </div>
          <div className="ml-auto text-right text-xs font-extrabold uppercase text-mute">
            Mastery
            <div className="text-lg text-brand-600">{'●'.repeat(mastery)}{'○'.repeat(5 - mastery)}</div>
          </div>
        </div>
        {pack.strokes.type !== 'none' && (
          <div className="mt-5 flex justify-center">
            <StrokeView char={p.settings.useVariant && item.alt ? item.alt : item.char} source={pack.strokes} />
          </div>
        )}
        {item.parts && (
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-extrabold uppercase text-mute">Parts</h3>
            <div className="flex flex-wrap items-center gap-2">
              {item.parts.map((pt, i) => (
                <span key={i} className="flex items-center gap-2">
                  {i > 0 && <span className="font-black text-mute">+</span>}
                  <span className="rounded-2xl border-2 border-line px-3 py-2">
                    <span lang={pack.locale} className="text-2xl font-bold">{pt.c}</span>
                    <span className="ml-2 text-sm font-bold text-mute">{pt.m}</span>
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
        {item.note && <p className="mt-4 rounded-2xl bg-amber-50 p-3 font-semibold text-amber-900">💡 {item.note}</p>}
        {examples.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-extrabold uppercase text-mute">In words</h3>
            <ul className="flex flex-col gap-2">
              {examples.map((v) => (
                <li key={v.w} className="flex items-center gap-3">
                  <AudioButton size="sm" text={parseToken(v.w).text} />
                  <Word t={v.w} className="text-xl" readings />
                  <span className="font-semibold text-mute">{v.m}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-6 text-center text-xs font-bold text-mute">{set.name}</div>
      </div>
    </div>
  )
}
