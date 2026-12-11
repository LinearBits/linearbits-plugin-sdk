import { expect, it } from 'vitest';
import { MAX_ACTIVE_RECORDING_BYTES, recordBoundedFrames } from './recordFrames';
import { estimateRetainedBytes } from './retainedBytes';
import type { Frame, ProblemPlugin } from './types';

it('rejects another frame after the recording reaches the memory limit', () => {
  const frame: Frame<ArrayBuffer> = {
    move: { type: 'step', note: '', caption: '' },
    state: new ArrayBuffer(0),
  };
  const frames = [frame, { ...frame }];
  const frameOverhead = estimateRetainedBytes(frame, MAX_ACTIVE_RECORDING_BYTES);
  frame.state = new ArrayBuffer(MAX_ACTIVE_RECORDING_BYTES - frameOverhead - frames.length * 8);

  const plugin: ProblemPlugin<null, ArrayBuffer> = {
    meta: { id: 'recording', title: 'Recording', difficulty: 'Easy', summary: '', tags: [] },
    inputs: [],
    record: () => frames,
    View: () => null,
  };

  expect(() => recordBoundedFrames(plugin, null)).toThrow('exceeds the 64 MiB memory limit');
});
