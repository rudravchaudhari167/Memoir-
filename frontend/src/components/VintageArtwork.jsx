export function HourglassLogo({ size = 34, color = '#F5E5D2' }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.35)}
      viewBox="0 0 32 44"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <rect x="4" y="2" width="24" height="4" rx="2" fill={color} />
      <rect x="4" y="38" width="24" height="4" rx="2" fill={color} />
      <path
        d="M8 6C10.5 14 14 19.5 16 22C18 19.5 21.5 14 24 6"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 38C10.5 30 14 24.5 16 22C18 24.5 21.5 30 24 38"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 36L16 29L22 36Z" fill={color} opacity="0.82" />
      <path d="M11 10L16 16L21 10Z" fill={color} opacity="0.45" />
    </svg>
  );
}

export function BotanicalSprig({ size = 56, color = '#73745B', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 56C22 40 33 26 48 12"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M22 43C14 41 10 35 12 29C18 31 23 36 22 43Z" fill={color} opacity="0.72" />
      <path d="M26 39C34 41 40 37 41 31C35 30 29 33 26 39Z" fill={color} opacity="0.72" />
      <path d="M31 29C24 26 21 20 24 14C29 17 33 22 31 29Z" fill={color} opacity="0.78" />
      <path d="M36 24C44 26 50 22 52 16C45 15 39 18 36 24Z" fill={color} opacity="0.78" />
      <path d="M46 14C45 8 49 4 54 6C53 11 50 14 46 14Z" fill={color} opacity="0.88" />
    </svg>
  );
}

export function SunriseLandscape({ className = '' }) {
  return (
    <svg
      viewBox="0 0 600 150"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="skyFade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFF8EE" stopOpacity="0" />
          <stop offset="35%" stopColor="#F8E4CB" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#EED0B0" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id="sunGlow" cx="72%" cy="38%" r="30%">
          <stop offset="0%" stopColor="#FFF3D4" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#F4C79B" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#F2D4B9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="150" fill="url(#skyFade)" />
      <rect width="600" height="150" fill="url(#sunGlow)" />
      <circle cx="430" cy="54" r="24" fill="#FDF3D7" opacity="0.88" />
      <path
        d="M150 150L255 82L345 122L445 64L555 112L600 92V150Z"
        fill="#B6A58F"
        opacity="0.45"
      />
      <path
        d="M210 150L318 96L410 130L508 80L600 122V150Z"
        fill="#7E8267"
        opacity="0.52"
      />
      <path
        d="M290 150L390 118L485 138L600 108V150Z"
        fill="#5C644B"
        opacity="0.35"
      />
    </svg>
  );
}

export function PolaroidThumbnail() {
  return (
    <div
      aria-hidden="true"
      style={{
        width: 96,
        height: 82,
        padding: '4px 4px 12px',
        background: '#FDF9F2',
        border: '1px solid #DFCEBA',
        borderRadius: 8,
        position: 'relative',
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(85, 64, 47, 0.12)',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: '#BD7861',
          zIndex: 2,
        }}
      />
      <div style={{ width: '100%', height: '100%', borderRadius: 4, overflow: 'hidden', background: '#F2D4B9' }}>
        <SunriseLandscape />
      </div>
    </div>
  );
}

