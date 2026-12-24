import { Suspense, type ReactNode } from 'react'
import { useRoute } from './app/router'
import { SessionProvider } from './app/session'
import { extraPractice } from './app/today'
import { AppProvider, useApp } from './app/store'
import { lazyScreen } from './app/lazyScreen'
import { LoadError, Loading } from './ui/Loading'
import { Dashboard } from './screens/Dashboard'
import { Shell } from './ui/Shell'
import { ReminderTimer } from './app/reminder'

// Home loads with the app; every other screen loads on first visit (F19).
const blocks = () => import('./screens/Blocks')
const grammar = () => import('./screens/Grammar')
const method = () => import('./screens/Method')
const reader = () => import('./screens/Reader')
const srs = () => import('./screens/Srs')
const numbers = () => import('./screens/Numbers')
const tones = () => import('./screens/Tones')
const write = () => import('./screens/Write')
const hear = () => import('./screens/Hear')
const verbs = () => import('./screens/Verbs')
const mistakes = () => import('./screens/Mistakes')
const Blocks = lazyScreen(() => blocks().then((m) => m.Blocks))
const Shifts = lazyScreen(() => blocks().then((m) => m.Shifts))
const GrammarList = lazyScreen(() => grammar().then((m) => m.GrammarList))
const GrammarPractice = lazyScreen(() => grammar().then((m) => m.GrammarPractice))
const GrammarReview = lazyScreen(() => grammar().then((m) => m.GrammarReview))
const GrammarView = lazyScreen(() => grammar().then((m) => m.GrammarView))
const Method = lazyScreen(() => method().then((m) => m.Method))
const More = lazyScreen(() => method().then((m) => m.More))
const Lesson = lazyScreen(() => import('./screens/Lesson').then((m) => m.Lesson))
const Listen = lazyScreen(() => import('./screens/Listen').then((m) => m.Listen))
const MyTextView = lazyScreen(() => reader().then((m) => m.MyTextView))
const ReaderList = lazyScreen(() => reader().then((m) => m.ReaderList))
const ReaderView = lazyScreen(() => reader().then((m) => m.ReaderView))
const TextImport = lazyScreen(() => reader().then((m) => m.TextImport))
const TimedRead = lazyScreen(() => reader().then((m) => m.TimedRead))
const ScriptHub = lazyScreen(() => import('./screens/Script').then((m) => m.ScriptHub))
const Settings = lazyScreen(() => import('./screens/Settings').then((m) => m.Settings))
const Shadow = lazyScreen(() => import('./screens/Shadow').then((m) => m.Shadow))
const Learn = lazyScreen(() => srs().then((m) => m.Learn))
const Review = lazyScreen(() => srs().then((m) => m.Review))
const Words = lazyScreen(() => srs().then((m) => m.Words))
const Stats = lazyScreen(() => import('./screens/Stats').then((m) => m.Stats))
const Draw = lazyScreen(() => import('./screens/Draw').then((m) => m.Draw))
const NumberDrill = lazyScreen(() => numbers().then((m) => m.NumberDrill))
const Numbers = lazyScreen(() => numbers().then((m) => m.Numbers))
const Sounds = lazyScreen(() => tones().then((m) => m.Sounds))
const ToneDrill = lazyScreen(() => tones().then((m) => m.ToneDrill))
const ToneChangeDrill = lazyScreen(() => tones().then((m) => m.ToneChangeDrill))
const Tones = lazyScreen(() => tones().then((m) => m.Tones))
const Write = lazyScreen(() => write().then((m) => m.Write))
const WriteDrill = lazyScreen(() => write().then((m) => m.WriteDrill))
const Hear = lazyScreen(() => hear().then((m) => m.Hear))
const HearDrill = lazyScreen(() => hear().then((m) => m.HearDrill))
const Verbs = lazyScreen(() => verbs().then((m) => m.Verbs))
const VerbDrill = lazyScreen(() => verbs().then((m) => m.VerbDrill))
const Mistakes = lazyScreen(() => mistakes().then((m) => m.Mistakes))
const MistakeReview = lazyScreen(() => mistakes().then((m) => m.MistakeReview))

