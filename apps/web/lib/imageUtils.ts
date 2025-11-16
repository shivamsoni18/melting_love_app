/**
 * Optimizes Cloudinary image URLs with transformation parameters
 * @param url - The original image URL
 * @param width - Optional width override (default: 600)
 * @param quality - Optional quality override (default: 60)
 * @returns Optimized URL with Cloudinary transformations or original URL if not Cloudinary
 */
export const optimizeImageUrl = (
  url: string | undefined | null,
  width: number = 600,
  quality: number = 60
): string => {
  if (!url || typeof url !== 'string') {
    return '';
  }

  // Check if it's a Cloudinary URL
  const isCloudinary = url.includes('cloudinary.com') || url.includes('res.cloudinary.com');
  
  if (!isCloudinary) {
    // Return original URL if not Cloudinary
    return url;
  }

  // Check if URL already has query parameters
  const hasQueryParams = url.includes('?');
  const separator = hasQueryParams ? '&' : '?';

  // Add Cloudinary transformation parameters
  return `${url}${separator}q=${quality}&f=auto&w=${width}`;
};

