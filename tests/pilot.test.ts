/* © 2026 Yules · CreativeFactory.studio · buildyou. Stitch, CR-7 and this software are original work. All rights reserved. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const home = readFileSync(new URL('../src/pages/Home.tsx', import.meta.url), 'utf8');
const billing = readFileSync(new URL('../src/pages/shop/Billing.tsx', import.meta.url), 'utf8');
const dream = readFileSync(new URL('../src/pages/client/DreamPanel.tsx', import.meta.url), 'utf8');
const portal = readFileSync(new URL('../src/pages/client/ShopPortal.tsx', import.meta.url), 'utf8');

describe('founding pilot offer', () => {
  it('states the real pilot terms and limits', () => {
    expect(home).toContain('five founding pilot spots');
    expect(home).toContain('Free for 14 days, then $29 CAD a month');
    expect(home).toContain('No card to start');
    expect(home).toContain('its bookings stay on that device');
    expect(home).toContain('does not answer your shop phone yet');
    expect(home).toContain('forcebuildyou@gmail.com');
  });

  it('uses manual e-Transfer activation instead of a fake checkout', () => {
    expect(billing).toContain('Interac e-Transfer');
    expect(billing).toContain('switch your plan on by hand');
    expect(billing).toContain('nothing renews automatically');
    expect(billing).not.toContain('disabled');
    expect(billing).not.toContain('placeholder');
  });

  it('carries a dream build into a working estimate', () => {
    expect(dream).toContain('Estimate this build');
    expect(dream).toContain('carryDreamToSheet(true)');
    expect(dream).toContain('typicalSize(dreamPiece.id)');
    expect(dream).toContain("navigate(`/s/${p.slug}/estimate`)");
  });

  it('keeps the shop subscription bar off the client page', () => {
    expect(portal).not.toContain('<TrialBar');
  });
});
