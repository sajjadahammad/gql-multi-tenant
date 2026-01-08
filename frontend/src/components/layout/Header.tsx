import { useOrganization } from '@/contexts/OrganizationContext';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Bell, Plus } from 'lucide-react';

export function Header() {
  const { organizationSlug } = useOrganization();
  const { user } = useAuth();

  return (
    <header className="bg-[#f0f0f5] px-3 sm:px-8 py-3 sm:py-4">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Title - add left padding on mobile for hamburger menu */}
        <div className="pl-10 md:pl-0">
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">Portfolio</h1>
        </div>

        {/* Center: Search - hidden on very small screens */}
        <div className="hidden sm:block flex-1 max-w-md mx-4 lg:mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              className="w-full pl-10 pr-4 py-2 sm:py-2.5 bg-white rounded-full border-0 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Search icon for mobile */}
          <button className="sm:hidden w-8 h-8 rounded-full bg-white flex items-center justify-center">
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
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-xs sm:text-sm font-medium">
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
    </header>
  );
}
