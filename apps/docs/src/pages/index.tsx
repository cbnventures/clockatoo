import {
  BlogPreview,
  BrowserFrame,
  Canvas,
  Features,
  Showcase,
  Spotlight,
} from '@cbnventures/docusaurus-preset-nova/blocks';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';

import adminOfficeDark from '../../docs/features/_assets_/admin-office-dark.png';
import adminOfficeLight from '../../docs/features/_assets_/admin-office-light.png';
import adminTodayDark from '../../docs/features/_assets_/admin-today-dark.png';
import adminTodayLight from '../../docs/features/_assets_/admin-today-light.png';
import staffCheckinDark from '../../docs/features/_assets_/staff-checkin-dark.png';
import staffCheckinLight from '../../docs/features/_assets_/staff-checkin-light.png';
import styles from './index.module.css';

import type { Pages_Index_Home_Returns } from '../types/pages/index.d.ts';

/**
 * Pages - Home.
 *
 * Composes the Clockatoo landing page: hero with a copy of the Today view,
 * feature highlights, web UI spotlight showcase, and recent blog posts.
 *
 * @returns {Pages_Index_Home_Returns}
 *
 * @since 0.0.0
 */
function Home(): Pages_Index_Home_Returns {
  return (
    <Layout description="Run Clockatoo on your own server for Name and PIN check-in, interactive map geofences with per-person overrides, static or rotating QR codes, and local payroll exports.">
      <Head>
        <title>Clockatoo - Self-Hosted Employee Time Clock</title>
      </Head>
      <Canvas container="full" className={styles['hero']}>
        <div className={styles['hero-inner']}>
          <div className={styles['hero-content']}>
            <p className="nova-hero-eyebrow">Self-Hosted Employee Time Clock</p>
            <Heading as="h1" className="nova-hero-heading">
              Simple team check-in. Keep every record on your own server.
            </Heading>
            <p className="nova-hero-tagline">
              Staff sign in at /checkin over HTTPS with a name and PIN on a phone or shared office tablet. Managers verify punches with interactive map geofences, live photos, and static or rotating QR codes, then export approved hours for payroll.
            </p>
            <div className={`nova-hero-actions ${styles['hero-actions']}`}>
              <Link className="nova-cta-primary" to="/docs/getting-started/quickstart/">Get Started</Link>
              <Link className="nova-cta-secondary" to="/docs/overview/">Learn More</Link>
            </div>
          </div>
          <div className={styles['dashboard']} aria-hidden="true">
            <div className={styles['dashboard-header']}>
              <p className={styles['dashboard-title']}>Today</p>
              <span className={styles['dashboard-button']}>Add time</span>
            </div>
            <dl className={styles['dashboard-stats']}>
              <div className={styles['dashboard-stat']}>
                <dt className={styles['dashboard-stat-label']}>Office QR</dt>
                <dd className={styles['dashboard-stat-value']}>
                  <span className={`${styles['badge']} ${styles['badge-secondary']}`}>Rotating (30s)</span>
                </dd>
              </div>
              <div className={styles['dashboard-stat']}>
                <dt className={styles['dashboard-stat-label']}>Clocked in</dt>
                <dd className={styles['dashboard-stat-value']}>6 of 8</dd>
              </div>
              <div className={styles['dashboard-stat']}>
                <dt className={styles['dashboard-stat-label']}>Geofence</dt>
                <dd className={styles['dashboard-stat-value']}>Circle · 150 m</dd>
              </div>
              <div className={styles['dashboard-stat']}>
                <dt className={styles['dashboard-stat-label']}>Needs review</dt>
                <dd className={styles['dashboard-stat-value']}>1 flag</dd>
              </div>
            </dl>
            <p className={styles['dashboard-section-title']}>Recent punches</p>
            <ul className={styles['result-list']}>
              <li className={styles['result']}>
                <span className={styles['result-text']}>
                  <span className={styles['result-name']}>Maya Patel</span>
                  <span className={styles['result-detail']}>/checkin · Name + PIN · 8:30 AM</span>
                </span>
                <span className={`${styles['badge']} ${styles['badge-success']}`}>Clocked in</span>
              </li>
              <li className={styles['result']}>
                <span className={styles['result-text']}>
                  <span className={styles['result-name']}>Devon Brooks</span>
                  <span className={styles['result-detail']}>/display/qr · Photo + Geofence · 8:34 AM</span>
                </span>
                <span className={`${styles['badge']} ${styles['badge-success']}`}>Clocked in</span>
              </li>
              <li className={styles['result']}>
                <span className={styles['result-text']}>
                  <span className={styles['result-name']}>Jordan Lee</span>
                  <span className={styles['result-detail']}>Shared tablet · Location skipped · 8:42 AM</span>
                </span>
                <span className={`${styles['badge']} ${styles['badge-warning']}`}>Needs review</span>
              </li>
              <li className={styles['result']}>
                <span className={styles['result-text']}>
                  <span className={styles['result-name']}>Sam Rivera</span>
                  <span className={styles['result-detail']}>8:00 AM - 4:15 PM · 8h 15m</span>
                </span>
                <span className={`${styles['badge']} ${styles['badge-secondary']}`}>Approved</span>
              </li>
            </ul>
          </div>
        </div>
      </Canvas>
      <main>
        <Features
          items={[
            {
              icon: 'lucide:key-round',
              title: 'Name and PIN Check-In',
              description: 'Staff open /checkin over HTTPS on a phone or shared office tablet, enter their name and 4-8 digit PIN (shared PINs allowed across distinct names), and punch in or out on one screen.',
            },
            {
              icon: 'lucide:map-pin',
              title: 'Map Geofences and Per-Person Rules',
              description: 'Draw a Circle radius (25-2,000 m) or Custom polygon (3-50 corners) on the office map, then override any employee under Settings → People with a custom geofence or Anywhere.',
            },
            {
              icon: 'lucide:qr-code',
              title: 'Static or Rotating QR Codes',
              description: 'Print a static QR wall poster or switch to Rotating QR (30s) on a live /display/qr screen so every visit requires a fresh scan at the entrance.',
            },
            {
              icon: 'lucide:file-text',
              title: 'Live Staff Notice Editor',
              description: 'Edit your Markdown staff notice side by side with clickable template variables, publish versioned UUID updates, and view the exact notice each employee acknowledged.',
            },
            {
              icon: 'lucide:download',
              title: 'Corrections and Payroll Exports',
              description: 'Review flagged punches, correct hours with a written reason while keeping original punches on file, lock pay periods, and export CSV, Excel, PDF, or payroll presets.',
            },
            {
              icon: 'lucide:hard-drive',
              title: 'Self-Hosted Privacy',
              description: 'Run one prebuilt Docker container with local SQLite databases and local punch photos. No cloud account, no facial recognition, and separate retention periods with legal holds.',
            },
          ]}
        />
        <Spotlight heading="Inside Clockatoo" surface="alt" className={styles['shot-spotlight']}>
          <Showcase
            tabsLabel="Clockatoo screens"
            items={[
              {
                label: 'Today',
                heading: 'See who is clocked in today',
                description: 'The Today console shows who is clocked in, daily and weekly hours, open review flags, and one-click actions to add missing time or open an employee timesheet.',
                link: {
                  label: 'Read the Admin Guide',
                  to: '/docs/features/admin/',
                },
                content: (
                  <BrowserFrame title="Clockatoo" url="clock.example.com" favicon="/favicon.svg">
                    <ThemedImage
                      sources={{
                        light: adminTodayLight,
                        dark: adminTodayDark,
                      }}
                      alt="Clockatoo Today console showing active employee count, review flags, and individual employee shift cards"
                      width={1280}
                      height={800}
                    />
                  </BrowserFrame>
                ),
              },
              {
                label: 'Geofence',
                heading: 'Draw the office boundary on a map',
                description: 'Set a Circle radius or Custom polygon under Settings → Office, and override individual staff under Settings → People with a custom geofence or Anywhere for remote work.',
                link: {
                  label: 'Configure Office Geofences',
                  to: '/docs/features/admin/#set-up-the-office-4-step-setup-wizard',
                },
                content: (
                  <BrowserFrame title="Clockatoo" url="clock.example.com/settings" favicon="/favicon.svg">
                    <ThemedImage
                      sources={{
                        light: adminOfficeLight,
                        dark: adminOfficeDark,
                      }}
                      alt="Clockatoo Settings Office page showing the interactive map geofence editor with Circle and Custom polygon controls and radius presets"
                      width={1280}
                      height={800}
                    />
                  </BrowserFrame>
                ),
              },
              {
                label: 'Check-In',
                heading: 'Fast Name and PIN punches on any device',
                description: 'Staff open /checkin over HTTPS on their phone or a shared office tablet, enter their name and PIN, and complete any required notice, photo, or location check.',
                link: {
                  label: 'Read the Staff Guide',
                  to: '/docs/features/staff/',
                },
                content: (
                  <BrowserFrame title="Clockatoo" url="clock.example.com/checkin" favicon="/favicon.svg">
                    <ThemedImage
                      sources={{
                        light: staffCheckinLight,
                        dark: staffCheckinDark,
                      }}
                      alt="Clockatoo staff check-in page with company header, live server time, Name and PIN inputs, and Continue button"
                      width={1280}
                      height={800}
                    />
                  </BrowserFrame>
                ),
              },
            ]}
          />
        </Spotlight>
        <BlogPreview
          heading="From the Blog"
          description="Practical guides for staff and managers."
          auto={true}
          limit={3}
          sort="newest"
        />
      </main>
    </Layout>
  );
}

export default Home;
