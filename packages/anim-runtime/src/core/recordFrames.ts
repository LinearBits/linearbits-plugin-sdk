import type { Frame, ProblemPlugin } from './types';
import { estimateRetainedBytes } from './retainedBytes';

export const MAX_EFFECT_FRAMES = 5_000;
export const MAX_ACTIVE_RECORDING_BYTES = 64 * 1024 * 1024;

function assertActiveRecordingFits(frames: readonly Frame<any>[]): void {
  const count = Math.min(frames.length, MAX_EFFECT_FRAMES);
  let bytes = count * 8;
  for (let i = 0; i < count; i += 1) {
    if (bytes >= MAX_ACTIVE_RECORDING_BYTES) {
      throw new Error('The preview exceeds the 64 MiB memory limit. Reduce the input size.');
    }
    // Each frame is cloned before playback, so a recorder that reuses one object
    // still pays for every copy.
    bytes += estimateRetainedBytes(frames[i], MAX_ACTIVE_RECORDING_BYTES - bytes);
    if (bytes > MAX_ACTIVE_RECORDING_BYTES) {
      throw new Error('The preview exceeds the 64 MiB memory limit. Reduce the input size.');
    }
  }
}

function snapshotFrame<S>(frame: Frame<S>): Frame<S> {
  try {
    // Recorders can reuse one mutable frame object for every step.
    return structuredClone(frame);
  } catch {
    const state = frame.state;
    return {
      ...frame,
      move: { ...frame.move },
      state:
        state != null && typeof state === 'object'
          ? Array.isArray(state)
            ? ([...state] as S)
            : ({ ...(state as object) } as S)
          : state,
    };
  }
}

export function recordBoundedFrames<I, S>(plugin: ProblemPlugin<I, S>, input: I): Frame<S>[] {
  const frames = plugin.record(input);
  if (!Array.isArray(frames) || frames.length === 0) return frames;
  assertActiveRecordingFits(frames);
  const count = Math.min(frames.length, MAX_EFFECT_FRAMES);
  const out = new Array<Frame<S>>(count);
  for (let i = 0; i < count; i++) {
    out[i] = snapshotFrame(frames[i]!);
  }
  return out;
}
