'use client';

import { useState, useEffect } from 'react';
import { getApiUrl } from '../lib/config';

interface Slide {
  _id: string;
  image: string;
  title: string;
  description: string;
  buttonText?: string;
  buttonLink?: string;
  order: number;
  isActive: boolean;
}

// Default fallback slide in case API fails or no slides exist
const defaultSlide: Slide = {
  _id: 'default',
  image: '', // Using gradient background instead
  title: 'Welcome to Melting Love',
  description: 'Handcrafted candles made with love',
  buttonText: 'Shop Now',
  buttonLink: '/',
  order: 0,
  isActive: true,
};

export default function HeroCarousel() {
  const [slides, setSlides] = useState<Slide[]>([defaultSlide]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Fetch carousel slides from API
  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const response = await fetch(`${getApiUrl()}/carousel/active`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setSlides(data);
          }
        }
      } catch (error) {
        console.error('Error fetching carousel slides:', error);
        // Keep default slide on error
      } finally {
        setLoading(false);
      }
    };

    fetchSlides();
  }, []);

  // Auto-advance slides
  useEffect(() => {
    if (isHovered) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [isHovered]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="relative w-full h-64 sm:h-80 md:h-96 lg:h-[450px] rounded-xl overflow-hidden shadow-lg mb-6 bg-gradient-to-r from-gray-200 to-gray-300 animate-pulse flex items-center justify-center">
        <p className="text-gray-600 text-lg">Loading...</p>
      </div>
    );
  }

  return (
    <div 
      className="relative w-full h-64 sm:h-80 md:h-96 lg:h-[450px] rounded-xl overflow-hidden shadow-lg mb-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slides */}
      {slides.map((slide, index) => (
        <div
          key={slide._id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Background Image or Gradient */}
          <div 
            className="absolute inset-0"
            style={{
              background: slide.image 
                ? `url('${slide.image}') center/cover no-repeat` 
                : `linear-gradient(135deg, #b8a78f 0%, #a69680 25%, #8d7e6b 50%, #6f6253 75%, #4a3f33 100%)`,
            }}
          >
            {/* Overlay for better text readability */}
            <div className="absolute inset-0 bg-black/30"></div>
          </div>

          {/* Content */}
          <div className="relative h-full flex items-center">
            <div className="container mx-auto px-6 sm:px-8 md:px-12 lg:px-16">
              <div className="max-w-2xl">
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 drop-shadow-lg">
                  {slide.title}
                </h2>
                <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-6 drop-shadow-lg">
                  {slide.description}
                </p>
                {slide.buttonText && slide.buttonLink && (
                  <a
                    href={slide.buttonLink}
                    className="inline-block px-6 sm:px-8 py-3 sm:py-4 text-white font-semibold rounded-lg transition-all shadow-lg"
                    style={{ backgroundColor: '#b8a78f' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#a69680'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#b8a78f'}
                  >
                    {slide.buttonText}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Previous Button */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 sm:p-3 shadow-lg transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
        style={{ opacity: isHovered ? 1 : 0.7 }}
        aria-label="Previous slide"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Next Button */}
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 sm:p-3 shadow-lg transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
        style={{ opacity: isHovered ? 1 : 0.7 }}
        aria-label="Next slide"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dots Navigation */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all rounded-full ${
              index === currentSlide
                ? 'bg-white w-8 sm:w-10 h-2 sm:h-2.5'
                : 'bg-white/50 w-2 sm:w-2.5 h-2 sm:h-2.5'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Slide Counter */}
      <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
        {currentSlide + 1} / {slides.length}
      </div>
    </div>
  );
}

