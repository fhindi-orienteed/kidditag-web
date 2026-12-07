import React from 'react';

export type LogoVariant = 'primary' | 'icon' | 'kids' | 'shield';

const LOGO_SOURCES: Record<LogoVariant, string> = {
  primary: '/logo-primary.png',
  icon: '/logo-icon.png',
  kids: '/logo-kids.png',
  shield: '/logo-shield.png',
};

export interface LogoProps {
  variant?: LogoVariant;
  height?: number;
  width?: number | 'auto';
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function Logo({
  variant = 'primary',
  height = 50,
  width = 'auto',
  alt = 'KiddieTag',
  className,
  style,
}: LogoProps) {
  return (
    <img
      src={LOGO_SOURCES[variant]}
      alt={alt}
      className={className}
      style={{
        height,
        width,
        display: 'block',
        objectFit: 'contain',
        ...style,
      }}
    />
  );
}
