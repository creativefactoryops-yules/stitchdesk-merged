/* © 2026 Yules · CreativeFactory.studio · buildyou. Stitch, CR-7 and this software are original work. All rights reserved. */
// Prompt building for AI previews. Used by the browser and by /api/render.

export const RENDER_LABEL = 'AI preview, final may vary.';

export interface DreamAnswers {
  piece: string;
  style: string;
  fabric: string;
  colour: string;
  tufting: string;
  legs: string;
  mood: string;
}

const clean = (s: string) => String(s ?? '').replace(/[^\p{L}\p{N}\s,.'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

const PIECE_GUIDANCE: Record<string, { subject: string; setting: string; avoid: string; useLegs: boolean; useMood: boolean }> = {
  'car seat': {
    subject: 'single automotive bucket car seat with integrated headrest, side bolsters, seat cushion and backrest',
    setting: 'inside a clean car interior, automotive upholstery product photo',
    avoid: 'not an armchair, not a wingback chair, no wooden legs, no living room',
    useLegs: false,
    useMood: false,
  },
  'boat cushion': {
    subject: 'marine boat bench cushion with waterproof seams',
    setting: 'on a boat deck, marine upholstery product photo',
    avoid: 'not a sofa, not an armchair, no wooden legs',
    useLegs: false,
    useMood: false,
  },
  headboard: {
    subject: 'upholstered bed headboard panel',
    setting: 'behind a neatly made bed',
    avoid: 'not a chair, no seat cushion, no legs',
    useLegs: false,
    useMood: true,
  },
  'dining chair seat': {
    subject: 'dining chair with a newly upholstered seat pad',
    setting: 'at a dining table',
    avoid: 'not an armchair, not a sofa',
    useLegs: true,
    useMood: true,
  },
};

export function dreamPrompt(a: DreamAnswers): string {
  const piece = clean(a.piece);
  const guidance = PIECE_GUIDANCE[piece.toLowerCase()];
  const parts = [
    guidance
      ? `professional product photo of a custom reupholstered ${guidance.subject}`
      : `professional product photo of a custom reupholstered ${clean(a.style)} ${piece}`,
    `upholstered in ${clean(a.colour)} ${clean(a.fabric)}`,
    a.tufting && a.tufting !== 'none' ? `${clean(a.tufting)} tufting` : 'smooth tight upholstery, no tufting',
    guidance?.useLegs === false ? '' : a.legs ? `${clean(a.legs)} legs` : '',
    guidance?.setting ?? (a.mood ? `${clean(a.mood)} interior mood` : ''),
    guidance?.useMood && a.mood ? `${clean(a.mood)} mood` : '',
    guidance?.avoid ?? '',
    'soft natural light, realistic fabric texture, high detail, full piece in frame',
  ];
  return parts.filter(Boolean).join(', ');
}

export function photoPrompt(opts: { piece: string; fabric: string; colour: string; style: string; description?: string }): string {
  return [
    `the same ${clean(opts.piece) || 'piece of furniture'} reupholstered in ${clean(opts.colour)} ${clean(opts.fabric)}`,
    opts.style ? `${clean(opts.style)} style` : '',
    opts.description ? clean(opts.description) : '',
    'same shape and frame, realistic fabric texture, professional upholstery, natural light',
  ]
    .filter(Boolean)
    .join(', ');
}

/** Pollinations: free text-to-image, no key. The browser loads the image straight from this URL. */
export function pollinationsUrl(prompt: string, seed = Math.floor(Math.random() * 1e6), size = 768): string {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${size}&height=${size}&nologo=true&seed=${seed}`;
}
