'use client'
import { useState, useRef, useEffect } from 'react'

const tabs = ['Posts', 'Reels', 'Saved']

interface UserData {
  _id: string
  firstName: string
  lastName: string
  username: string
  bio?: string
  skills: string[]
  websiteUrl?: string
  githubUrl?: string
  linkedinUrl?: string
  twitterUrl?: string
  avatar?: string
  coverImage?: string
  followersCount: number
  followingCount: number
  postsCount: number
}

interface EditForm {
  firstName: string
  lastName: string
  bio: string
  skills: string[]
  websiteUrl: string
  githubUrl: string
  linkedinUrl: string
  skillInput: string
}

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('Posts')
  const [following, setFollowing] = useState(false)
  const [coverImage, setCoverImage] = useState<string | null>(null)
  const [coverLoading, setCoverLoading] = useState(false)
  const [user, setUser] = useState<UserData | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editForm, setEditForm] = useState<EditForm>({
    firstName: '', lastName: '', bio: '',
    skills: [], websiteUrl: '', githubUrl: '',
    linkedinUrl: '', skillInput: '',
  })

  const coverInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    fetch('/api/users/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setUser(data.data)
          if (data.data.coverImage) setCoverImage(data.data.coverImage)
        }
      })
  }, [])

  const openEditModal = () => {
    if (!user) return
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      bio: user.bio || '',
      skills: user.skills || [],
      websiteUrl: user.websiteUrl || '',
      githubUrl: user.githubUrl || '',
      linkedinUrl: user.linkedinUrl || '',
      skillInput: '',
    })
    setShowEditModal(true)
  }

  const addSkill = () => {
    const s = editForm.skillInput.trim()
    if (!s || editForm.skills.includes(s) || editForm.skills.length >= 10) return
    setEditForm(f => ({ ...f, skills: [...f.skills, s], skillInput: '' }))
  }

  const removeSkill = (skill: string) => {
    setEditForm(f => ({ ...f, skills: f.skills.filter(s => s !== skill) }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('accessToken')
      const res = await fetch('/api/users/update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          firstName: editForm.firstName,
          lastName: editForm.lastName,
          bio: editForm.bio,
          skills: editForm.skills,
          websiteUrl: editForm.websiteUrl,
          githubUrl: editForm.githubUrl,
          linkedinUrl: editForm.linkedinUrl,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setUser(data.data)
        setShowEditModal(false)
      }
    } catch {
      alert('Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { alert('Max 5MB'); return }

    setCoverImage(URL.createObjectURL(file))
    setCoverLoading(true)
    try {
      const token = localStorage.getItem('accessToken')
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload/cover-img', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      if (data.success) setCoverImage(data.data.coverImage)
      else { alert(data.message || 'Upload failed'); setCoverImage(null) }
    } catch {
      alert('Upload failed'); setCoverImage(null)
    } finally {
      setCoverLoading(false)
    }
  }

  const fullName = user ? `${user.firstName} ${user.lastName}` : ''

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', backgroundColor: '#000000', color: '#ffffff' }}>

      {/* Cover */}
      <div style={{ width: '100%', height: '200px', position: 'relative', backgroundColor: '#0f0f0f', overflow: 'hidden' }}>
        {coverImage
          ? <img src={coverImage} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
          : <div style={{ width: '100%', height: '100%', backgroundImage: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%)' }} />
        }
        {coverLoading && (
          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid #F5E827', borderTopColor: 'transparent', animation: 'spin 0.6s linear infinite' }} />
          </div>
        )}
        <button onClick={() => coverInputRef.current?.click()} disabled={coverLoading} style={{
          position: 'absolute', bottom: '12px', right: '12px',
          backgroundColor: 'rgba(0,0,0,0.7)', border: '1px solid #333',
          borderRadius: '8px', padding: '6px 12px', color: '#ffffff',
          fontSize: '12px', cursor: 'pointer', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          {coverLoading ? 'Uploading...' : 'Edit cover'}
        </button>
        <input ref={coverInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCoverUpload} />
      </div>

      {/* Profile Info */}
      <div style={{ padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '-48px', marginBottom: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '96px', height: '96px', borderRadius: '50%',
              backgroundColor: '#F5E827', border: '3px solid #000000',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '32px', fontWeight: 800, color: '#000000', overflow: 'hidden',
            }}>
              {user?.avatar
                ? <img src={user.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : (user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U' : 'U')
              }
            </div>
            <div style={{ position: 'absolute', bottom: '4px', right: '4px', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#22C55E', border: '2px solid #000000' }} />
          </div>

          <div style={{ display: 'flex', gap: '8px', paddingBottom: '4px' }}>
            {/* Edit Profile button */}
            <button onClick={openEditModal} style={{
              backgroundColor: 'transparent', border: '1px solid #333',
              borderRadius: '8px', padding: '8px 16px',
              color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}>
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit profile
            </button>
            <button onClick={() => setFollowing(f => !f)} style={{
              backgroundColor: following ? 'transparent' : '#F5E827',
              color: following ? '#ffffff' : '#000000',
              border: following ? '1px solid #333' : 'none',
              borderRadius: '8px', padding: '8px 20px',
              fontSize: '13px', fontWeight: 700, cursor: 'pointer',
            }}>
              {following ? 'Following' : 'Follow'}
            </button>
            <button style={{
              backgroundColor: 'transparent', border: '1px solid #333',
              borderRadius: '8px', padding: '8px 16px',
              color: '#ffffff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            }}>Message</button>
            <button style={{
              backgroundColor: 'transparent', border: '1px solid #333',
              borderRadius: '8px', padding: '8px 10px', color: '#ffffff',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
            }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Name */}
        <div style={{ marginBottom: '0.5rem' }}>
          <h1 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 2px' }}>{fullName || 'Loading...'}</h1>
          <p style={{ fontSize: '13px', color: '#555555', margin: 0 }}>@{user?.username || '...'}</p>
        </div>

        {/* Bio */}
        {user?.bio && (
          <p style={{ fontSize: '14px', color: '#aaaaaa', lineHeight: 1.6, margin: '0 0 0.75rem', maxWidth: '480px' }}>
            {user.bio}
          </p>
        )}

        {/* Links */}
        {(user?.websiteUrl || user?.githubUrl || user?.linkedinUrl) && (
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.75rem' }}>
            {user?.websiteUrl && (
              <a href={user.websiteUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#F5E827', fontSize: '13px', textDecoration: 'none' }}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
                {user.websiteUrl.replace(/^https?:\/\//, '')}
              </a>
            )}
            {user?.githubUrl && (
              <a href={user.githubUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#F5E827', fontSize: '13px', textDecoration: 'none' }}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                </svg>
                {user.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '')}
              </a>
            )}
            {user?.linkedinUrl && (
              <a href={user.linkedinUrl} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#F5E827', fontSize: '13px', textDecoration: 'none' }}>
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
                </svg>
                LinkedIn
              </a>
            )}
          </div>
        )}

        {/* Skills */}
        {user?.skills && user.skills.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            {user.skills.map(skill => (
              <span key={skill} style={{
                backgroundColor: '#0f0f0f', border: '1px solid #1a1a1a',
                borderRadius: '6px', padding: '3px 10px',
                fontSize: '12px', color: '#888888',
              }}>{skill}</span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'flex', gap: '2rem', paddingBottom: '1rem', borderBottom: '1px solid #1a1a1a' }}>
          {[
            { value: user?.postsCount ?? 0, label: 'Posts' },
            { value: user?.followersCount ?? 0, label: 'Followers' },
            { value: user?.followingCount ?? 0, label: 'Following' },
          ].map(({ value, label }) => (
            <button key={label} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              <span style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>{value}</span>
              <span style={{ fontSize: '13px', color: '#555555', marginLeft: '4px' }}>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #1a1a1a', position: 'sticky', top: '56px', backgroundColor: '#000000', zIndex: 10 }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            flex: 1, background: 'none', border: 'none', cursor: 'pointer',
            padding: '14px', fontSize: '13px', fontWeight: 600,
            color: activeTab === tab ? '#ffffff' : '#444444',
            borderBottom: activeTab === tab ? '2px solid #F5E827' : '2px solid transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          }}>
            {tab === 'Posts' && <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>}
            {tab === 'Reels' && <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>}
            {tab === 'Saved' && <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>}
            {tab}
          </button>
        ))}
      </div>

      {/* Empty state */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem', textAlign: 'center' }}>
        <p style={{ fontSize: '15px', fontWeight: 600, color: '#333', margin: '0 0 6px' }}>No {activeTab.toLowerCase()} yet</p>
        <p style={{ fontSize: '13px', color: '#222', margin: 0 }}>{activeTab} will appear here.</p>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem',
        }} onClick={e => { if (e.target === e.currentTarget) setShowEditModal(false) }}>
          <div style={{
            backgroundColor: '#0a0a0a', border: '1px solid #1a1a1a',
            borderRadius: '16px', width: '100%', maxWidth: '520px',
            maxHeight: '90vh', overflowY: 'auto',
          }}>
            {/* Modal header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid #1a1a1a' }}>
              <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Edit profile</h2>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex' }}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Modal body */}
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {/* Name row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {(['firstName', 'lastName'] as const).map((field, i) => (
                  <div key={field}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px' }}>
                      {i === 0 ? 'First name' : 'Last name'}
                    </label>
                    <input
                      value={editForm[field]}
                      onChange={e => setEditForm(f => ({ ...f, [field]: e.target.value }))}
                      style={{
                        width: '100%', backgroundColor: '#111', border: '1px solid #222',
                        borderRadius: '8px', padding: '9px 12px', fontSize: '14px',
                        color: '#ffffff', outline: 'none', boxSizing: 'border-box',
                      }}
                      onFocus={e => (e.target.style.borderColor = '#F5E827')}
                      onBlur={e => (e.target.style.borderColor = '#222')}
                    />
                  </div>
                ))}
              </div>

              {/* Bio */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px' }}>
                  Bio <span style={{ color: '#333' }}>({editForm.bio.length}/300)</span>
                </label>
                <textarea
                  value={editForm.bio}
                  maxLength={300}
                  rows={3}
                  onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                  style={{
                    width: '100%', backgroundColor: '#111', border: '1px solid #222',
                    borderRadius: '8px', padding: '9px 12px', fontSize: '14px',
                    color: '#ffffff', outline: 'none', resize: 'none',
                    boxSizing: 'border-box', fontFamily: 'inherit',
                  }}
                  onFocus={e => (e.target.style.borderColor = '#F5E827')}
                  onBlur={e => (e.target.style.borderColor = '#222')}
                />
              </div>

              {/* Website */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px' }}>Website URL <span style={{ color: '#333' }}>(optional)</span></label>
                <input
                  value={editForm.websiteUrl}
                  onChange={e => setEditForm(f => ({ ...f, websiteUrl: e.target.value }))}
                  placeholder="https://yoursite.com"
                  style={{ width: '100%', backgroundColor: '#111', border: '1px solid #222', borderRadius: '8px', padding: '9px 12px', fontSize: '14px', color: '#ffffff', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => (e.target.style.borderColor = '#F5E827')}
                  onBlur={e => (e.target.style.borderColor = '#222')}
                />
              </div>

              {/* GitHub */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px' }}>GitHub URL <span style={{ color: '#333' }}>(optional)</span></label>
                <input
                  value={editForm.githubUrl}
                  onChange={e => setEditForm(f => ({ ...f, githubUrl: e.target.value }))}
                  placeholder="https://github.com/username"
                  style={{ width: '100%', backgroundColor: '#111', border: '1px solid #222', borderRadius: '8px', padding: '9px 12px', fontSize: '14px', color: '#ffffff', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => (e.target.style.borderColor = '#F5E827')}
                  onBlur={e => (e.target.style.borderColor = '#222')}
                />
              </div>

              {/* LinkedIn */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px' }}>LinkedIn URL <span style={{ color: '#333' }}>(optional)</span></label>
                <input
                  value={editForm.linkedinUrl}
                  onChange={e => setEditForm(f => ({ ...f, linkedinUrl: e.target.value }))}
                  placeholder="https://linkedin.com/in/username"
                  style={{ width: '100%', backgroundColor: '#111', border: '1px solid #222', borderRadius: '8px', padding: '9px 12px', fontSize: '14px', color: '#ffffff', outline: 'none', boxSizing: 'border-box' }}
                  onFocus={e => (e.target.style.borderColor = '#F5E827')}
                  onBlur={e => (e.target.style.borderColor = '#222')}
                />
              </div>

              {/* Skills */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px' }}>
                  Skills <span style={{ color: '#333' }}>(optional, max 10)</span>
                </label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <input
                    value={editForm.skillInput}
                    onChange={e => setEditForm(f => ({ ...f, skillInput: e.target.value }))}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                    placeholder="e.g. React, Docker..."
                    style={{ flex: 1, backgroundColor: '#111', border: '1px solid #222', borderRadius: '8px', padding: '9px 12px', fontSize: '14px', color: '#ffffff', outline: 'none' }}
                    onFocus={e => (e.target.style.borderColor = '#F5E827')}
                    onBlur={e => (e.target.style.borderColor = '#222')}
                  />
                  <button onClick={addSkill} style={{
                    backgroundColor: '#F5E827', color: '#000', border: 'none',
                    borderRadius: '8px', padding: '9px 14px', fontSize: '13px',
                    fontWeight: 700, cursor: 'pointer',
                  }}>Add</button>
                </div>
                {editForm.skills.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {editForm.skills.map(skill => (
                      <span key={skill} style={{
                        backgroundColor: '#111', border: '1px solid #222',
                        borderRadius: '6px', padding: '3px 8px 3px 10px',
                        fontSize: '12px', color: '#888',
                        display: 'flex', alignItems: 'center', gap: '6px',
                      }}>
                        {skill}
                        <button onClick={() => removeSkill(skill)} style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#555', padding: 0, display: 'flex', alignItems: 'center',
                          fontSize: '14px', lineHeight: 1,
                        }}>×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal footer */}
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #1a1a1a', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowEditModal(false)} style={{
                backgroundColor: 'transparent', border: '1px solid #222',
                borderRadius: '8px', padding: '9px 20px', color: '#ffffff',
                fontSize: '13px', cursor: 'pointer',
              }}>Cancel</button>
              <button onClick={handleSave} disabled={saving} style={{
                backgroundColor: saving ? '#A89B00' : '#F5E827',
                color: '#000000', border: 'none', borderRadius: '8px',
                padding: '9px 24px', fontSize: '13px', fontWeight: 700,
                cursor: saving ? 'not-allowed' : 'pointer',
              }}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}