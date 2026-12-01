import { describe, expect, it } from 'vitest';
import { MAX_EFFECT_FRAMES } from '../core/recordFrames';
import { applyEffect } from './registry';

const frames = Array.from({ length: 3 }, (_, i) => ({
  move: { type: 'step', note: String(i), caption: '' },
  state: i,
}));

describe('duplicating effects', () => {
  it('repeats each frame by the factor', () => {
    expect(applyEffect('slow', frames, { factor: 2 }).map((f) => f.state)).toEqual([
      0, 0, 1, 1, 2, 2,
    ]);
  });

  it('stops at the frame ceiling instead of allocating the full product', () => {
    expect(applyEffect('ply', frames, { times: 1e9 })).toHaveLength(MAX_EFFECT_FRAMES);
  });

  it('samples every N frames including the final frame', () => {
    const manyFrames = Array.from({ length: 6 }, (_, i) => ({
      move: { type: 'step', note: String(i), caption: '' },
      state: i,
    }));
    expect(applyEffect('fast', manyFrames, { factor: 2 }).map((f) => f.state)).toEqual([0, 2, 4, 5]);
  });

  it('generates a palindrome sequence mirroring all frames except the head', () => {
    expect(applyEffect('palindrome', frames, { enabled: true }).map((f) => f.state)).toEqual([
      0, 1, 2, 2, 1,
    ]);
  });

  it('trims all frames when adsr release covers the entire sequence with attack 0', () => {
    expect(applyEffect('adsr', frames, { attack: 0, release: 3 })).toEqual([]);
    expect(applyEffect('adsr', frames, { attack: 0, release: 2 }).map((f) => f.state)).toEqual([0]);
  });
});