function Done() {
  const { todayXp, p, pack } = useApp()
  const extra = extraPractice(pack)
  return (
    <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
      <div className="text-7xl">🌟</div>
      <h1 className="text-3xl font-black">Today's session complete!</h1>
      <p className="font-bold text-mute">
        {todayXp} XP today{todayXp >= p.settings.dailyGoal ? ' · daily goal reached' : ''}. See you tomorrow!
      </p>
      <a href="#/" className="btn btn-primary mt-6 min-w-48">Home</a>
      {extra && (
        <a href={`#${extra.route}`} className="card mt-4 flex max-w-md items-center gap-3 p-4 text-left hover:border-sky-300">
          <span className="text-2xl">🎯</span>
          <span>
            <span className="block text-sm font-bold text-mute">Got two more minutes?</span>
            <span className="font-black">{extra.label}</span>
          </span>
        </a>
      )}
    </div>
  )
}

function Routes() {
  const route = useRoute()
  const { pack } = useApp()
  const screen = pick(route, pack.id)
  const page = (
    <LoadError route={route.join('/')}>
      <Suspense fallback={<Loading />}>{screen.page}</Suspense>
    </LoadError>
  )
  return screen.focus ? page : <Shell route={route}>{page}</Shell>
}

/** The screen for a route; focus screens have no nav around them. */
function pick(route: string[], lang: string): { page: ReactNode; focus: boolean } {
  const [a, b, c] = route
  const focus = (page: ReactNode) => ({ page, focus: true })
  // Focus screens (no nav)
  if (a === 'lesson' && b) return focus(<Lesson key={lang + b} setId={b} />)
  if (a === 'review') return focus(<Review key={lang} />)
  if (a === 'learn') return focus(<Learn key={lang} />)
  if (a === 'listen') return focus(<Listen key={lang} />)
  if (a === 'blocks') return focus(<Blocks key={lang} />)
  if (a === 'shifts') return focus(<Shifts key={lang} />)
  if (a === 'shadow') return focus(<Shadow key={lang} />)
  if (a === 'grammar' && b === 'review') return focus(<GrammarReview key={lang + (c ?? '')} mixed={c === 'mixed'} />)
  if (a === 'grammar' && b && c === 'practice') return focus(<GrammarPractice key={lang + b} id={b} />)
  if (a === 'numbers' && b && c) return focus(<NumberDrill key={lang + b + c} kind={b} mode={c} />)
  if (a === 'write' && b) return focus(<WriteDrill key={lang + b} setId={b} />)
  if (a === 'hear' && b) return focus(<HearDrill key={lang + b} setId={b} />)
  if (a === 'verbs' && b) return focus(<VerbDrill key={lang + b} formId={b} />)
  if (a === 'mistakes' && b) return focus(<MistakeReview key={lang + b} early={b === 'early'} />)
  if (a === 'tones' && (b === 'single' || b === 'pairs')) return focus(<ToneDrill key={b} mode={b} />)
  if (a === 'tones' && b === 'changes') return focus(<ToneChangeDrill key={lang} />)
  if (a === 'read' && b && c === 'timed') return focus(<TimedRead key={lang + b} id={b} />)

  let page
  switch (a) {
    case undefined: page = <Dashboard />; break
    case 'script': page = <ScriptHub key={lang + (b ?? '')} setId={b} />; break
    case 'grammar': page = b ? <GrammarView id={b} /> : <GrammarList />; break
    case 'read':
      page = b === 'new' ? <TextImport key={lang} /> : b === 'my' && c ? <MyTextView key={lang + c} id={c} /> : b ? <ReaderView key={lang + b} id={b} /> : <ReaderList />
      break
    case 'tones': page = <Tones />; break
    case 'sounds': page = <Sounds />; break
    case 'numbers': page = <Numbers />; break
    case 'stats': page = <Stats />; break
    case 'words': page = <Words />; break
    case 'draw': page = <Draw />; break
    case 'write': page = <Write />; break
    case 'hear': page = <Hear />; break
    case 'verbs': page = <Verbs />; break
    case 'mistakes': page = <Mistakes />; break
    case 'settings': page = <Settings />; break
    case 'method': page = <Method />; break
    case 'more': page = <More />; break
    case 'done': page = <Done />; break
    default: page = <Dashboard />
  }
  return { page, focus: false }
}

export default function App() {
  return (
    <AppProvider>
      <SessionProvider>
        <Routes />
        <ReminderTimer />
      </SessionProvider>
    </AppProvider>
  )
}
