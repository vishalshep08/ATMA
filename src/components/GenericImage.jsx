'use client';

import { useState } from 'react';

export function GenericImage({ src, alt, className = '' }) {
  const [imageLoaded, setImageLoaded] = useState(true);

  const handleImageError = () => {
    setImageLoaded(false);
  };

  return imageLoaded ? (
    <div className={`overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow ${className}`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        onError={handleImageError}
      />
    </div>
  ) : null;
}
