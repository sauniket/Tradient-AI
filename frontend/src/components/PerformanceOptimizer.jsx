import React, { useEffect, useCallback } from 'react';

const PerformanceOptimizer = ({ children }) => {
  // Optimize scroll performance
  const handleScroll = useCallback(() => {
    // Throttle scroll events for better performance
    if (window.scrollTimeout) {
      clearTimeout(window.scrollTimeout);
    }
    
    window.scrollTimeout = setTimeout(() => {
      // Handle scroll optimizations here
    }, 16); // ~60fps
  }, []);

  // Optimize resize performance
  const handleResize = useCallback(() => {
    if (window.resizeTimeout) {
      clearTimeout(window.resizeTimeout);
    }
    
    window.resizeTimeout = setTimeout(() => {
      // Handle resize optimizations here
    }, 250);
  }, []);

  // Preload critical resources
  const preloadResources = useCallback(() => {
    // Preload critical CSS and JS
    const criticalResources = [
      '/api/v1/stocks/market-data',
      '/api/v1/portfolio'
    ];

    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = resource;
      document.head.appendChild(link);
    });
  }, []);

  // Optimize images
  const optimizeImages = useCallback(() => {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      if (!img.loading) {
        img.loading = 'lazy';
      }
    });
  }, []);

  useEffect(() => {
    // Add performance optimizations
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    // Preload resources after initial load
    setTimeout(preloadResources, 1000);

    // Optimize images
    optimizeImages();

    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      
      if (window.scrollTimeout) {
        clearTimeout(window.scrollTimeout);
      }
      if (window.resizeTimeout) {
        clearTimeout(window.resizeTimeout);
      }
    };
  }, [handleScroll, handleResize, preloadResources, optimizeImages]);

  return <>{children}</>;
};

export default PerformanceOptimizer; 