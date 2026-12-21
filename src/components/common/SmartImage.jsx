import { useState } from 'react';
import { createFallbackImage } from '../../utils/formatters';

export default function SmartImage({
  src,
  alt,
  fallbackLabel,
  className = '',
  ...props
}) {
  const [failed, setFailed] = useState(false);
  const finalSrc = !src || failed ? createFallbackImage(fallbackLabel || alt || 'ATELIER') : src;

  return (
    <img
      src={finalSrc}
      alt={alt}
      onError={() => setFailed(true)}
      loading="lazy"
      className={className}
      {...props}
    />
  );
}
