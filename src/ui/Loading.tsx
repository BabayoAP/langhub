import { Component, useEffect, useState, type ReactNode } from 'react'

/** Shown while a screen loads; blank for the first moment so a fast load doesn't flash. */
export function Loading() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 300)
    return () => clearTimeout(t)
  }, [])
  return <div className="pt-16 text-center font-bold text-mute">{show ? 'Loading…' : ''}</div>
}

/** If a screen can't load (offline before its first visit, say), say so instead of a blank page. */
export class LoadError extends Component<{ children: ReactNode; route: string }, { failed: boolean; route: string }> {
  state = { failed: false, route: this.props.route }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  static getDerivedStateFromProps(props: { route: string }, state: { route: string }) {
    // Going somewhere else clears the message.
    return props.route === state.route ? null : { failed: false, route: props.route }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return <LoadFailed />
  }
}

/** A page or a language that couldn't load. */
export function LoadFailed() {
  return (
    <div className="flex flex-col items-center gap-3 pt-16 text-center">
      <div className="text-5xl">📡</div>
      <p className="font-bold text-mute">This page couldn't load. Check your connection and try again.</p>
      <button className="btn btn-primary min-w-40" onClick={() => location.reload()}>Try again</button>
    </div>
  )
}
