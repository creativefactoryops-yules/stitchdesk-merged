/* © 2026 Yules · CreativeFactory.studio · buildyou. Stitch, CR-7 and this software are original work. All rights reserved. */
import { useState } from 'react';
import { PageHeading } from '../../lib/a11y';
import { trialDaysLeft } from '../../lib/format';
import { useShop } from './ShopApp';

const BILLING_EMAIL = 'forcebuildyou@gmail.com';

// Pilot billing is manual and real: Interac e-Transfer, then Yules activates the shop.
// There is no card checkout and nothing is charged automatically.
export default function Billing() {
  const { shop } = useShop();
  const [copied, setCopied] = useState(false);
  const days = trialDaysLeft(shop.trialStartedAt);
  const ends = new Date(new Date(shop.trialStartedAt).getTime() + 14 * 86400000);
  const subject = encodeURIComponent(`Activate StitchDesk for ${shop.name}`);
  const body = encodeURIComponent(
    [
      'Hi Yules,',
      '',
      `I sent the $29 CAD StitchDesk payment for ${shop.name} (${shop.slug}).`,
      'Please switch our plan on and confirm when it is active.',
      '',
      'Name:',
      'Shop phone:',
    ].join('\n'),
  );

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(BILLING_EMAIL);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <PageHeading>Billing</PageHeading>
      <section className="card">
        <h2>Your plan</h2>
        <p>
          {shop.plan === 'trial'
            ? `Free trial: ${days} day${days === 1 ? '' : 's'} left (ends ${ends.toLocaleDateString('en-CA', { month: 'long', day: 'numeric' })}).`
            : shop.plan === 'active'
              ? 'Your StitchDesk plan is active.'
              : `Plan: ${shop.plan}.`}
        </p>
        <p>After the trial, StitchDesk is $29 CAD a month per shop, plus tax.</p>
        <h3>Keep StitchDesk after your trial</h3>
        <ol>
          <li>
            Send <strong>$29 CAD</strong> by Interac e-Transfer to <strong>{BILLING_EMAIL}</strong>.
          </li>
          <li>Put your shop name in the e-Transfer message.</li>
          <li>Email Yules so she can switch your plan on by hand and confirm it.</li>
        </ol>
        <p>
          <button className="primary" type="button" onClick={() => void copyEmail()}>
            Copy e-Transfer email
          </button>{' '}
          <a className="btn" href={`mailto:${BILLING_EMAIL}?subject=${subject}&body=${body}`}>
            Email Yules to activate
          </a>
        </p>
        {copied && <p role="status">Copied: {BILLING_EMAIL}</p>}
        <p className="notice">
          No card checkout is switched on and nothing renews automatically. Your plan is active only after Yules
          confirms your e-Transfer and switches it on.
        </p>
      </section>
    </>
  );
}
