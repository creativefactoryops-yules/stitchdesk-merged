/* © 2026 Yules · CreativeFactory.studio · buildyou. Stitch, CR-7 and this software are original work. All rights reserved. */
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { PageHeading } from '../lib/a11y';
import { DEMO_SLUG } from '../data/seed';
import { isDemo } from '../data';

const PILOT_EMAIL = 'forcebuildyou@gmail.com';
const pilotSubject = encodeURIComponent('StitchDesk founding pilot for my upholstery shop');
const pilotBody = encodeURIComponent(
  [
    'Hi Yules,',
    '',
    'I would like to try StitchDesk for my shop.',
    '',
    'Shop name:',
    'City:',
    'Best contact name:',
    'Phone:',
    'Website or Instagram:',
    'What kinds of jobs do you want more of?',
    '',
    'Please set up my 14-day founding pilot.',
  ].join('\n'),
);
export const PILOT_MAILTO = `mailto:${PILOT_EMAIL}?subject=${pilotSubject}&body=${pilotBody}`;

export default function Home() {
  return (
    <Layout>
      <PageHeading>StitchDesk: the front desk that never puts the needle down</PageHeading>
      <p>
        Stitch is a copper shop robot (model CR-7) for upholstery shops. Clients chat with Stitch, get an instant
        estimate range, see an AI preview of their piece in a new fabric, and book a drop-off. Your staff run every job
        from one board.
      </p>

      <section className="card" aria-labelledby="h-pilot">
        <h2 id="h-pilot">Founding pilot for GTA upholstery shops</h2>
        <p>
          I am opening <strong>five founding pilot spots</strong>. I set up your shop page, rates, swatches, and Stitch
          answers with you, then you try it with real clients for 14 days.
        </p>
        <p>
          <strong>Free for 14 days, then $29 CAD a month per shop, plus tax.</strong> No card to start. If you keep it,
          payment is by Interac e-Transfer and I switch your plan on by hand.
        </p>
        <p>
          <a className="btn primary" href={PILOT_MAILTO}>
            Request my pilot setup
          </a>{' '}
          {isDemo && (
            <Link className="btn" to={`/s/${DEMO_SLUG}`}>
              Try the client demo first
            </Link>
          )}
        </p>
        <p className="muted">
          The demo shop is pretend, so its bookings stay on that device. A pilot shop gets its own page and setup.
        </p>
      </section>

      <div className="grid two">
        <section className="card" aria-labelledby="h-clients">
          <h2 id="h-clients">For your clients</h2>
          <ul>
            <li>Chat by text or voice, with a job sheet that fills itself</li>
            <li>Instant yardage and price range with 13% HST shown</li>
            <li>AI style previews in a new fabric</li>
            <li>Dream-project builder, swatch library, and booking</li>
            <li>A private link to follow their job</li>
          </ul>
          {isDemo && (
            <Link className="btn primary" to={`/s/${DEMO_SLUG}`}>
              Try the demo shop as a client
            </Link>
          )}
        </section>
        <section className="card" aria-labelledby="h-shop">
          <h2 id="h-shop">For your shop</h2>
          <ul>
            <li>Dashboard: drop-offs, pickups, new leads, and revenue</li>
            <li>Jobs board from lead to picked up</li>
            <li>Client files and a quote builder with printable quotes</li>
            <li>Suppliers, swatches, and Teach Stitch your own answers</li>
          </ul>
          <Link className="btn primary" to="/shop">
            {isDemo ? 'Open the demo shop desk' : 'Staff sign in'}
          </Link>
        </section>
      </div>

      <section className="card" aria-labelledby="h-honest">
        <h2 id="h-honest">What Stitch does not do yet</h2>
        <ul>
          <li>Stitch does not answer your shop phone yet. Clients use your StitchDesk web page.</li>
          <li>Estimates are ranges. Your shop confirms the final price after seeing the piece.</li>
          <li>Online card payments are not switched on. Pilot billing is by Interac e-Transfer.</li>
        </ul>
      </section>
    </Layout>
  );
}
