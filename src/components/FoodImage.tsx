import { useState } from 'react';

interface FoodImageProps {
  src: string;
  alt: string;
  fallbackEmoji?: string;
  fallbackBg?: string;
  className?: string;
}

/**
 * Smart food photo component with a styled Saigon street-food zine fallback
 * so a broken image icon can NEVER appear even offline.
 */
export function FoodImage({
  src,
  alt,
  fallbackEmoji = '🍜',
  fallbackBg = '#FFE0B5',
  className = '',
}: FoodImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center select-none border-2 border-[#141414] ${className}`}
        style={{ backgroundColor: fallbackBg }}
        role="img"
        aria-label={alt}
      >
        <span className="text-6xl drop-shadow-[2px_2px_0px_#141414]">{fallbackEmoji}</span>
        <span className="mt-2 px-3 py-1 text-xs font-bold uppercase tracking-wide bg-[#FFFDF8] text-[#141414] border-2 border-[#141414] rounded-full -rotate-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
