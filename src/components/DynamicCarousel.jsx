'use client'

import { Carousel } from '@/components/LandingPageSections/Carousel'

export function DynamicCarousel({ images }) {
  if (!images || images.length === 0) {
    return <Carousel />
  }
  
  return (
    <div className="relative w-full bg-background">
      <div className="relative h-[180px] md:h-[250px] overflow-hidden rounded-lg">
        <div className="flex transition-transform duration-500 h-full">
          {images.map((image, index) => (
            <div key={index} className="min-w-full h-full flex">
              <div className="w-full md:hidden">
                <img
                  src={image}
                  alt={`Slide ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22250%22%3E%3Crect fill=%22%23ddd%22 width=%22400%22 height=%22250%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 fill=%22%23999%22%3EImage Not Found%3C/text%3E%3C/svg%3E'
                  }}
                />
              </div>
              <div className="hidden md:grid md:grid-cols-5 w-full h-full">
                {images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Image ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22250%22%3E%3Crect fill=%22%23ddd%22 width=%22400%22 height=%22250%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22 fill=%22%23999%22%3EImage Not Found%3C/text%3E%3C/svg%3E'
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
