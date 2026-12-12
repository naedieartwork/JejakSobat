import React, { useEffect, useState } from 'react';

interface GameAssetImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  fallbackClassName?: string;
  className?: string;
}

export const GameAssetImage: React.FC<GameAssetImageProps> = ({
  src,
  alt,
  fallbackLabel,
  fallbackClassName = 'bg-emerald-100 text-emerald-900 border-emerald-300',
  className = 'w-full h-full object-contain',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full rounded-2xl border-2 border-dashed flex items-center justify-center p-1 text-center font-display font-bold text-xs leading-tight select-none ${fallbackClassName}`}
      >
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      draggable={false}
    />
  );
};
