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
  return 'http://localhost:8000';
}

export function extractImageFromHtml(html: string): string | null {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

export function getCityFromArea(area?: { name?: string; parent?: string } | null): string {
  if (!area || !area.name) return 'Visakhapatnam';
  const validCities = ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Kurnool'];
  if (validCities.includes(area.name)) return area.name;
  if (area.parent && validCities.includes(area.parent)) return area.parent;
  for (const city of validCities) {
    if (area.name.toLowerCase().includes(city.toLowerCase()) || 
        (area.parent && area.parent.toLowerCase().includes(city.toLowerCase()))) {
      return city;
    }
  }
  return 'Visakhapatnam';
}
