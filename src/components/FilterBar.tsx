import { Search, Filter, Calendar as CalendarIcon, RefreshCw } from 'lucide-react';
import { PERSONAS } from '../lib/supabase';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedPersona: string;
  onPersonaChange: (persona: string) => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  selectedPersona,
  onPersonaChange,
  selectedDate,
  onDateChange,
  onRefresh,
  isRefreshing
}: FilterBarProps) {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search AI news..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh News</span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Filter className="w-4 h-4 text-gray-600" />
                <label className="text-sm font-medium text-gray-700">
                  Filter by Persona
                </label>
              </div>
              <select
                value={selectedPersona}
                onChange={(e) => onPersonaChange(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="">All Personas</option>
                {PERSONAS.map((persona) => (
                  <option key={persona} value={persona}>
                    {persona}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 lg:max-w-xs">
              <div className="flex items-center gap-2 mb-2">
                <CalendarIcon className="w-4 h-4 text-gray-600" />
                <label className="text-sm font-medium text-gray-700">
                  Filter by Date
                </label>
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