export function EnvelopeIllustration({ locked }) {
  return (
    <svg width="210" height="122" viewBox="0 0 210 122" fill="none" aria-hidden="true">
      <rect x="6" y="10" width="198" height="106" rx="8" fill="#F8EBDA" stroke="#D5C2AA" strokeWidth="1.8" />
      {locked ? (
        <>
          <path d="M8 14L105 70L202 14" fill="#EFE0CC" stroke="#CBB79D" strokeWidth="1.6" />
          <path d="M8 112L80 58" stroke="#D5C2AA" strokeWidth="1.4" />
          <path d="M202 112L130 58" stroke="#D5C2AA" strokeWidth="1.4" />
          <circle cx="105" cy="70" r="17" fill="#BD7861" />
          <circle cx="105" cy="70" r="13.5" fill="none" stroke="#F4D7C8" strokeWidth="1.2" opacity="0.8" />
          <text
            x="105"
            y="74"
            textAnchor="middle"
            fill="#FFF3E5"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            TC
          </text>
        </>
      ) : (
        <>
          <path d="M8 112L105 52L202 112" stroke="#D5C2AA" strokeWidth="1.4" />
          <rect x="30" y="16" width="150" height="58" rx="4" fill="#FFFDF8" stroke="#E0D2BE" />
          <line x1="45" y1="30" x2="165" y2="30" stroke="#D4C4AE" strokeWidth="1.4" />
          <line x1="45" y1="42" x2="152" y2="42" stroke="#D4C4AE" strokeWidth="1.4" />
          <line x1="45" y1="54" x2="132" y2="54" stroke="#D4C4AE" strokeWidth="1.4" />
          <circle cx="155" cy="56" r="10" fill="#73745B" opacity="0.2" />
          <path d="M150 56L154 60L161 52" stroke="#585B44" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

export function PostageStamp() {
  return (
    <svg width="72" height="66" viewBox="0 0 72 66" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="70" height="64" rx="2" fill="#EEDCC4" stroke="#D6BE9F" strokeDasharray="3 2" />
      <rect x="5" y="5" width="62" height="56" stroke="#BD7861" strokeWidth="1.2" />
      <text x="36" y="15" textAnchor="middle" fill="#BD7861" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
        TIMECAPSULE
      </text>
      <g transform="translate(27, 20)">
        <HourglassLogo size={16} color="#BD7861" />
      </g>
      <text x="36" y="55" textAnchor="middle" fill="#BD7861" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
        POSTAGE
      </text>
      <circle cx="58" cy="24" r="13" stroke="rgba(64, 48, 32, 0.35)" strokeWidth="1" />
      <line x1="42" y1="24" x2="68" y2="24" stroke="rgba(64, 48, 32, 0.35)" strokeWidth="1" />
    </svg>
  );
}

export function PostcardEtching() {
  return (
    <div
      className="vintage-card"
      style={{
        background: '#FAF1E2',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '0.6rem',
        padding: '0.95rem 1.1rem',
      }}
      aria-label="Vintage mountain postcard"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            fontFamily: 'var(--font-script)',
            fontSize: '1.05rem',
            fontWeight: 700,
            color: 'var(--warm-brown)',
          }}
        >
          Best Wishes
        </span>
        <span
          aria-hidden="true"
          style={{
            width: 22,
            height: 26,
            background: '#E8D5BC',
            border: '1px dashed #BD7861',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.68rem',
            color: '#BD7861',
            fontWeight: 700,
          }}
        >
          ★
        </span>
      </div>
      <svg viewBox="0 0 180 78" width="100%" height="78" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="176" height="74" rx="8" fill="#F2E2CC" stroke="#DECBB3" />
        <circle cx="136" cy="22" r="10" fill="#F6C89E" opacity="0.85" />
        <path d="M8 74L54 34L92 58L130 28L172 64V74Z" fill="#B5A48E" opacity="0.6" />
        <path d="M22 74L72 44L114 66L156 40L172 56V74Z" fill="#73745B" opacity="0.55" />
      </svg>
      <p
        style={{
          fontFamily: 'var(--font-serif)',
          fontStyle: 'italic',
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          textAlign: 'end',
        }}
      >
        Keep writing your story ♡
      </p>
    </div>
  );
}

export function NavIcon({ type, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.9',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    style: { flexShrink: 0 },
  };

  switch (type) {
    case 'DASHBOARD':
      return (
        <svg {...props}>
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
      );
    case 'JOURNAL':
      return (
        <svg {...props}>
          <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4z" />
          <path d="M5 20a3 3 0 0 1 3-3h11" />
          <line x1="9" y1="8" x2="15" y2="8" />
        </svg>
      );
    case 'LETTERS':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case 'GOALS':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'SHOPPING':
      return (
        <svg {...props}>
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="18" cy="20" r="1.5" />
          <path d="M2 3h3l2.4 12h11.2l2-8H6.2" />
        </svg>
      );
    case 'JOURNEY':
      return (
        <svg {...props}>
          <line x1="5" y1="21" x2="5" y2="4" />
          <path d="M5 4h13l-3 4.5L18 13H5" fill="currentColor" opacity="0.2" />
          <path d="M5 4h13l-3 4.5L18 13H5" />
        </svg>
      );
    case 'SETTINGS':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
        </svg>
      );
    default:
      return null;
  }
}
