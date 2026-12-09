/* © 2026 Yules · CreativeFactory.studio · buildyou. Stitch, CR-7 and this software are original work. All rights reserved. */
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PIECES, pieceById, typicalSize } from '../../../shared/estimator';
import type { DreamAnswers } from '../../../shared/render';
import { Field } from '../../components/Layout';
import { RenderImage } from '../../components/RenderImage';
import { PageHeading, useAnnounce } from '../../lib/a11y';
import { renderDream, type RenderResult } from '../../lib/api';
import { usePortal } from './ShopPortal';

const OPTIONS = {
  style: ['Mid-century modern', 'Classic Chesterfield', 'Traditional', 'Modern minimal', 'Scandinavian', 'Art deco', 'Farmhouse', 'Boho'],
  fabric: ['velvet', 'boucle', 'linen', 'leather', 'performance fabric', 'chenille', 'wool', 'outdoor fabric'],
  tufting: ['none', 'button', 'deep diamond', 'channel', 'biscuit'],
  legs: ['tapered wood', 'turned wood', 'brass', 'black metal', 'bun feet', 'hidden'],
  mood: ['cozy', 'bright and airy', 'dark and moody', 'luxe', 'playful'],
};

export default function DreamPanel() {
  const p = usePortal();
  const navigate = useNavigate();
  const announce = useAnnounce();
  const [a, setA] = useState<DreamAnswers>({
    piece: pieceById(p.sheet.piece ?? 'sofa').label,
    style: OPTIONS.style[0],
    fabric: OPTIONS.fabric[0],
    colour: 'emerald green',
    tufting: 'none',
    legs: OPTIONS.legs[0],
    mood: OPTIONS.mood[0],
  });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [result, setResult] = useState<RenderResult | null>(null);
  const set = (k: keyof DreamAnswers) => (e: { target: { value: string } }) => setA({ ...a, [k]: e.target.value });
  const dreamPiece = PIECES.find((x) => x.label === a.piece) ?? pieceById(p.sheet.piece ?? 'sofa');
  const dreamSummary = `Dream build: ${a.colour} ${a.fabric} ${a.style} ${a.piece}, ${a.tufting} tufting, ${a.legs} legs, ${a.mood} mood`;

  function carryDreamToSheet(withTypicalSize: boolean) {
    const size = typicalSize(dreamPiece.id);
    p.set((s) => ({
      sheet: {
        ...s.sheet,
        piece: dreamPiece.id,
        fabric: `${a.colour} ${a.fabric}`,
        width: s.sheet.width ?? (withTypicalSize ? size.width : s.sheet.width),
        depth: s.sheet.depth ?? (withTypicalSize ? size.depth : s.sheet.depth),
        height: s.sheet.height ?? (withTypicalSize ? size.height : s.sheet.height),
        units: s.sheet.units ?? 'in',
        notes: s.sheet.notes.includes(dreamSummary) ? s.sheet.notes : [...s.sheet.notes, dreamSummary],
      },
    }));
  }

  function estimateThisBuild() {
    carryDreamToSheet(true);
    announce('Estimate opened with your dream build and typical starting measurements. You can change the measurements there.');
    navigate(`/s/${p.slug}/estimate`);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus('Painting your dream build…');
    const r = await renderDream(a, setStatus);
    setBusy(false);
    setStatus('');
    setResult(r);
    p.set((s) => ({
      renders: r.imageUrl
        ? [...s.renders, { url: r.imageUrl, label: r.label, method: r.method, usedPhoto: false, caption: dreamSummary }]
        : s.renders,
      sheet: {
        ...s.sheet,
        piece: dreamPiece.id,
        fabric: `${a.colour} ${a.fabric}`,
        notes: s.sheet.notes.includes(dreamSummary) ? s.sheet.notes : [...s.sheet.notes, dreamSummary],
      },
    }));
    announce(r.imageUrl ? 'Your dream build is ready.' : 'The free image service is busy. You can still estimate this build.');
  }

  const select = (k: keyof typeof OPTIONS, label: string) => (
    <Field id={`dr-${k}`} label={label}>
      <select id={`dr-${k}`} value={a[k]} onChange={set(k)}>
        {OPTIONS[k].map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </Field>
  );

  return (
    <>
      <PageHeading>Dream project builder</PageHeading>
      <p className="muted">Answer a few questions and Stitch paints your idea. AI preview, final may vary.</p>
      <form className="card" onSubmit={submit}>
        <div className="grid two">
          <Field id="dr-piece" label="Piece">
            <select id="dr-piece" value={a.piece} onChange={set('piece')}>
              {PIECES.map((x) => (
                <option key={x.id}>{x.label}</option>
              ))}
            </select>
          </Field>
          {select('style', 'Style')}
          {select('fabric', 'Fabric')}
          <Field id="dr-colour" label="Colour">
            <input id="dr-colour" value={a.colour} onChange={set('colour')} />
          </Field>
          {select('tufting', 'Tufting')}
          {select('legs', 'Legs')}
          {select('mood', 'Mood of the room')}
        </div>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Painting…' : 'Show me'}
        </button>
        {status && (
          <p role="status" aria-live="polite">
            {status}
          </p>
        )}
      </form>
      {result && (
        <section className="card" aria-labelledby="dream-h">
          <h2 id="dream-h">Your dream build</h2>
          {result.imageUrl ? (
            <RenderImage url={result.imageUrl} alt={`${a.colour} ${a.fabric} ${a.style} ${a.piece}, ${a.tufting} tufting, ${a.legs} legs`} />
          ) : (
            <p role="alert" className="error">
              {result.note ?? 'The free image service is busy. Wait a minute and tap Show me again.'}
            </p>
          )}
          <p className="muted">
            Estimate this build carries your dream piece and fabric over, with typical starting measurements you can
            change.
          </p>
          <p className="row" style={{ marginTop: 10 }}>
            <button type="button" className="btn" onClick={estimateThisBuild}>
              Estimate this build
            </button>
            <Link className="btn primary" to={`/s/${p.slug}/book`} onClick={() => carryDreamToSheet(false)}>
              Book this
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
