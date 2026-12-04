import React from 'react';

const BrandLogo = ({ siteName = 'DriveFlow', variant = 'dark', size = 'md' }) => {
  const color = variant === 'light' ? '#FFFFFF' : '#101010';
  const mutedLine = variant === 'light' ? 'rgba(255, 255, 255, 0.45)' : 'rgba(16, 16, 16, 0.35)';
  const iconWidth = size === 'lg' ? 32 : 26;
  const iconHeight = size === 'lg' ? 22 : 18;
  const fontSize = size === 'lg' ? '1.35rem' : '1.15rem';

  const normalized = (siteName || 'DriveFlow').trim();

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.65rem',
        color,
        lineHeight: 1,
        userSelect: 'none',
        transition: 'color var(--transition-fast)',
      }}
    >
      <svg
        width={iconWidth}
        height={iconHeight}
        viewBox="0 0 32 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M2 5H17.5C23.4 5 28 8.4 28 13C28 17.6 23.4 20 17.5 20H4.5L7 15.5H17.2C20.5 15.5 22.8 14.3 22.8 12.6C22.8 10.9 20.5 9.5 17.2 9.5H0.5L2 5Z"
          fill="currentColor"
        />
        <path d="M0 12.5H13.5L12 15.5H0V12.5Z" fill={mutedLine} />
      </svg>

      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 600,
          fontSize,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color,
        }}
      >
        {normalized}
      </span>
    </span>
  );
};

export default BrandLogo;
