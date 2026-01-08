import { useState, type ReactNode ,createContext,useContext} from 'react';


export interface OrganizationContextType {
  organizationSlug: string | null;
  setOrganizationSlug: (slug: string | null) => void;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const [organizationSlug, setOrganizationSlugState] = useState<string | null>(
    localStorage.getItem('organizationSlug')
  );

  const setOrganizationSlug = (slug: string | null) => {
    if (slug) {
      localStorage.setItem('organizationSlug', slug);
    } else {
      localStorage.removeItem('organizationSlug');
    }
    setOrganizationSlugState(slug);
    // Refresh Apollo Client to update headers
    window.location.reload();
  };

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
