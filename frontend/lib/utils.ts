import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Strip HTML tags from a string, returning plain text */
export function stripHtml(html: string): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
}

/** Get the base API URL for the backend */
export function getBackendUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (envUrl) return envUrl;
  
  // Production fallback
  if (typeof window !== 'undefined' && window.location.hostname === 'www.vizag.live') {
    return 'https://www.vizag.live';
  }
  
  if (typeof window !== 'undefined' && window.location.hostname === 'vizag-live.vercel.app') {
    return 'https://vizag-live.vercel.app';
  }

  // Local development fallback
  return 'http://localhost:8000';
}
