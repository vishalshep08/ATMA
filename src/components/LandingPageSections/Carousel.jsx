'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    id: 1,
    images: [
      'https://plus.unsplash.com/premium_photo-1682092607850-4ee61bcf73c5?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjR8fGFncmljdWx0dXJlJTIwYW1haGFyYXNodHJhJTIwZmFybWVyfGVufDB8fDB8fHww',
      'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1708354056626-c147e2470a8a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjN8fGFncmljdWx0dXJlJTIwYW1haGFyYXNodHJhJTIwZmFybWVyfGVufDB8fDB8fHww',
      'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400&h=400&fit=crop',
      'https://plus.unsplash.com/premium_photo-1682092016074-b136e1acb26e?w=600&auto=format&fit=crop&q=60'
    ]
  }
];

export const Carousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides[0].images.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides[0].images.length) % slides[0].images.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides[0].images.length);
  };

  return (
    <div className="relative w-full bg-background">
      <div className="relative h-[180px] md:h-[250px] overflow-hidden rounded-lg">
        <div
          className="flex transition-transform duration-500 h-full"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides[0].images.map((image, index) => (
            <div key={index} className="min-w-full h-full flex">
              {/* Mobile: Single image */}
              <div className="w-full md:hidden">
                <img
                  src={image}
                  alt={`Slide ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Desktop: Grid of 5 images */}
              <div className="hidden md:grid md:grid-cols-5 w-full h-full">
                {slides[0].images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Image ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows - Mobile Only */}
        <button
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-foreground md:hidden p-2 rounded"
          onClick={goToPrevious}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-foreground md:hidden p-2 rounded"
          onClick={goToNext}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
