'use client'

import { useEffect, useState } from 'react'
import ToastContainer from '@/components/ui/ToastContainer'
import { useToast } from '@/lib/useToast'
import { RosterCycle } from '@/types/roster'

type User = { id: string; name: string; initials: string; color: string }
type ShiftType = { id: string; name: string; startTime: string; endTime: string; color: string; shortCode: string }


const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  DRAFT:  { bg: '#FAEEDA', color: '#633806' },
  ACTIVE: { bg: '#E1F5EE', color: '#085041' },
  CLOSED: { bg: '#F1EFE8', color: '#444441' },
}

const PRESET_COLORS = [
  '#0474C4', '#5379AE', '#06457F', '#2C444C',
  '#1D9E75', '#639922', '#BA7517', '#E24B4A',
]

export default function SettingsPage() {
  const [users, setUsers]               = useState<User[]>([])
  const [shifts, setShifts]             = useState<ShiftType[]>([])
  const [cycles, setCycles]             = useState<RosterCycle[]>([])
  const [editingUser, setEditingUser]   = useState<User | null>(null)
  const [editingShift, setEditingShift] = useState<ShiftType | null>(null)
  const [saving, setSaving]             = useState(false)
  const [activeTab, setActiveTab]       = useState<'team' | 'shifts' | 'cycles'>('team')
  const [newCycle, setNewCycle]         = useState({ label: '', startDate: '' })
  const [creating, setCreating]         = useState(false)
  const { toasts, showToast, dismissToast } = useToast()

  useEffect(() => {
    fetch('/api/staff').then(r => r.json()).then(setUsers)
    fetch('/api/shifts').then(r => r.json()).then(setShifts)
    fetch('/api/cycles').then(r => r.json()).then(setCycles)
  }, [])

  function reloadCycles() {
    fetch('/api/cycles').then(r => r.json()).then(setCycles)
  }

  async function saveUser() {
    if (!editingUser) return
    setSaving(true)
    try {
      const res = await fetch(`/api/staff/${editingUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editingUser.name, initials: editingUser.initials, color: editingUser.color }),
      })
      if (!res.ok) throw new Error()
      const updated = await res.json()
      setUsers(prev => prev.map(u => u.id === updated.id ? updated : u))
      setEditingUser(null)
      showToast(`${updated.name} updated`, 'success')
    } catch { showToast('Could not save changes', 'error') }
    finally { setSaving(false) }
  }

  async function saveShift() {
    if (!editingShift) return
    setSaving(true)
    try {
      const res = await fetch(`/api/shifts/${editingShift.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editingShift.name, startTime: editingShift.startTime, endTime: editingShift.endTime, color: editingShift.color, shortCode: editingShift.shortCode }),
      })
      if (!res.ok) throw new Error()
      const updated = await res.json()
      setShifts(prev => prev.map(s => s.id === updated.id ? updated : s))
      setEditingShift(null)
      showToast(`${updated.name} shift updated`, 'success')
    } catch { showToast('Could not save changes', 'error') }
    finally { setSaving(false) }
  }

  async function createCycle() {
    if (!newCycle.label || !newCycle.startDate) {
      showToast('Please fill in both label and start date', 'error')
      return
    }
    setCreating(true)
    try {
      const res = await fetch('/api/cycles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCycle),
      })
      if (!res.ok) throw new Error()
      const cycle = await res.json()

      const genRes = await fetch(`/api/cycles/${cycle.id}/generate`, { method: 'POST' })
      if (!genRes.ok) throw new Error()

      showToast(`Cycle "${cycle.label}" created — ${cycle.cycleRef}`, 'success')
      setNewCycle({ label: '', startDate: '' })
      reloadCycles()
    } catch { showToast('Could not create cycle', 'error') }
    finally { setCreating(false) }
  }

  async function handleCycleAction(id: string, action: 'activate' | 'close') {
    const confirmMsg = action === 'close'
      ? 'Close this cycle? It will be locked permanently and cannot be edited.'
      : 'Activate this cycle? It will become the live roster.'
    if (!window.confirm(confirmMsg)) return

    try {
      const res = await fetch(`/api/cycles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const data = await res.json()
      if (!res.ok) { showToast(data.error ?? 'Action failed', 'error'); return }
      showToast(action === 'activate' ? 'Cycle activated' : 'Cycle closed and archived', 'success')
      reloadCycles()
    } catch { showToast('Action failed', 'error') }
  }

  async function deleteCycle(id: string) {
    if (!window.confirm('Delete this draft cycle? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/cycles/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      showToast('Draft cycle deleted', 'success')
      reloadCycles()
    } catch { showToast('Could not delete cycle', 'error') }
  }

  function downloadExport(id: string, type: 'full' | 'summary') {
    window.open(`/api/cycles/${id}/export?type=${type}`, '_blank')
  }

  const inputStyle = {
    width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-light)', fontSize: '13px',
    background: 'var(--color-bg-card)', color: 'var(--color-text-body)',
    fontFamily: 'inherit', boxSizing: 'border-box' as const,
  }
  const labelStyle = {
    fontSize: '12px', fontWeight: 500 as const,
    color: 'var(--color-text-heading)', display: 'block' as const, marginBottom: '5px',
  }
  const btnBase = {
    padding: '7px 14px', borderRadius: 'var(--radius-sm)',
    fontSize: '12px', cursor: 'pointer' as const, fontFamily: 'inherit',
  }

  return (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: '24px 16px', background: 'var(--color-bg-page)', minHeight: '100vh' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--color-text-heading)', margin: 0 }}>Settings</h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '6px', fontSize: '14px' }}>Manage your team, shifts, and roster cycles</p>
      </div>

      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px' }}>
        {(['team', 'shifts', 'cycles'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            ...btnBase,
            padding: '7px 18px',
            fontWeight: activeTab === tab ? 500 : 400,
            background: activeTab === tab ? 'var(--color-primary)' : 'var(--color-bg-card)',
            color: activeTab === tab ? '#fff' : 'var(--color-text-muted)',
            border: activeTab === tab ? 'none' : '1px solid var(--color-light)',
          }}>
            {tab === 'team' ? 'Team members' : tab === 'shifts' ? 'Shift types' : 'Roster cycles'}
          </button>
        ))}
      </div>

      {activeTab === 'team' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {users.map(user => {
            const isEditing = editingUser?.id === user.id
            const current = isEditing ? editingUser! : user
            return (
              <div key={user.id} style={{ background: 'var(--color-bg-card)', border: `1px solid ${isEditing ? 'var(--color-primary)' : 'var(--color-light)'}`, borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: isEditing ? '16px' : 0 }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: current.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600, flexShrink: 0 }}>{current.initials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text-heading)' }}>{current.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{current.initials} · {current.color}</div>
                  </div>
                  {!isEditing && <button onClick={() => setEditingUser({ ...user })} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Edit</button>}
                </div>
                {isEditing && (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                      <div><label style={labelStyle}>Full name</label><input style={inputStyle} value={editingUser!.name} onChange={e => setEditingUser(p => p ? { ...p, name: e.target.value } : p)} /></div>
                      <div><label style={labelStyle}>Initials</label><input style={inputStyle} value={editingUser!.initials} maxLength={3} onChange={e => setEditingUser(p => p ? { ...p, initials: e.target.value.toUpperCase() } : p)} /></div>
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={labelStyle}>Color</label>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' as const }}>
                        {PRESET_COLORS.map(c => <div key={c} onClick={() => setEditingUser(p => p ? { ...p, color: c } : p)} style={{ width: '28px', height: '28px', borderRadius: '50%', background: c, cursor: 'pointer', border: editingUser!.color === c ? '3px solid var(--color-navy)' : '2px solid transparent' }} />)}
                        <input type="color" value={editingUser!.color} onChange={e => setEditingUser(p => p ? { ...p, color: e.target.value } : p)} style={{ width: '28px', height: '28px', borderRadius: '50%', border: 'none', cursor: 'pointer', padding: 0 }} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => setEditingUser(null)} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Cancel</button>
                      <button onClick={saveUser} disabled={saving} style={{ ...btnBase, border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 500, opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : 'Save changes'}</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {activeTab === 'shifts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {shifts.map(shift => {
            const isEditing = editingShift?.id === shift.id
            const current = isEditing ? editingShift! : shift
            return (
              <div key={shift.id} style={{ background: 'var(--color-bg-card)', border: `1px solid ${isEditing ? 'var(--color-primary)' : 'var(--color-light)'}`, borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: isEditing ? '16px' : 0 }}>
                  <div style={{ padding: '4px 12px', borderRadius: 'var(--radius-sm)', background: current.color, fontSize: '12px', fontWeight: 600, color: 'var(--color-navy)', flexShrink: 0 }}>{current.shortCode}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text-heading)' }}>{current.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{current.startTime} – {current.endTime}</div>
                  </div>
                  {!isEditing && <button onClick={() => setEditingShift({ ...shift })} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Edit</button>}
                </div>
                {isEditing && (
                  <div>
                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                      <div><label style={labelStyle}>Shift name</label><input style={inputStyle} value={editingShift!.name} onChange={e => setEditingShift(p => p ? { ...p, name: e.target.value } : p)} /></div>
                      <div><label style={labelStyle}>Start time</label><input style={inputStyle} type="time" value={editingShift!.startTime} onChange={e => setEditingShift(p => p ? { ...p, startTime: e.target.value } : p)} /></div>
                      <div><label style={labelStyle}>End time</label><input style={inputStyle} type="time" value={editingShift!.endTime} onChange={e => setEditingShift(p => p ? { ...p, endTime: e.target.value } : p)} /></div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                      <div><label style={labelStyle}>Short code</label><input style={inputStyle} value={editingShift!.shortCode} maxLength={2} onChange={e => setEditingShift(p => p ? { ...p, shortCode: e.target.value.toUpperCase() } : p)} /></div>
                      <div>
                        <label style={labelStyle}>Color</label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          {PRESET_COLORS.map(c => <div key={c} onClick={() => setEditingShift(p => p ? { ...p, color: c } : p)} style={{ width: '24px', height: '24px', borderRadius: '50%', background: c, cursor: 'pointer', border: editingShift!.color === c ? '3px solid var(--color-navy)' : '2px solid transparent' }} />)}
                          <input type="color" value={editingShift!.color} onChange={e => setEditingShift(p => p ? { ...p, color: e.target.value } : p)} style={{ width: '24px', height: '24px', border: 'none', cursor: 'pointer', padding: 0 }} />
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => setEditingShift(null)} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Cancel</button>
                      <button onClick={saveShift} disabled={saving} style={{ ...btnBase, border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 500, opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : 'Save changes'}</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {activeTab === 'cycles' && (
        <div>
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-light)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', marginBottom: '20px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-heading)', marginBottom: '14px' }}>Create new cycle</div>
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={labelStyle}>Cycle label</label>
                <input style={inputStyle} placeholder="e.g. Jul–Aug 2026" value={newCycle.label} onChange={e => setNewCycle(p => ({ ...p, label: e.target.value }))} />
              </div>
              <div>
                <label style={labelStyle}>Start date</label>
                <input style={inputStyle} type="date" value={newCycle.startDate} onChange={e => setNewCycle(p => ({ ...p, startDate: e.target.value }))} />
              </div>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
              End date is automatically set to 27 days after start (28-day cycle). The roster will be auto-generated from the rotation pattern.
            </div>
            <button onClick={createCycle} disabled={creating} style={{ ...btnBase, border: 'none', background: 'var(--color-primary)', color: '#fff', fontWeight: 500, opacity: creating ? 0.7 : 1 }}>
              {creating ? 'Creating...' : 'Create cycle'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {cycles.map(cycle => {
              const s = STATUS_STYLES[cycle.status] ?? STATUS_STYLES.CLOSED
              return (
                <div key={cycle.id} style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-light)', borderRadius: 'var(--radius-lg)', padding: '16px 18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' as const }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--color-text-heading)' }}>{cycle.label}</span>
                        <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '4px', fontWeight: 600, background: s.bg, color: s.color }}>{cycle.status}</span>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{cycle.cycleRef}</span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                        {new Date(cycle.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} – {new Date(cycle.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {cycle.closedAt && ` · Closed ${new Date(cycle.closedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' as const }}>
                      {cycle.status !== 'CLOSED' && (
                        <>
                          <button onClick={() => downloadExport(cycle.id, 'full')} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Export full CSV</button>
                          <button onClick={() => downloadExport(cycle.id, 'summary')} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Export summary</button>
                        </>
                      )}
                      {cycle.status === 'CLOSED' && (
                        <>
                          <button onClick={() => downloadExport(cycle.id, 'full')} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Export full CSV</button>
                          <button onClick={() => downloadExport(cycle.id, 'summary')} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)' }}>Export summary</button>
                        </>
                      )}
                      {cycle.status === 'DRAFT' && (
                        <>
                          <button onClick={() => handleCycleAction(cycle.id, 'activate')} style={{ ...btnBase, border: 'none', background: 'var(--color-deep)', color: '#fff', fontWeight: 500 }}>Activate</button>
                          <button onClick={() => deleteCycle(cycle.id)} style={{ ...btnBase, border: '1px solid #F09595', background: 'none', color: '#A32D2D' }}>Delete</button>
                        </>
                      )}
                      {cycle.status === 'ACTIVE' && (
                        <button onClick={() => handleCycleAction(cycle.id, 'close')} style={{ ...btnBase, border: '1px solid var(--color-light)', background: 'none', color: 'var(--color-text-muted)', fontWeight: 500 }}>Close cycle</button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </main>
  )
}