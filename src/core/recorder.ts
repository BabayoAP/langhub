// Microphone recording for shadowing (MediaRecorder). Recordings stay in memory, never saved or sent.

const MIME_PREFS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg']

/** First container this browser can record; '' lets the browser choose (Safari reports none). */
export function pickMime(isSupported: (t: string) => boolean): string {
  return MIME_PREFS.find((t) => {
    try {
      return isSupported(t)
    } catch {
      return false
    }
  }) ?? ''
}

export function recordingSupported(): boolean {
  return typeof MediaRecorder !== 'undefined' && typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
}

export interface Recording {
  stop: () => Promise<Blob>
  cancel: () => void
}

/** Starts recording from the default microphone. Throws if permission is refused. */
export async function startRecording(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const mime = pickMime((t) => MediaRecorder.isTypeSupported(t))
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const release = () => stream.getTracks().forEach((t) => t.stop())
  rec.start()
  return {
    stop: () =>
      new Promise((resolve) => {
        rec.onstop = () => (release(), resolve(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' })))
        rec.stop()
      }),
    cancel: () => {
      rec.onstop = null
      if (rec.state !== 'inactive') rec.stop()
      release()
    },
  }
}
