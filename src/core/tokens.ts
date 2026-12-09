import type { SentenceStr, TokenStr } from './types'

export interface Segment { base: string; ruby?: string }
export interface Token {
  /** Raw token string. */
  raw: string
  /** Plain surface text, e.g. "食べます". */
  text: string
  segments: Segment[]
  /** Reading for the whole token (kana kept, ruby substituted). */
  reading: string
  alt?: string
  /** Dictionary form for lookup (defaults to text). */
  lemma: string
  punct: boolean
}

const KANA = /[぀-ヿー]/
const PUNCT = /^[\s.,!?;:'"()　-〿！-｠…—·「-』]+$/

export function isKana(ch: string) {
  return KANA.test(ch)
}

/** Parse one token string. See TokenStr for the syntax. */
export function parseToken(raw: TokenStr): Token {
  let s = raw
  let lemma: string | undefined
  let alt: string | undefined
  const eq = s.indexOf('=')
  if (eq > 0) {
    lemma = s.slice(eq + 1)
    s = s.slice(0, eq)
  }
  const altMatch = s.match(/\{([^}]*)\}$/)
  if (altMatch) {
    alt = altMatch[1]
    s = s.slice(0, altMatch.index)
  }
  const segments: Segment[] = []
  let buf = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === '[') {
      const end = s.indexOf(']', i)
      if (end < 0) {
        buf += s.slice(i)
        break
      }
      const ruby = s.slice(i + 1, end)
      // reading covers the trailing run of non-kana characters in buf
      let k = buf.length
      while (k > 0 && !isKana(buf[k - 1])) k--
      if (k > 0) segments.push({ base: buf.slice(0, k) })
      segments.push({ base: buf.slice(k), ruby })
      buf = ''
      i = end
    } else buf += ch
  }
  if (buf) segments.push({ base: buf })
  const text = segments.map((g) => g.base).join('')
  const reading = segments.map((g) => g.ruby ?? g.base).join('')
  return { raw, text, segments, reading, alt, lemma: lemma ?? text, punct: PUNCT.test(text) }
}

export function parseSentence(s: SentenceStr): Token[] {
  return s.split(' ').filter(Boolean).map(parseToken)
}

/** Join tokens into plain text. Spaced languages (Korean) put a space between words, never before punctuation. */
export function joinTokens(toks: Token[], spaced = false, text: (t: Token) => string = (t) => t.text): string {
  if (!spaced) return toks.map(text).join('')
  return toks.reduce((out, t, i) => out + (i && !t.punct ? ' ' : '') + text(t), '')
}

/** Plain text of a sentence, optionally in the variant form. */
export function sentenceText(s: SentenceStr, variant?: (t: Token) => string, spaced = false): string {
  return joinTokens(parseSentence(s), spaced, variant)
}

/** Variant (e.g. Traditional) surface of a token. */
export function variantText(t: Token, map?: Record<string, string>): string {
  if (t.alt) return t.alt
  if (!map) return t.text
  return [...t.text].map((c) => map[c] ?? c).join('')
}
