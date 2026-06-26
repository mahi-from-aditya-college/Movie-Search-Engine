import React, { useState } from 'react';
import { Star, Film, Tv, Radio, Gamepad, Sparkles } from 'lucide-react';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movie: Movie) => void;
  key?: string | number;
}

export default function MovieCard({ movie, onSelect }: MovieCardProps) {
  const [imgError, setImgError] = useState(false);

  // Determine Icon according to content type
  const getTypeIcon = () => {
    switch (movie.type) {
      case 'series':
        return <Tv className="h-3 w-3" />;
      case 'episode':
        return <Radio className="h-3 w-3" />;
      case 'game':
        return <Gamepad className="h-3 w-3" />;
      default:
        return <Film className="h-3 w-3" />;
    }
  };

  // Source badges (elegant & clean micro-badges)
  const getSourceBadge = () => {
    switch (movie.source) {
      case 'tmdb':
        return (
          <span className="inline-flex items-center rounded bg-slate-900/60 backdrop-blur text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
            TMDB
          </span>
        );
      case 'omdb':
        return (
          <span className="inline-flex items-center rounded bg-slate-900/60 backdrop-blur text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
            OMDb
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded bg-slate-900/60 backdrop-blur text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
            <Sparkles className="h-2 w-2 text-amber-300" /> AI
          </span>
        );
    }
  };

  return (
    <div
      onClick={() => onSelect(movie)}
      className="flex flex-col group cursor-pointer"
      id={`movie-card-${movie.id}`}
    >
      {/* Poster Container */}
      <div className="aspect-[2/3] w-full bg-slate-100 rounded-2xl mb-3 overflow-hidden flex items-center justify-center relative transition-transform duration-300 group-hover:scale-[1.02] shadow-sm group-hover:shadow-md border border-slate-100">
        {!imgError && movie.poster ? (
          <img
            src={movie.poster}
            alt={movie.title}
            onError={() => setImgError(true)}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
            loading="lazy"
          />
        ) : (
          /* Clean Minimalist Fallback Poster Card */
          <div className="flex h-full w-full flex-col justify-between bg-slate-50 p-4 text-center">
            <div className="flex items-center justify-between w-full">
              <span className="text-[9px] uppercase font-bold text-slate-400 bg-slate-200/60 px-1.5 py-0.5 rounded">
                {movie.source}
              </span>
              <span className="text-slate-400">
                {getTypeIcon()}
              </span>
            </div>

            <div className="flex flex-col items-center py-6">
              <Film className="h-6 w-6 text-slate-300 mb-2 animate-pulse" />
              <p className="line-clamp-3 text-xs font-semibold text-slate-700 px-1 leading-snug">
                {movie.title}
              </p>
            </div>

            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              No Poster
            </span>
          </div>
        )}

        {/* Float Source and Rating overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-90 transition-opacity" />
        
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5 items-center pointer-events-none">
          {getSourceBadge()}
          {movie.type && movie.type !== 'unknown' && (
            <span className="inline-flex items-center gap-1 text-[9px] uppercase font-bold text-white px-2 py-0.5 bg-slate-900/40 backdrop-blur rounded">
              {getTypeIcon()}
              <span>{movie.type}</span>
            </span>
          )}
        </div>

        {movie.rating && movie.rating !== 'N/A' && (
          <div className="absolute top-3 right-3 flex items-center gap-1 rounded bg-slate-900/60 backdrop-blur px-2 py-0.5 text-[10px] font-bold text-amber-300">
            <Star className="h-3 w-3 fill-amber-300 stroke-amber-300" />
            <span>{movie.rating}</span>
          </div>
        )}
      </div>

      {/* Info details */}
      <div className="flex flex-col">
        <h3 className="text-sm font-semibold text-slate-800 group-hover:text-slate-950 truncate transition-colors leading-tight">
          {movie.title}
        </h3>
        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-medium">
          <span>{movie.year || 'N/A'}</span>
          {movie.rating && movie.rating !== 'N/A' && (
            <>
              <span>•</span>
              <span className="font-semibold text-slate-500">{movie.rating}/10</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
