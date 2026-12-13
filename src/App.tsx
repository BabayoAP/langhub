import { useRoute } from './app/router'
import { SessionProvider } from './app/session'
import { AppProvider, useApp } from './app/store'
import { Blocks, Shifts } from './screens/Blocks'
import { Dashboard } from './screens/Dashboard'
import { GrammarList, GrammarPractice, GrammarReview, GrammarView } from './screens/Grammar'
import { Method, More } from './screens/Method'
import { Lesson } from './screens/Lesson'
import { Listen } from './screens/Listen'
import { MyTextView, ReaderList, ReaderView, TextImport } from './screens/Reader'
import { ScriptHub } from './screens/Script'
import { Settings } from './screens/Settings'
import { Shadow } from './screens/Shadow'
import { Learn, Review, Words } from './screens/Srs'
import { Stats } from './screens/Stats'
import { Draw } from './screens/Draw'
import { NumberDrill, Numbers } from './screens/Numbers'
import { Sounds, ToneDrill, Tones } from './screens/Tones'
import { Shell } from './ui/Shell'
import { ReminderTimer } from './app/reminder'

function Done() {
  const { todayXp, p } = useApp()
  return (
    <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
      <div className="text-7xl">🌟</div>
      <h1 className="text-3xl font-black">Today's session complete!</h1>
      <p className="font-bold text-mute">
        {todayXp} XP today{todayXp >= p.settings.dailyGoal ? ' · daily goal reached' : ''}. See you tomorrow!
      </p>
      <a href="#/" className="btn btn-primary mt-6 min-w-48">Home</a>
    </div>
  )
}

function Routes() {
  const route = useRoute()
  const { pack } = useApp()
  const [a, b, c] = route
  // Focus screens (no nav)
  if (a === 'lesson' && b) return <Lesson key={pack.id + b} setId={b} />
  if (a === 'review') return <Review key={pack.id} />
  if (a === 'learn') return <Learn key={pack.id} />
  if (a === 'listen') return <Listen key={pack.id} />
  if (a === 'blocks') return <Blocks key={pack.id} />
  if (a === 'shifts') return <Shifts key={pack.id} />
  if (a === 'shadow') return <Shadow key={pack.id} />
  if (a === 'grammar' && b === 'review') return <GrammarReview key={pack.id + (c ?? '')} mixed={c === 'mixed'} />
  if (a === 'grammar' && b && c === 'practice') return <GrammarPractice key={pack.id + b} id={b} />
  if (a === 'numbers' && b && c) return <NumberDrill key={pack.id + b + c} kind={b} mode={c} />
  if (a === 'tones' && (b === 'single' || b === 'pairs')) return <ToneDrill key={b} mode={b} />

  let page
  switch (a) {
    case undefined: page = <Dashboard />; break
    case 'script': page = <ScriptHub key={pack.id + (b ?? '')} setId={b} />; break
    case 'grammar': page = b ? <GrammarView id={b} /> : <GrammarList />; break
    case 'read':
      page = b === 'new' ? <TextImport key={pack.id} /> : b === 'my' && c ? <MyTextView key={pack.id + c} id={c} /> : b ? <ReaderView key={pack.id + b} id={b} /> : <ReaderList />
      break
    case 'tones': page = <Tones />; break
    case 'sounds': page = <Sounds />; break
    case 'numbers': page = <Numbers />; break
    case 'stats': page = <Stats />; break
    case 'words': page = <Words />; break
    case 'draw': page = <Draw />; break
    case 'settings': page = <Settings />; break
    case 'method': page = <Method />; break
    case 'more': page = <More />; break
    case 'done': page = <Done />; break
    default: page = <Dashboard />
  }
  return <Shell route={route}>{page}</Shell>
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
