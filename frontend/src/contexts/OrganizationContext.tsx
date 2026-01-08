import { useState, useCallback, type ReactNode, createContext, useContext } from 'react';
import { logger } from '../lib/logger';

export interface OrganizationContextType {
  organizationSlug: string | null;
  setOrganizationSlug: (slug: string | null) => void;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const [organizationSlug, setOrganizationSlugState] = useState<string | null>(() => {
    return localStorage.getItem('organizationSlug');
  });

  const setOrganizationSlug = useCallback((slug: string | null) => {
    if (slug) {
      localStorage.setItem('organizationSlug', slug);
      logger.trackAction('organization_switched', { slug });
    } else {
      localStorage.removeItem('organizationSlug');
      logger.trackAction('organization_cleared');
    }
    setOrganizationSlugState(slug);
  }, []);

  return (
    <OrganizationContext.Provider value={{ organizationSlug, setOrganizationSlug }}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (context === undefined) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
}
