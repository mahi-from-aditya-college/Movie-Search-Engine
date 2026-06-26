import React, { useState } from 'react';
import { Search, Film, Calendar, Layers, SlidersHorizontal, KeyRound } from 'lucide-react';
import { FilterOptions } from '../types';

interface HeaderProps {
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  apiStatus: {
    tmdbConfigured: boolean;
    omdbConfigured: boolean;
    geminiConfigured: boolean;
    activeSource: 'tmdb' | 'omdb' | 'gemini';
  } | null;
  onSearch: () => void;
  isLoading: boolean;
  scrollMode: 'infinite' | 'pagination';
  setScrollMode: (mode: 'infinite' | 'pagination') => void;
}

export default function Header({
  filters,
  setFilters,
  apiStatus,
  onSearch,
  isLoading,
  scrollMode,
  setScrollMode
}: HeaderProps) {
  const [showFilters, setShowFilters] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Generate list of years from current back to 1900
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => String(currentYear - i));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Logo / Brand */}
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Film className="h-5 w-5 text-white" id="brand-icon" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tighter uppercase text-slate-900" id="brand-title">
                Cinebase
              </h1>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Search Engine</p>
            </div>
          </div>

          {/* Search Bar Form */}
          <form onSubmit={handleSubmit} className="flex flex-1 max-w-xl items-center gap-2">
            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                name="query"
                value={filters.query}
                onChange={handleInputChange}
                placeholder="Search movies, TV series, franchises..."
                className="w-full rounded-xl bg-slate-100 border-none py-3 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all focus:ring-1 focus:ring-slate-300"
                id="search-input"
              />
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              id="search-button"
            >
              Search
            </button>

            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                showFilters 
                  ? 'border-slate-400 bg-slate-100 text-slate-900' 
                  : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
              title="Toggle Filters"
              id="filters-toggle"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </form>

          {/* Core Controls: Scroll Mode Switch */}
          <div className="flex items-center space-x-1 rounded-xl bg-slate-100 p-1 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setScrollMode('infinite')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                scrollMode === 'infinite'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="mode-infinite"
            >
              Infinite Scroll
            </button>
            <button
              type="button"
              onClick={() => setScrollMode('pagination')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                scrollMode === 'pagination'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              id="mode-pagination"
            >
              Pagination
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        {showFilters && (
          <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-white p-4 sm:grid-cols-3 animate-in fade-in slide-in-from-top-2 duration-200 shadow-sm">
            {/* Movie Type Filter */}
            <div className="space-y-1.5">
              <label className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider gap-1.5">
                <Layers className="h-3 w-3 text-slate-500" />
                Category Type
              </label>
              <select
                name="type"
                value={filters.type}
                onChange={handleInputChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-300"
                id="type-select"
              >
                <option value="all">All Categories</option>
                <option value="movie">Movies Only</option>
                <option value="series">TV Shows / Series</option>
                <option value="episode">Episodes Only</option>
              </select>
            </div>

            {/* Release Year Filter */}
            <div className="space-y-1.5">
              <label className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider gap-1.5">
                <Calendar className="h-3 w-3 text-slate-500" />
                Release Year
              </label>
              <select
                name="year"
                value={filters.year}
                onChange={handleInputChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-300"
                id="year-select"
              >
                <option value="">Any Year</option>
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            {/* Provider API Source Selection */}
            <div className="space-y-1.5">
              <label className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider gap-1.5">
                <KeyRound className="h-3 w-3 text-slate-500" />
                API Provider
              </label>
              <select
                name="source"
                value={filters.source}
                onChange={handleInputChange}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-300"
                id="source-select"
              >
                <option value="auto">Auto-detect API Key</option>
                <option value="tmdb">TheMovieDB (TMDB)</option>
                <option value="omdb">OMDb API (IMDb)</option>
                <option value="gemini">Gemini Fallback Engine</option>
              </select>
            </div>
          </div>
        )}

        {/* Api Status Indicators Ribbon */}
        {apiStatus && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-xs" id="api-status-ribbon">
            <span className="text-slate-400 font-medium">Provider Status:</span>
            
            <div className="flex items-center space-x-1">
              <span className={`h-2 w-2 rounded-full ${apiStatus.tmdbConfigured ? 'bg-emerald-500' : 'bg-slate-300'}`} />
              <span className={apiStatus.tmdbConfigured ? 'text-slate-600 font-medium' : 'text-slate-400'}>TMDB API</span>
            </div>

            <div className="flex items-center space-x-1">
              <span className={`h-2 w-2 rounded-full ${apiStatus.omdbConfigured ? 'bg-emerald-500' : 'bg-slate-300'}`} />
              <span className={apiStatus.omdbConfigured ? 'text-slate-600 font-medium' : 'text-slate-400'}>OMDb API</span>
            </div>

            <div className="flex items-center space-x-1">
              <span className={`h-2 w-2 rounded-full ${apiStatus.geminiConfigured ? 'bg-emerald-500' : 'bg-rose-400 animate-pulse'}`} />
              <span className={apiStatus.geminiConfigured ? 'text-slate-600 font-medium' : 'text-rose-500 font-semibold'}>
                {apiStatus.geminiConfigured ? 'Gemini Engine' : 'No Gemini Key!'}
              </span>
            </div>

            <div className="ml-auto flex items-center space-x-1.5 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-100 text-[11px]">
              <span className="text-slate-400 font-medium">Active Search Engine:</span>
              <span className="text-slate-800 font-bold uppercase">{apiStatus.activeSource}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
