// Text helpers shared by several pages (no DOM).

// PHP ucwords(): the first letter of each word in capitals.
export const capitalizeWords = (text) => String(text || '').replace(/\b\w/g, (letter) => letter.toUpperCase());

// The Blade's str_replace('_', ' ', text).
export const underscoresToSpaces = (text) => String(text || '').replace(/_/g, ' ');

// First letter in capitals, the rest unchanged.
export const capitalizeFirst = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '');
