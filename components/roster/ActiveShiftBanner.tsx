'use client'

import { useEffect, useState } from 'react'

interface CurrentShift {
  shiftName: string
  shiftStart: string
  shiftEnd: string
  date: string
  person: {
    id: string
    name: string
    initials: string
    color: string
    phone: string | null
  }
}

const SHIFT_THEME: Record<
  string,
  {
    bg: string
    accent: string
    muted: string
    emoji: string
  }
> = {
  Morning: {
    bg: '#EFF6FF',
    accent: '#1D4ED8',
    muted: '#BFDBFE',
    emoji: '🌅',
  },
  Evening: {
    bg: '#FFFBEB',
    accent: '#B45309',
    muted: '#FDE68A',
    emoji: '🌆',
  },
  Night: {
    bg: '#F5F3FF',
    accent: '#6D28D9',
    muted: '#DDD6FE',
    emoji: '🌙',
  },
}

function useBDClock() {
  const [time, setTime] = useState('')

  useEffect(() => {
    function tick() {
      const bd = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date())

      setTime(bd)
    }

    tick()

    const id = setInterval(tick, 1000)

    return () => clearInterval(id)
  }, [])

  return time
}

export default function ActiveShiftBanner() {
  const [current, setCurrent] = useState<CurrentShift | null>(null)
  const [loading, setLoading] = useState(true)

  const time = useBDClock()

  useEffect(() => {
    function load() {
      fetch('/api/roster/current')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          setCurrent(d)
          setLoading(false)
        })
        .catch(() => {
          setLoading(false)
        })
    }

    load()

    const id = setInterval(load, 60_000)

    return () => clearInterval(id)
  }, [])

  if (loading || !current) {
    return null
  }

  const theme =
    SHIFT_THEME[current.shiftName] ?? SHIFT_THEME.Morning

  const whatsappHref = current.person.phone
    ? `https://wa.me/${current.person.phone.replace(/\D/g, '')}`
    : null

  return (
    <div
      style={{
        backgroundColor: theme.bg,
        border: `1px solid ${theme.muted}`,
        borderRadius: 'var(--radius-lg)',
        padding: '16px 20px',
        marginBottom: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap',
      }}
    >
      {/* Left: who's on duty */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}
      >
        {/* Live pulse dot */}
        <div
          style={{
            position: 'relative',
            width: '12px',
            height: '12px',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: theme.accent,
              position: 'absolute',
            }}
          />

          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: theme.accent,
              position: 'absolute',
              animation: 'pulse-ring 2s ease-out infinite',
            }}
          />
        </div>

        {/* Shift info */}
        <div>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 200,
              color: theme.accent,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-body)',
              marginBottom: '4px',
            }}
          >
            {theme.emoji} {current.shiftName} Shift ·{' '}
            {current.shiftStart}–{current.shiftEnd}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: current.person.color,
                flexShrink: 0,
              }}
            />

            <span
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-display)',
                lineHeight: 1,
              }}
            >
              {current.person.name}
            </span>

            <span
              style={{
                fontSize: '13px',
                fontWeight: 200,
                color: 'var(--color-text-muted)',
                fontFamily: 'var(--font-body)',
              }}
            >
              on duty
            </span>
          </div>
        </div>
      </div>

      {/* Right: clock + WhatsApp */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        {/* Live clock */}
        <div style={{ textAlign: 'right' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '22px',
              fontWeight: 700,
              color: theme.accent,
              letterSpacing: '0.04em',
            }}
          >
            {time}
          </span>

          <span
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '10px',
              fontWeight: 200,
              color: theme.accent,
              opacity: 0.7,
              marginLeft: '4px',
            }}
          >
            BD
          </span>
        </div>

        {/* WhatsApp button */}
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 18px',
              backgroundColor: '#25D366',
              color: '#fff',
              borderRadius: 'var(--radius-md)',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: 700,
              fontFamily: 'var(--font-body)',
              whiteSpace: 'nowrap',
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.85'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1'
            }}
          >
            {/* WhatsApp SVG icon */}
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="currentColor"
              style={{ flexShrink: 0 }}
              aria-hidden="true"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>

            Contact on WhatsApp
          </a>
        ) : (
          <span
            style={{
              fontSize: '12px',
              color: 'var(--color-text-muted)',
              fontStyle: 'italic',
            }}
          >
            No phone on file
          </span>
        )}
      </div>
    </div>
  )
}