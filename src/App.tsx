import React, { useState, useEffect, useRef } from 'react';
import { 
  Film, Star, Clock, Globe, Users, Clapperboard, 
  X, ChevronLeft, ChevronRight, Sparkles, AlertCircle, Loader2 
} from 'lucide-react';
import { Movie, FilterOptions, SearchResponse } from './types';
import Header from './components/Header';
import MovieCard from './components/MovieCard';

export default function App() {
  // Filters state
  const [filters, setFilters] = useState<FilterOptions>({
    query: 'popular',
    type: 'all',
    year: '',
    source: 'auto',
  });

  const [activePreset, setActivePreset] = useState<string>('Tollywood Hits');

  // Scroll / Pagination state
  const [scrollMode, setScrollMode] = useState<'infinite' | 'pagination'>('infinite');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalResults, setTotalResults] = useState<number>(0);

  // Data lists & loading
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Backend/API environment status
  const [apiStatus, setApiStatus] = useState<any>(null);

  // Selected Movie detail state
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedMovieDetail, setSelectedMovieDetail] = useState<Movie | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Ref for infinite scroll target
  const loaderRef = useRef<HTMLDivElement>(null);

  // Fetch API status on mount
  useEffect(() => {
    fetch('/api/status')
      .then(res => res.json())
      .then(data => setApiStatus(data))
      .catch(err => console.error('Error fetching API status:', err));
  }, []);

  // Fetch movies helper (triggered on query submit, page change, or filters update)
  const fetchMovies = async (targetPage: number, append = false) => {
    if (targetPage === 1) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }
    setError(null);

    try {
      const params = new URLSearchParams({
        query: filters.query,
        page: String(targetPage),
        type: filters.type,
        year: filters.year,
        source: filters.source,
      });

      const res = await fetch(`/api/search?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error! Status: ${res.status}`);
      }

      const data: SearchResponse = await res.json();
      
      if (append) {
        setMovies(prev => {
          // Filter duplicates just in case
          const existingIds = new Set(prev.map(m => m.id));
          const uniqueNew = (data.movies || []).filter(m => !existingIds.has(m.id));
          return [...prev, ...uniqueNew];
        });
      } else {
        setMovies(data.movies || []);
      }

      setTotalPages(data.totalPages || 1);
      setTotalResults(data.totalResults || 0);
      setPage(data.page || 1);

      // Refresh API status indicator with runtime metadata
      if (data.apiStatus) {
        setApiStatus(prev => ({
          ...prev,
          ...data.apiStatus
        }));
      }
    } catch (err: any) {
      console.error('Error in search:', err);
      setError(err.message || 'Failed to fetch search results.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  // Perform a clean search from page 1
  const handleSearch = () => {
    setPage(1);
    fetchMovies(1, false);
  };

  // Handle Preset Tag clicks (All, Recently Added / Sci-Fi, Top Rated, Oscar Winners)
  const handlePresetSelect = (presetLabel: string, queryVal: string) => {
    setActivePreset(presetLabel);
    setFilters(prev => ({ ...prev, query: queryVal }));
    setPage(1);
    // Directly fetch using the new query
    const params = new URLSearchParams({
      query: queryVal,
      page: '1',
      type: filters.type,
      year: filters.year,
      source: filters.source,
    });
    
    setIsLoading(true);
    setError(null);
    fetch(`/api/search?${params.toString()}`)
      .then(res => res.json())
      .then((data: SearchResponse) => {
        setMovies(data.movies || []);
        setTotalPages(data.totalPages || 1);
        setTotalResults(data.totalResults || 0);
        setPage(1);
      })
      .catch(err => setError(err.message || 'Failed to fetch preset search.'))
      .finally(() => setIsLoading(false));
  };

  // Trigger search on mount and whenever general filters change (excluding page/mode shifts)
  useEffect(() => {
    handleSearch();
  }, [filters.type, filters.year, filters.source]);

  // Handle Scroll mode changes: reset pagination or clear extra results
  useEffect(() => {
    if (scrollMode === 'infinite') {
      // Keep existing movies list but make sure page index aligns
    } else {
      // In pagination mode, slice or reload current page
      setPage(1);
      fetchMovies(1, false);
    }
  }, [scrollMode]);

  // IntersectionObserver for Infinite Scroll
  useEffect(() => {
    if (scrollMode !== 'infinite' || page >= totalPages || isLoading || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchMovies(nextPage, true);
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    const currentLoader = loaderRef.current;
    if (currentLoader) {
      observer.observe(currentLoader);
    }

    return () => {
      if (currentLoader) {
        observer.unobserve(currentLoader);
      }
    };
  }, [scrollMode, page, totalPages, isLoading, isLoadingMore]);

  // Fetch deep details when a movie is selected
  useEffect(() => {
    if (!selectedMovie) {
      setSelectedMovieDetail(null);
      return;
    }

    setIsLoadingDetail(true);
    setDetailError(null);

    fetch(`/api/movie/${selectedMovie.id}`)
      .then(res => {
        if (!res.ok) throw new Error(`Status ${res.status}: Failed to fetch movie metadata.`);
        return res.json();
      })
      .then(data => {
        setSelectedMovieDetail(data);
      })
      .catch(err => {
        console.error('Detail fetch error:', err);
        setDetailError(err.message || 'Failed to load movie details.');
        // Fallback to basic cached data if API fails
        setSelectedMovieDetail(selectedMovie);
      })
      .finally(() => {
        setIsLoadingDetail(false);
      });
  }, [selectedMovie]);

  // Navigation handlers for pagination mode
  const handlePrevPage = () => {
    if (page > 1) {
      const prevPage = page - 1;
      setPage(prevPage);
      fetchMovies(prevPage, false);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMovies(nextPage, false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFD] text-slate-900 font-sans antialiased">
      {/* Top Navigation / Header */}
      <Header 
        filters={filters}
        setFilters={setFilters}
        apiStatus={apiStatus}
        onSearch={handleSearch}
        isLoading={isLoading}
        scrollMode={scrollMode}
        setScrollMode={setScrollMode}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Preset Category Tags Bar */}
        <div className="flex flex-wrap items-center gap-2.5 mb-8" id="preset-tags-bar">
          <button
            onClick={() => handlePresetSelect('Tollywood Hits', 'popular')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-all ${
              activePreset === 'Tollywood Hits' 
                ? 'bg-slate-900 text-white' 
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            Tollywood Hits (అన్నీ)
          </button>
          <button
            onClick={() => handlePresetSelect('Rajamouli Epics', 'Rajamouli')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-all ${
              activePreset === 'Rajamouli Epics' 
                ? 'bg-slate-900 text-white' 
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            Rajamouli Epics (రాజమౌళి)
          </button>
          <button
            onClick={() => handlePresetSelect('Action Blockbusters', 'Action')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-all ${
              activePreset === 'Action Blockbusters' 
                ? 'bg-slate-900 text-white' 
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            Action Hits (యాక్షన్)
          </button>
          <button
            onClick={() => handlePresetSelect('Romantic Classics', 'Romance')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-all ${
              activePreset === 'Romantic Classics' 
                ? 'bg-slate-900 text-white' 
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            Romance (ప్రేమకథలు)
          </button>
          <button
            onClick={() => handlePresetSelect('Sci-Fi / Fantasy', 'Fantasy')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full cursor-pointer transition-all ${
              activePreset === 'Sci-Fi / Fantasy' 
                ? 'bg-slate-900 text-white' 
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            Sci-Fi & Fantasy (వైజ్ఞానిక)
          </button>
        </div>

        {/* Search status subtitle */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold uppercase tracking-wider text-slate-400">
              Query: "{filters.query}"
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Found {totalResults} matches matching filters
            </p>
          </div>
          {scrollMode === 'pagination' && (
            <span className="text-xs text-slate-400 font-medium">
              Page {page} of {totalPages}
            </span>
          )}
        </div>

        {/* Error Ribbon */}
        {error && (
          <div className="mb-8 p-4 rounded-xl border border-red-100 bg-red-50/60 flex items-start gap-3" id="error-alert">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-red-800">Search Engine Notice</h4>
              <p className="text-xs text-red-700 mt-1 leading-relaxed">{error}</p>
              <div className="mt-3 flex gap-2">
                <button 
                  onClick={handleSearch}
                  className="px-3 py-1 bg-white border border-red-200 hover:bg-red-50 text-[11px] font-bold text-red-700 rounded-lg transition-colors cursor-pointer"
                >
                  Retry Search
                </button>
                <button 
                  onClick={() => handlePresetSelect('All results', 'popular')}
                  className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-[11px] font-bold text-white rounded-lg transition-colors cursor-pointer"
                >
                  Use Fallback Popular list
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Master Loading Spinner */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20" id="main-loader">
            <Loader2 className="h-10 w-10 text-slate-400 animate-spin" />
            <p className="text-xs font-semibold text-slate-400 mt-4 uppercase tracking-widest">
              Connecting database engine...
            </p>
          </div>
        )}

        {/* Main Movie Catalog Grid */}
        {!isLoading && (
          <>
            {movies.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-8">
                <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                  <Film className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-slate-800">No movies found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  We couldn't find any titles matching "{filters.query}". Try revising your keyword search, or switch the API Provider source.
                </p>
                <button
                  onClick={() => {
                    setFilters(prev => ({ ...prev, query: 'popular', source: 'auto' }));
                    handlePresetSelect('All results', 'popular');
                  }}
                  className="mt-4 px-4 py-1.5 bg-slate-950 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Clear all search filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5" id="movies-grid">
                {movies.map((movie) => (
                  <MovieCard 
                    key={movie.id} 
                    movie={movie} 
                    onSelect={setSelectedMovie} 
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Infinite Scroll trigger / indicator */}
        {scrollMode === 'infinite' && movies.length > 0 && (
          <div 
            ref={loaderRef} 
            className="mt-12 py-8 flex flex-col items-center justify-center border-t border-slate-100"
            id="infinite-loader-section"
          >
            {isLoadingMore ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
                <span className="text-xs font-medium text-slate-500">Loading catalog expansion...</span>
              </div>
            ) : page < totalPages ? (
              <button
                onClick={() => {
                  const nextPage = page + 1;
                  setPage(nextPage);
                  fetchMovies(nextPage, true);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl cursor-pointer transition-colors"
                id="load-more-btn"
              >
                Load More Movies
              </button>
            ) : (
              <span className="text-xs text-slate-400 font-medium italic">
                You've reached the end of the catalog
              </span>
            )}
          </div>
        )}
      </main>

      {/* Pagination Footer (Only when in classic pagination mode) */}
      {scrollMode === 'pagination' && movies.length > 0 && (
        <footer className="w-full border-t border-slate-100 bg-white py-6 mt-12" id="pagination-footer">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400 font-medium">
              Showing {(page - 1) * 10 + 1}-{Math.min(page * 10, totalResults)} of {totalResults} entries
            </div>

            <div className="flex items-center space-x-1.5" id="pagination-controls">
              <button
                onClick={handlePrevPage}
                disabled={page === 1}
                className="h-8 px-2.5 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent text-slate-600 transition-colors cursor-pointer"
                title="Previous Page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {/* Responsive pages array */}
              {Array.from({ length: Math.min(5, totalPages) }, (_, idx) => {
                // Generate relative window
                let pNum = idx + 1;
                if (page > 3 && totalPages > 5) {
                  pNum = page - 3 + idx;
                  if (pNum + (4 - idx) > totalPages) {
                    pNum = totalPages - 4 + idx;
                  }
                }
                return (
                  <button
                    key={pNum}
                    onClick={() => {
                      setPage(pNum);
                      fetchMovies(pNum, false);
                    }}
                    className={`h-8 w-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      page === pNum
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {pNum}
                  </button>
                );
              })}

              {totalPages > 5 && page < totalPages - 2 && (
                <>
                  <span className="px-1.5 text-slate-300 text-xs font-medium">...</span>
                  <button
                    onClick={() => {
                      setPage(totalPages);
                      fetchMovies(totalPages, false);
                    }}
                    className={`h-8 w-8 flex items-center justify-center rounded-lg text-xs font-bold border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer`}
                  >
                    {totalPages}
                  </button>
                </>
              )}

              <button
                onClick={handleNextPage}
                disabled={page === totalPages}
                className="h-8 px-2.5 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent text-slate-600 transition-colors cursor-pointer"
                title="Next Page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="text-xs text-slate-400 font-medium">
              Source: <span className="uppercase text-slate-600 font-bold">{apiStatus?.activeSource || 'Gemini'}</span>
            </div>
          </div>
        </footer>
      )}

      {/* Elegant Minimalist Side Drawer/Modal for Movie Details */}
      {selectedMovie && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/40 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedMovie(null)}
          id="detail-modal-overlay"
        >
          <div 
            className="w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-300 border-l border-slate-100"
            onClick={(e) => e.stopPropagation()}
            id="detail-modal-container"
          >
            {/* Header backdrop area */}
            <div className="relative aspect-video w-full bg-slate-950">
              {selectedMovieDetail?.backdrop ? (
                <img 
                  src={selectedMovieDetail.backdrop} 
                  alt={selectedMovieDetail.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-slate-100 flex items-center justify-center">
                  <Film className="h-12 w-12 text-slate-300" />
                </div>
              )}
              
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/20" />
              
              {/* Top Close Button */}
              <button
                onClick={() => setSelectedMovie(null)}
                className="absolute top-4 right-4 h-10 w-10 flex items-center justify-center rounded-full bg-white/95 text-slate-800 shadow-md hover:bg-white cursor-pointer hover:scale-105 transition-all"
                id="close-modal-btn"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Floating micro-source badge inside modal */}
              <div className="absolute bottom-4 left-6">
                <span className="bg-slate-900 text-white text-[10px] uppercase font-extrabold tracking-wider px-3 py-1 rounded-full shadow">
                  Source: {selectedMovie.source}
                </span>
              </div>
            </div>

            {/* Modal Body Info Container */}
            <div className="flex-1 p-6 sm:p-8">
              {isLoadingDetail ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-8 w-8 text-slate-400 animate-spin" />
                  <p className="text-xs font-semibold text-slate-400 mt-4 uppercase tracking-widest">
                    Fetching rich film credits...
                  </p>
                </div>
              ) : (
                <div className="space-y-6" id="modal-content-details">
                  {/* Title and score section */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                        {selectedMovieDetail?.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-slate-400 font-semibold uppercase tracking-wider">
                        <span>{selectedMovieDetail?.year}</span>
                        <span>•</span>
                        <span>{selectedMovieDetail?.runtime || 'N/A'}</span>
                        <span>•</span>
                        <span className="text-slate-600">{selectedMovieDetail?.language || 'EN'}</span>
                      </div>
                    </div>

                    {selectedMovieDetail?.rating && selectedMovieDetail?.rating !== 'N/A' && (
                      <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 self-start">
                        <Star className="h-5 w-5 fill-amber-400 stroke-amber-400" />
                        <div>
                          <p className="text-sm font-bold text-slate-800 leading-none">{selectedMovieDetail.rating}/10</p>
                          <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">
                            {selectedMovieDetail.votes && selectedMovieDetail.votes !== 'N/A' 
                              ? `${selectedMovieDetail.votes} votes` 
                              : 'IMDb score'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Overview description */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Synopsis</h4>
                    <p className="text-sm text-slate-600 leading-relaxed font-normal">
                      {selectedMovieDetail?.overview || 'No synopsis overview is currently available for this title.'}
                    </p>
                  </div>

                  {/* Genres display */}
                  {selectedMovieDetail?.genres && selectedMovieDetail.genres.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Genres</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedMovieDetail.genres.map((g, idx) => (
                          <span 
                            key={idx} 
                            className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/40"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Additional Metadata Table */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                    {/* Director */}
                    {selectedMovieDetail?.director && (
                      <div className="flex gap-3">
                        <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                          <Clapperboard className="h-5 w-5 text-slate-600" />
                        </div>
                        <div>
                          <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Director</h5>
                          <p className="text-sm font-semibold text-slate-800 mt-0.5">{selectedMovieDetail.director}</p>
                        </div>
                      </div>
                    )}

                    {/* Release Date */}
                    {selectedMovieDetail?.releaseDate && (
                      <div className="flex gap-3">
                        <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                          <Clock className="h-5 w-5 text-slate-600" />
                        </div>
                        <div>
                          <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Release Date</h5>
                          <p className="text-sm font-semibold text-slate-800 mt-0.5">{selectedMovieDetail.releaseDate}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Cast Credits */}
                  {selectedMovieDetail?.cast && selectedMovieDetail.cast.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2 text-slate-400">
                        <Users className="h-4 w-4 text-slate-400" />
                        <h4 className="text-xs font-bold uppercase tracking-widest">Main Cast Credits</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm text-slate-600 font-medium">
                        {selectedMovieDetail.cast.map((actor, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-300 bg-slate-50 h-5 w-5 flex items-center justify-center rounded-md border border-slate-200">
                              {idx + 1}
                            </span>
                            <span className="text-slate-700">{actor}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Gemini Smart Recommendation badge (if provider is gemini) */}
                  {selectedMovie.source === 'gemini' && (
                    <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/20 flex gap-3 mt-4">
                      <Sparkles className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-xs font-bold uppercase tracking-wide text-rose-800">Gemini Generative Metadata</h5>
                        <p className="text-xs text-rose-700/80 mt-1 leading-relaxed">
                          This movie profile was synthetically populated by Gemini AI since there are no active TMDB or OMDb API keys configured in the system environment.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Close footer button */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedMovie(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
