'use client';

import { createContext, useContext, useState, useEffect } from 'react';

export interface Area {
  id: string | number;
  name: string;
  slug?: string;
  type?: string;
  parent?: string;
  mandal?: string;
  wardNo?: number;
}

interface AreaContextType {
  selectedArea: Area | null;
  setArea: (area: Area) => void;
  isLoading: boolean;
}

const AreaContext = createContext<AreaContextType | undefined>(undefined);

export function AreaProvider({ children }: { children: React.ReactNode }) {
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('tl-selected-area');
      if (saved) {
        setSelectedArea(JSON.parse(saved));
      }
    } catch {
      // Corrupted localStorage entry — silently discard and start fresh.
      localStorage.removeItem('tl-selected-area');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setArea = (area: Area) => {
    setSelectedArea(area);
    localStorage.setItem('tl-selected-area', JSON.stringify(area));
  };

  return (
    <AreaContext.Provider value={{ selectedArea, setArea, isLoading }}>
      {children}
    </AreaContext.Provider>
  );
}

export function useArea() {
  const context = useContext(AreaContext);
  if (context === undefined) {
    throw new Error('useArea must be used within an AreaProvider');
  }
  return context;
}
