import Link from 'next/link'

export default function LandingPage() {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#000000',
      color: '#ffffff',
      fontFamily: 'sans-serif',
    }}>

      {/* Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #1a1a1a',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 2rem', height: '56px',
      }}>
        <span style={{ fontSize: '20px', fontWeight: 800, color: '#F5E827', letterSpacing: '-0.5px' }}>
          DevConnect
        </span>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/login" style={{
            color: '#aaaaaa', textDecoration: 'none',
            fontSize: '14px', fontWeight: 500, padding: '8px 16px',
            borderRadius: '8px', transition: 'color 0.15s',
          }}>
            Sign in
          </Link>
          <Link href="/register" style={{
            backgroundColor: '#F5E827', color: '#000000',
            textDecoration: 'none', fontSize: '14px', fontWeight: 700,
            padding: '8px 18px', borderRadius: '8px',
          }}>
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '0 1.5rem',
        paddingTop: '56px',
      }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          backgroundColor: '#111111', border: '1px solid #2a2a2a',
          borderRadius: '999px', padding: '6px 14px',
          fontSize: '12px', color: '#888888', marginBottom: '2rem',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#F5E827', display: 'inline-block' }} />
          Built for developers, by developers
        </div>

        {/* Heading */}
        <h1 style={{
          fontSize: 'clamp(36px, 7vw, 72px)',
          fontWeight: 800, lineHeight: 1.1,
          letterSpacing: '-2px', margin: '0 0 1.5rem',
          maxWidth: '800px',
        }}>
          Where developers{' '}
          <span style={{ color: '#F5E827' }}>build</span>
          {' '}in public
        </h1>

        <p style={{
          fontSize: 'clamp(15px, 2vw, 18px)',
          color: '#666666', lineHeight: 1.7,
          maxWidth: '520px', margin: '0 0 2.5rem',
        }}>
          Share your work, discover projects, connect with devs building the future. Posts, reels, articles — all in one place.
        </p>

        {/* CTA */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/register" style={{
            backgroundColor: '#F5E827', color: '#000000',
            textDecoration: 'none', fontSize: '15px', fontWeight: 700,
            padding: '13px 28px', borderRadius: '10px',
          }}>
            Create free account
          </Link>
          <Link href="/login" style={{
            backgroundColor: '#111111', color: '#ffffff', border: '1px solid #2a2a2a',
            textDecoration: 'none', fontSize: '15px', fontWeight: 600,
            padding: '13px 28px', borderRadius: '10px',
          }}>
            Sign in
          </Link>
        </div>

        {/* Stats */}
        <div style={{
          display: 'flex', gap: '3rem', marginTop: '4rem',
          flexWrap: 'wrap', justifyContent: 'center',
        }}>
          {[
            { value: '10K+', label: 'Developers' },
            { value: '50K+', label: 'Posts shared' },
            { value: '100+', label: 'Countries' },
          ].map(({ value, label }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '0 0 4px' }}>{value}</p>
              <p style={{ fontSize: '13px', color: '#555555', margin: 0 }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{
        padding: '5rem 1.5rem',
        borderTop: '1px solid #111111',
        maxWidth: '1100px', margin: '0 auto',
      }}>
        <p style={{ textAlign: 'center', fontSize: '13px', color: '#F5E827', fontWeight: 700, letterSpacing: '2px', marginBottom: '1rem' }}>
          FEATURES
        </p>
        <h2 style={{ textAlign: 'center', fontSize: 'clamp(24px, 4vw, 40px)', fontWeight: 800, margin: '0 0 3rem', letterSpacing: '-1px' }}>
          Everything a dev needs
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1px', backgroundColor: '#111111',
          border: '1px solid #111111', borderRadius: '16px', overflow: 'hidden',
        }}>
          {[
            {
              icon: (
                <svg width="22" height="22" fill="none" stroke="#F5E827" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                </svg>
              ),
              title: 'Posts & Articles',
              desc: 'Share quick updates or long-form articles. Markdown supported.',
            },
            {
              icon: (
                <svg width="22" height="22" fill="none" stroke="#F5E827" strokeWidth="2" viewBox="0 0 24 24">
                  <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>
                </svg>
              ),
              title: 'Reels',
              desc: 'Short video demos, tutorials, and walkthroughs for devs.',
            },
            {
              icon: (
                <svg width="22" height="22" fill="none" stroke="#F5E827" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                </svg>
              ),
              title: 'GitHub Integration',
              desc: 'Link repos, showcase projects, display contribution graph.',
            },
            {
              icon: (
                <svg width="22" height="22" fill="none" stroke="#F5E827" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              ),
              title: 'Real-time Chat',
              desc: 'DMs with read receipts, typing indicators and presence.',
            },
            {
              icon: (
                <svg width="22" height="22" fill="none" stroke="#F5E827" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
              ),
              title: 'Search & Trending',
              desc: 'Discover devs, posts, tags and trending repositories.',
            },
            {
              icon: (
                <svg width="22" height="22" fill="none" stroke="#F5E827" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              ),
              title: 'Follow & Feed',
              desc: 'Personalized feed from devs you follow. Algorithmic + chronological.',
            },
          ].map(({ icon, title, desc }) => (
            <div key={title} style={{
              backgroundColor: '#000000', padding: '2rem',
            }}>
              <div style={{ marginBottom: '1rem' }}>{icon}</div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 8px', color: '#ffffff' }}>{title}</h3>
              <p style={{ fontSize: '13px', color: '#555555', margin: 0, lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Bottom */}
      <section style={{
        textAlign: 'center', padding: '5rem 1.5rem',
        borderTop: '1px solid #111111',
      }}>
        <h2 style={{ fontSize: 'clamp(24px, 4vw, 40px)', fontWeight: 800, margin: '0 0 1rem', letterSpacing: '-1px' }}>
          Ready to build in public?
        </h2>
        <p style={{ fontSize: '15px', color: '#555555', margin: '0 0 2rem' }}>
          Join thousands of developers sharing their journey.
        </p>
        <Link href="/register" style={{
          backgroundColor: '#F5E827', color: '#000000',
          textDecoration: 'none', fontSize: '15px', fontWeight: 700,
          padding: '13px 32px', borderRadius: '10px', display: 'inline-block',
        }}>
          Get started for free
        </Link>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid #111111', padding: '1.5rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '1rem',
      }}>
        <span style={{ fontSize: '14px', fontWeight: 800, color: '#F5E827' }}>DevConnect</span>
        <p style={{ fontSize: '12px', color: '#333333', margin: 0 }}>© 2026 DevConnect. All rights reserved.</p>
      </footer>

    </div>
  )
}