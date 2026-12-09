/* © 2026 Yules · CreativeFactory.studio · buildyou. Stitch, CR-7 and this software are original work. All rights reserved. */
import type { ChatTurn, JobSheet, FaqEntry } from '../../shared/types';
import { OFFLINE_MESSAGE } from '../../shared/prompt';
import { dreamPrompt, photoPrompt, pollinationsUrl, RENDER_LABEL, type DreamAnswers } from '../../shared/render';

export interface ChatResult {
  reply: string;
  sheet: JobSheet | null;
  offline: boolean;
}

/** Sends the WHOLE conversation so Stitch remembers it. Offline notices are not sent back as Stitch turns. */
export async function askStitch(opts: {
  history: (ChatTurn & { offline?: boolean })[];
  sheet: JobSheet;
  shopSlug: string;
  shop: { name: string; city?: string; hours?: string; etransferEmail?: string; faq?: FaqEntry[] };
}): Promise<ChatResult> {
  const history = opts.history.filter((t) => !t.offline).map(({ role, text }) => ({ role, text }));
  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ history, sheet: opts.sheet, shopSlug: opts.shopSlug, shop: opts.shop }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(String(r.status));
    const d = await r.json();
    return { reply: String(d.reply ?? OFFLINE_MESSAGE), sheet: d.sheet ?? null, offline: Boolean(d.offline) };
  } catch {
    return { reply: OFFLINE_MESSAGE, sheet: null, offline: true };
  }
}

export interface RenderResult {
  imageUrl: string;
  label: string;
  method: string;
  usedPhoto: boolean;
  note?: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function retryAfterMs(r: Response): number {
  const raw = r.headers.get('retry-after');
  if (!raw) return 45_000;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.min(55_000, Math.max(1_000, seconds * 1000));
  const when = Date.parse(raw);
  return Number.isFinite(when) ? Math.min(55_000, Math.max(1_000, when - Date.now())) : 45_000;
}

/**
 * Pollinations returns a cute “Busy right now” picture to an <img> tag when its free slot is full.
 * Fetching as a script gets the real 402/429 instead, so we can wait for the next free slot and retry
 * rather than presenting the busy card as the customer's dream build.
 */
async function fetchPollinationsImage(prompt: string, onStatus?: (msg: string) => void): Promise<string> {
  let lastError = 'The free image service is busy.';
  for (let attempt = 0; attempt < 3; attempt++) {
    const url = pollinationsUrl(prompt);
    try {
      const r = await fetch(url, {
        headers: { Accept: 'image/jpeg' },
        signal: AbortSignal.timeout(60_000),
      });
      if (r.ok && (r.headers.get('content-type') ?? '').startsWith('image/')) {
        const blob = await r.blob();
        if (blob.size > 1_000) return URL.createObjectURL(blob);
        lastError = 'The free image service sent an empty picture.';
      } else if (r.status === 402 || r.status === 429) {
        const wait = retryAfterMs(r);
        lastError = 'The free image service is busy.';
        if (attempt < 2) {
          onStatus?.(`The free image service is busy. Waiting ${Math.ceil(wait / 1000)} seconds for the next free slot…`);
          await sleep(wait);
          onStatus?.('Painting your dream build…');
          continue;
        }
      } else {
        lastError = `The free image service answered ${r.status}.`;
      }
    } catch {
      lastError = 'The free image service did not answer.';
    }
    if (attempt < 2) await sleep(3_000);
  }
  throw new Error(lastError);
}

async function finishRender(result: RenderResult, prompt: string, onStatus?: (msg: string) => void): Promise<RenderResult> {
  if (!result.imageUrl.includes('image.pollinations.ai')) return result;
  try {
    return { ...result, imageUrl: await fetchPollinationsImage(prompt, onStatus) };
  } catch (e) {
    return {
      ...result,
      imageUrl: '',
      note: `${(e as Error).message} Wait a minute and tap Show me again. You can still estimate this build below.`,
    };
  }
}

async function postRender(body: unknown): Promise<RenderResult | null> {
  try {
    const r = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(35000),
    });
    if (!r.ok) return null;
    return (await r.json()) as RenderResult;
  } catch {
    return null;
  }
}

export async function renderDream(answers: DreamAnswers, onStatus?: (msg: string) => void): Promise<RenderResult> {
  const prompt = dreamPrompt(answers);
  const result =
    (await postRender({ mode: 'dream', answers })) ?? {
      imageUrl: pollinationsUrl(prompt),
      label: RENDER_LABEL,
      method: 'pollinations',
      usedPhoto: false,
    };
  return finishRender(result, prompt, onStatus);
}

export async function renderFromPhoto(
  opts: { image: string; piece: string; fabric: string; colour: string; style: string },
  onStatus?: (msg: string) => void,
): Promise<RenderResult> {
  const prompt = photoPrompt(opts);
  const result =
    (await postRender({ mode: 'photo', ...opts })) ?? {
      imageUrl: pollinationsUrl(prompt),
      label: RENDER_LABEL,
      method: 'pollinations-text-fallback',
      usedPhoto: false,
      note: 'Made from your description, not your photo: the photo service is not reachable from here.',
    };
  return finishRender(result, prompt, onStatus);
}
