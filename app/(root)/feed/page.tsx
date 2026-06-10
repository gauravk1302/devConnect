import React from 'react'

const FeedPage = () => {
  return (
    <div>
      {/* Create Post */}
      <div style={{
        borderBottom: '1px solid #1a1a1a', padding: '1rem',
        display: 'flex', gap: '12px', alignItems: 'center',
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
          backgroundColor: '#F5E827', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '13px', fontWeight: 700, color: '#000',
        }}>U</div>
        <div style={{
          flex: 1, backgroundColor: '#0a0a0a', border: '1px solid #1a1a1a',
          borderRadius: '10px', padding: '11px 14px', cursor: 'text',
          color: '#333333', fontSize: '14px',
        }}>
          What are you building today?
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #1a1a1a' }}>
        {['For You', 'Following'].map((tab, i) => (
          <button key={tab} style={{
            flex: 1, background: 'none', border: 'none', cursor: 'pointer',
            padding: '14px', fontSize: '14px', fontWeight: 600,
            color: i === 0 ? '#ffffff' : '#555555',
            borderBottom: i === 0 ? '2px solid #F5E827' : '2px solid transparent',
          }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Empty State */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: '5rem 2rem', textAlign: 'center',
      }}>
        <svg width="40" height="40" fill="none" stroke="#222" strokeWidth="1.5" viewBox="0 0 24 24" style={{ marginBottom: '1rem' }}>
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M3 9h18M9 21V9"/>
        </svg>
        <p style={{ fontSize: '15px', fontWeight: 600, color: '#333', margin: '0 0 6px' }}>No posts yet</p>
        <p style={{ fontSize: '13px', color: '#222', lineHeight: 1.6, margin: 0 }}>
          Post karo ya devs ko follow karo.
        </p>
      </div>
    </div>
  )
}


export default FeedPage