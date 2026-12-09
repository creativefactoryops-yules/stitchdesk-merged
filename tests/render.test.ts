import { describe, expect, it } from 'vitest';
import { dreamPrompt } from '../shared/render.js';

describe('dream render prompt', () => {
  it('keeps a car seat automotive instead of turning it into an armchair', () => {
    const prompt = dreamPrompt({
      piece: 'Car seat',
      style: 'Classic Chesterfield',
      fabric: 'leather',
      colour: 'black and white',
      tufting: 'button',
      legs: 'tapered wood',
      mood: 'dark and moody',
    });
    expect(prompt).toContain('automotive bucket car seat');
    expect(prompt).toContain('inside a clean car interior');
    expect(prompt).toContain('not an armchair');
    expect(prompt).not.toContain('tapered wood legs');
    expect(prompt).not.toContain('interior mood');
  });
});
