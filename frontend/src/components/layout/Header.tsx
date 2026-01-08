import { useState, useEffect, useRef } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { useOrganization } from '@/contexts/OrganizationContext';
import { useAuth } from '@/contexts/AuthContext';
import { SEARCH } from '@/graphql/queries';
import { SearchResults } from './SearchResults';
import { Search, Bell, Plus, X } from 'lucide-react';
import type { SearchResult } from '@/types';

export function Header() {
  const { organizationSlug } = useOrganization();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [executeSearch, { data, loading }] = useLazyQuery<{ search: SearchResult }>(SEARCH, {
    fetchPolicy: 'network-only',
  });

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim() || !organizationSlug) {
      setShowResults(false);
      return;
    }

    const timer = setTimeout(() => {
      executeSearch({
        variables: {
          organizationSlug,
          query: searchQuery.trim(),
          limit: 5,
        },
      });
      setShowResults(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, organizationSlug, executeSearch]);

  // Close results when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus input when mobile search opens
  useEffect(() => {
    if (showMobileSearch && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showMobileSearch]);

  const handleClearSearch = () => {
    setSearchQuery('');
    setShowResults(false);
  };

  const searchResults = data?.search;

  return (
    <header className="bg-[#f0f0f5] px-3 sm:px-8 py-3 sm:py-4">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Title - add left padding on mobile for hamburger menu */}
        <div className="pl-10 md:pl-0">
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">Portfolio</h1>
        </div>

        {/* Center: Search - hidden on very small screens */}
        <div className="hidden sm:block flex-1 max-w-md mx-4 lg:mx-8 relative" ref={searchRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim() && setShowResults(true)}
              placeholder="Search projects and tasks..."
              className="w-full pl-10 pr-10 py-2 sm:py-2.5 bg-white rounded-full border-0 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              aria-label="Search projects and tasks"
              aria-expanded={showResults}
              aria-controls="search-results"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full"
                aria-label="Clear search"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>
          
          {showResults && (
            <SearchResults
              projects={searchResults?.projects || []}
              tasks={searchResults?.tasks || []}
              totalCount={searchResults?.totalCount || 0}
              loading={loading}
              query={searchQuery}
              onClose={() => setShowResults(false)}
            />
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Search icon for mobile */}
          <button 
            className="sm:hidden w-8 h-8 rounded-full bg-white flex items-center justify-center"
            onClick={() => setShowMobileSearch(true)}
            aria-label="Open search"
          >
            <Search className="w-4 h-4 text-gray-600" />
          </button>
          <button className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-900 text-white flex items-center justify-center hover:bg-gray-800 transition-colors">
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white flex items-center justify-center hover:bg-gray-50 transition-colors relative">
            <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            <span className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 w-1.5 sm:w-2 h-1.5 sm:h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="hidden xs:flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-gray-200">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-linear-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-xs sm:text-sm font-medium">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="hidden lg:block">
              <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
              {organizationSlug && (
                <p className="text-xs text-gray-500">{organizationSlug}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search Overlay */}
      {showMobileSearch && (
        <div className="fixed inset-0 bg-black/50 z-50 sm:hidden">
          <div className="bg-white p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setShowMobileSearch(false);
                  handleClearSearch();
                }}
                className="p-2 hover:bg-gray-100 rounded-full"
                aria-label="Close search"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex-1 relative" ref={searchRef}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.trim() && setShowResults(true)}
                  placeholder="Search projects and tasks..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  aria-label="Search projects and tasks"
                />
              </div>
            </div>
            
            {showResults && (
              <div className="mt-4 max-h-[70vh] overflow-y-auto">
                <SearchResults
                  projects={searchResults?.projects || []}
                  tasks={searchResults?.tasks || []}
                  totalCount={searchResults?.totalCount || 0}
                  loading={loading}
                  query={searchQuery}
                  onClose={() => {
                    setShowResults(false);
                    setShowMobileSearch(false);
                    handleClearSearch();
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
