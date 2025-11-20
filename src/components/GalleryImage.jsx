'use client';

import { useState } from 'react';

export function GalleryImage({ image, altText }) {
  const [imageLoaded, setImageLoaded] = useState(true);

  const handleImageError = () => {
    setImageLoaded(false);
  };

  return imageLoaded ? (
    <div className="aspect-square overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow">
      <img
        src={image}
        alt={altText}
        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        onError={handleImageError}
      />
    </div>
  ) : null;
}
