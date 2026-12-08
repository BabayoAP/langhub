// Browser glue for pitch feedback: decode audio to mono 16 kHz samples and build a contour.
import { contour, trackPitch } from './pitch'

const RATE = 16000

export function pitchSupported(): boolean {
  return typeof OfflineAudioContext !== 'undefined'
}

async function decode(buf: ArrayBuffer): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, 1, RATE)
  const audio = await ctx.decodeAudioData(buf)
  return audio.getChannelData(0)
}

/** Contour of a clip or recording, or null when it holds too little voiced sound. */
export async function contourOf(src: Blob | string): Promise<number[] | null> {
  const buf = typeof src === 'string' ? await (await fetch(src)).arrayBuffer() : await src.arrayBuffer()
  return contour(trackPitch(await decode(buf), RATE))
}
