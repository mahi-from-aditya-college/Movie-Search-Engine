import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

const teluguFallbackMovies = [
  {
    id: "gemini_rrr",
    source: "gemini" as const,
    originalId: "rrr",
    title: "RRR (ఆర్.ఆర్.ఆర్)",
    year: "2022",
    poster: "https://image.tmdb.org/t/p/w500/v283M70p6Syv6v7Iu66mH67eorV.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/n6v8566S9Es76QQ0gUAtuUw799g.jpg",
    overview: "రౌద్రం రణం రుధిరం అనేది ఇద్దరు గొప్ప భారతీయ స్వాతంత్ర్య సమరయోధులైన అల్లూరి సీతారామరాజు మరియు కొమరం భీమ్ ల కల్పిత కలయిక కథ. దేశభక్తి, స్నేహం మరియు అద్భుతమైన యాక్షన్ సన్నివేశాల సమాహారం.",
    type: "movie" as const,
    rating: "8.8",
    releaseDate: "2022-03-25",
    genres: ["Action", "Drama", "History"],
    director: "S. S. Rajamouli",
    cast: ["N. T. Rama Rao Jr.", "Ram Charan", "Alia Bhatt", "Ajay Devgn"],
    runtime: "187 min"
  },
  {
    id: "gemini_baahubali2",
    source: "gemini" as const,
    originalId: "baahubali2",
    title: "Baahubali 2: The Conclusion (బాహుబలి 2)",
    year: "2017",
    poster: "https://image.tmdb.org/t/p/w500/39C6793LITP3M2N5gU96by9Z8v9g.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/v8ZpMh96By9Z8v9gUAtuUw799g.jpg",
    overview: "మహీష్మతి సామ్రాజ్య వారసుడైన శివుడు తన తండ్రి అమరేంద్ర బాహుబలి ఘోర మరణం వెనుక ఉన్న భయంకరమైన కుట్రను తెలుసుకుని, భల్లాళదేవుడిపై ఎలా ప్రతీకారం తీర్చుకున్నాడో తెలిపే అద్భుత దృశ్య కావ్యం.",
    type: "movie" as const,
    rating: "8.7",
    releaseDate: "2017-04-28",
    genres: ["Action", "Fantasy", "Drama"],
    director: "S. S. Rajamouli",
    cast: ["Prabhas", "Rana Daggubati", "Anushka Shetty", "Tamannaah Bhatia"],
    runtime: "167 min"
  },
  {
    id: "gemini_kalki",
    source: "gemini" as const,
    originalId: "kalki",
    title: "Kalki 2898 AD (కల్కి 2898 AD)",
    year: "2024",
    poster: "https://image.tmdb.org/t/p/w500/xlm6bIuG9b3P8p8bOf7f7eZ5YQG.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/l2uGf1fR8B88zSgX0HOfn6Z5YQG.jpg",
    overview: "మహాభారత కాలం నుండి మొదలై క్రీస్తుశకం 2898 వ సంవత్సరంలో కాశీ నగరంలో ముగిసే వైజ్ఞానిక, పౌరాణిక అద్భుతం. కలియుగంలో విష్ణువు యొక్క చివరి అవతారమైన కల్కి పుట్టుక చుట్టూ తిరిగే అద్భుతమైన కథాంశం.",
    type: "movie" as const,
    rating: "8.5",
    releaseDate: "2024-06-27",
    genres: ["Sci-Fi", "Action", "Mythology"],
    director: "Nag Ashwin",
    cast: ["Prabhas", "Amitabh Bachchan", "Kamal Haasan", "Deepika Padukone"],
    runtime: "181 min"
  },
  {
    id: "gemini_pushpa",
    source: "gemini" as const,
    originalId: "pushpa",
    title: "Pushpa: The Rise (పుష్ప)",
    year: "2021",
    poster: "https://image.tmdb.org/t/p/w500/um9R277W462aZ5605yK1bA8x1H6.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/b0PlNzRMIuX8v9gY3Yg76mS9v6.jpg",
    overview: "శేషాచలం అడవుల్లో జరిగే ఎర్రచందనం స్మగ్లింగ్ ముఠాలో ఒక సాదాసీదా లారీ క్లీనర్ అయిన పుష్ప రాజ్ తన తెగువతో స్మగ్లింగ్ సామ్రాజ్యాన్ని శాసించే స్థాయికి ఎలా ఎదిగాడో తెలిపే మాస్ ఎంటర్టైనర్.",
    type: "movie" as const,
    rating: "8.0",
    releaseDate: "2021-12-17",
    genres: ["Action", "Crime", "Drama"],
    director: "Sukumar",
    cast: ["Allu Arjun", "Fahadh Faasil", "Rashmika Mandanna"],
    runtime: "179 min"
  },
  {
    id: "gemini_jersey",
    source: "gemini" as const,
    originalId: "jersey",
    title: "Jersey (జర్సీ)",
    year: "2019",
    poster: "https://image.tmdb.org/t/p/w500/mXpS4N9Uv5Y89j6Qe7f7eZ5YQG.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/mXpS4N9Uv5Y89j6Qe7f7eZ5YQG.jpg",
    overview: "ముప్పై ఆరేళ్ల వయసులో, ఆటను విడిచిపెట్టిన పదేళ్ల తర్వాత, తన కొడుకు కోసం భారత జట్టు తరఫున ఆడాలనే తన కలను నెరవేర్చుకోవడానికి తిరిగి బ్యాట్ పట్టిన ఒక అద్భుతమైన క్రికెటర్ అర్జున్ హృదయ విదారక ప్రయాణం.",
    type: "movie" as const,
    rating: "8.6",
    releaseDate: "2019-04-19",
    genres: ["Drama", "Sport"],
    director: "Gowtam Tinnanuri",
    cast: ["Nani", "Shraddha Srinath", "Sathyaraj"],
    runtime: "160 min"
  },
  {
    id: "gemini_mahanati",
    source: "gemini" as const,
    originalId: "mahanati",
    title: "Mahanati (మహానటి)",
    year: "2018",
    poster: "https://image.tmdb.org/t/p/w500/bS0eO6A06WOnp2bK8v8Wp1X5w1Z.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/bS0eO6A06WOnp2bK8v8Wp1X5w1Z.jpg",
    overview: "దక్షిణ భారత చలనచిత్ర రంగాన్ని కొన్ని దశాబ్దాల పాటు తన అసమాన నటనతో ఏలిన మహానటి సావిత్రి జీవితాన్ని వెండితెరపై అద్భుతంగా ఆవిష్కరించిన బయోపిక్. ఆమె కీర్తి, ఎదుగుదల మరియు కన్నీటి గాథ ఇందులో ప్రదర్శితమౌతుంది.",
    type: "movie" as const,
    rating: "8.5",
    releaseDate: "2018-05-09",
    genres: ["Biography", "Drama"],
    director: "Nag Ashwin",
    cast: ["Keerthy Suresh", "Dulquer Salmaan", "Samantha Ruth Prabhu", "Vijay Deverakonda"],
    runtime: "177 min"
  },
  {
    id: "gemini_sitaramam",
    source: "gemini" as const,
    originalId: "sitaramam",
    title: "Sita Ramam (సీతా రామం)",
    year: "2022",
    poster: "https://image.tmdb.org/t/p/w500/it76QQ0gUAtuUw799g.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/it76QQ0gUAtuUw799g.jpg",
    overview: "కశ్మీర్ సరిహద్దులో పనిచేసే అనాథ సైనికుడైన రామ్ కు, అపరిచిత అమ్మాయి సీతా మహాలక్ష్మి నుండి వచ్చిన ఉత్తరాలతో మొదలైన అపూర్వమైన మరియు అత్యంత సున్నితమైన దేశభక్తి భరిత ప్రేమకావ్యం.",
    type: "movie" as const,
    rating: "8.6",
    releaseDate: "2022-08-05",
    genres: ["Romance", "Drama", "Mystery"],
    director: "Hanu Raghavapudi",
    cast: ["Dulquer Salmaan", "Mrunal Thakur", "Rashmika Mandanna"],
    runtime: "163 min"
  },
  {
    id: "gemini_eega",
    source: "gemini" as const,
    originalId: "eega",
    title: "Eega (ఈగ)",
    year: "2012",
    poster: "https://image.tmdb.org/t/p/w500/it7sP6N5gU96by9Z8v9g.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/it7sP6N5gU96by9Z8v9g.jpg",
    overview: "తన ప్రియురాలిని కాపాడుకోవడానికి మరియు తనను అన్యాయంగా చంపిన విలన్ పై ప్రతీకారం తీర్చుకోవడానికి ఒక సాదాసీదా ఈగగా పునర్జన్మ పొందిన నాని అనే యువకుడి నభూతో నభవిష్యతి ఫాంటసీ సంచలనం.",
    type: "movie" as const,
    rating: "7.7",
    releaseDate: "2012-07-06",
    genres: ["Fantasy", "Action", "Comedy"],
    director: "S. S. Rajamouli",
    cast: ["Sudeep", "Nani", "Samantha Ruth Prabhu"],
    runtime: "145 min"
  },
  {
    id: "gemini_ala",
    source: "gemini" as const,
    originalId: "ala",
    title: "Ala Vaikunthapurramuloo (అలా వైకుంఠపురములో...)",
    year: "2020",
    poster: "https://image.tmdb.org/t/p/w500/v9Q3H6n9Sy5v7Iu66mH67eorV.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/v9Q3H6n9Sy5v7Iu66mH67eorV.jpg",
    overview: "పుట్టినప్పుడే అసూయతో నిండిన ఒక గుమస్తా వల్ల ఇద్దరు పిల్లలు పరస్పరం మారిపోతారు. తన అసలు తండ్రి ఎవరో తెలుసుకున్న కథానాయకుడు బంటు, తన అసలైన వైకుంఠపురము లాంటి ఇంటిని ఆపద నుండి ఎలా కాపాడాడో తెలిపే అద్భుత సంగీత భరిత చిత్రం.",
    type: "movie" as const,
    rating: "7.3",
    releaseDate: "2020-01-12",
    genres: ["Comedy", "Action", "Drama"],
    director: "Trivikram Srinivas",
    cast: ["Allu Arjun", "Pooja Hegde", "Tabu", "Jayaram"],
    runtime: "163 min"
  },
  {
    id: "gemini_billa",
    source: "gemini" as const,
    originalId: "billa",
    title: "Billa (బిల్లా)",
    year: "2009",
    poster: "https://image.tmdb.org/t/p/w500/kd9V08b0Y67eorV.jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/kd9V08b0Y67eorV.jpg",
    overview: "అండర్ వరల్డ్ డాన్ బిల్లా మరణించిన తర్వాత, అతని స్థానంలో పోలీస్ ఆఫీసర్ ఒక అమాయకపు రంగా అనే వ్యక్తిని బిల్లాగా పంపి విదేశాల్లోని మాఫియా నెట్వర్క్ ని పట్టుకునే సస్పెన్స్ యాక్షన్ థ్రిల్లర్.",
    type: "movie" as const,
    rating: "7.1",
    releaseDate: "2009-04-03",
    genres: ["Action", "Thriller"],
    director: "Meher Ramesh",
    cast: ["Prabhas", "Anushka Shetty", "Namitha"],
    runtime: "150 min"
  }
];

// 1. API Status Route
app.get("/api/status", (req, res) => {
  res.json({
    tmdbConfigured: !!process.env.TMDB_API_KEY,
    omdbConfigured: !!process.env.OMDB_API_KEY,
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    activeSource: process.env.TMDB_API_KEY 
      ? "tmdb" 
      : (process.env.OMDB_API_KEY ? "omdb" : "gemini")
  });
});

// Helper for mapping TMDB results to unified Movie format
const mapTmdbMovie = (m: any) => ({
  id: `tmdb_${m.id}`,
  source: 'tmdb' as const,
  originalId: String(m.id),
  title: m.title || m.name || '',
  year: m.release_date ? m.release_date.substring(0, 4) : (m.first_air_date ? m.first_air_date.substring(0, 4) : ''),
  poster: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
  backdrop: m.backdrop_path ? `https://image.tmdb.org/t/p/w1280${m.backdrop_path}` : null,
  overview: m.overview || '',
  type: (m.media_type === 'tv' || m.first_air_date) ? ('series' as const) : ('movie' as const),
  rating: m.vote_average ? String(m.vote_average.toFixed(1)) : 'N/A',
  releaseDate: m.release_date || m.first_air_date || '',
});

// Helper for mapping OMDb results to unified Movie format
const mapOmdbMovie = (m: any) => ({
  id: `omdb_${m.imdbID}`,
  source: 'omdb' as const,
  originalId: m.imdbID,
  title: m.Title || '',
  year: m.Year || '',
  poster: m.Poster && m.Poster !== 'N/A' ? m.Poster : null,
  backdrop: null,
  overview: '',
  type: m.Type === 'series' ? ('series' as const) : (m.Type === 'episode' ? ('episode' as const) : ('movie' as const)),
  rating: m.imdbRating || 'N/A',
});

// Helper for Unsplash random cinema keywords placeholder
const getCinemaUnsplashUrl = (keyword: string, isBackdrop = false) => {
  const normalized = encodeURIComponent(keyword || "cinema");
  return isBackdrop
    ? `https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1280&q=80&fit=crop`
    : `https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80&fit=crop`;
};

// 2. Search API
app.get("/api/search", async (req, res) => {
  try {
    const query = (req.query.query as string || "popular").trim();
    const page = parseInt(req.query.page as string || "1", 10);
    const type = req.query.type as string || "all";
    const year = req.query.year as string || "";
    let requestedSource = req.query.source as string || "auto";

    const tmdbKey = process.env.TMDB_API_KEY;
    const omdbKey = process.env.OMDB_API_KEY;

    // Resolve active source
    let source: 'tmdb' | 'omdb' | 'gemini' = 'gemini';
    if (requestedSource === 'auto') {
      if (tmdbKey) source = 'tmdb';
      else if (omdbKey) source = 'omdb';
      else source = 'gemini';
    } else if (requestedSource === 'tmdb') {
      if (!tmdbKey) return res.status(400).json({ error: "TMDB_API_KEY is not configured in environment variables." });
      source = 'tmdb';
    } else if (requestedSource === 'omdb') {
      if (!omdbKey) return res.status(400).json({ error: "OMDB_API_KEY is not configured in environment variables." });
      source = 'omdb';
    } else if (requestedSource === 'gemini') {
      source = 'gemini';
    }

    const apiStatus = {
      tmdbConfigured: !!tmdbKey,
      omdbConfigured: !!omdbKey,
      activeSource: source
    };

    // --- TMDB SEARCH FLOW ---
    if (source === 'tmdb') {
      let url = "";
      if (query === "popular" || query === "") {
        url = `https://api.themoviedb.org/3/movie/popular?api_key=${tmdbKey}&page=${page}`;
      } else {
        url = `https://api.themoviedb.org/3/search/movie?api_key=${tmdbKey}&query=${encodeURIComponent(query)}&page=${page}`;
        if (year) {
          url += `&primary_release_year=${year}`;
        }
      }

      const tmdbRes = await fetch(url);
      if (!tmdbRes.ok) {
        throw new Error(`TMDB API returned HTTP status ${tmdbRes.status}`);
      }
      const data = await tmdbRes.json();
      const movies = (data.results || []).map(mapTmdbMovie);

      return res.json({
        movies,
        totalResults: data.total_results || 0,
        page: data.page || 1,
        totalPages: data.total_pages || 1,
        source: 'tmdb',
        apiStatus
      });
    }

    // --- OMDB SEARCH FLOW ---
    if (source === 'omdb') {
      // OMDb requires a search term. Default to "Marvel" if user asks for popular/empty
      const searchTerm = (query === "popular" || query === "") ? "Marvel" : query;
      let url = `https://www.omdbapi.com/?apikey=${omdbKey}&s=${encodeURIComponent(searchTerm)}&page=${page}`;
      if (year) {
        url += `&y=${year}`;
      }
      if (type && type !== "all") {
        url += `&type=${type}`;
      }

      const omdbRes = await fetch(url);
      if (!omdbRes.ok) {
        throw new Error(`OMDb API returned HTTP status ${omdbRes.status}`);
      }
      const data = await omdbRes.json();
      
      if (data.Response === "False") {
        return res.json({
          movies: [],
          totalResults: 0,
          page,
          totalPages: 0,
          source: 'omdb',
          apiStatus
        });
      }

      const movies = (data.Search || []).map(mapOmdbMovie);
      const totalResults = parseInt(data.totalResults || "0", 10);

      return res.json({
        movies,
        totalResults,
        page,
        totalPages: Math.ceil(totalResults / 10),
        source: 'omdb',
        apiStatus
      });
    }

    // --- GEMINI SEMANTIC FALLBACK FLOW ---
    if (source === 'gemini') {
      if (!ai) {
        // Safe Client Offline Fallback: Search & filter the premium teluguFallbackMovies database!
        let filtered = [...teluguFallbackMovies];
        
        // If query is "popular" or empty, we show all of them. Otherwise, filter matches.
        if (query && query !== "popular" && query !== "") {
          const q = query.toLowerCase();
          filtered = filtered.filter(m => 
            m.title.toLowerCase().includes(q) || 
            m.overview.toLowerCase().includes(q) ||
            m.director.toLowerCase().includes(q) ||
            m.cast.some(actor => actor.toLowerCase().includes(q)) ||
            m.genres.some(genre => genre.toLowerCase().includes(q))
          );
        }
        if (year) {
          filtered = filtered.filter(m => m.year === year);
        }
        if (type && type !== "all") {
          filtered = filtered.filter(m => m.type === type);
        }

        const pageSize = 10;
        const totalResults = filtered.length;
        const totalPages = Math.ceil(totalResults / pageSize);
        const startIndex = (page - 1) * pageSize;
        const pageMovies = filtered.slice(startIndex, startIndex + pageSize);

        return res.json({
          movies: pageMovies,
          totalResults,
          page,
          totalPages,
          source: 'gemini',
          apiStatus
        });
      }

      // If Gemini API is available, generate authentic Tollywood (Telugu) titles & descriptions!
      const systemInstruction = 
        "You are a movie meta-database server specializing in Telugu cinema (Tollywood). Generate a highly realistic list of actual popular Telugu movies. " +
        "Ensure movie titles are in Telugu language (either Telugu script or written clearly in Telugu, e.g., 'RRR (ఆర్.ఆర్.ఆర్)'). " +
        "Make movie overviews written in Telugu script (తెలుగు) so it is beautifully localized for a Telugu speaker. " +
        "If the search query is 'popular' or empty, generate a list of trending, popular, or highly critically-acclaimed Telugu movies. " +
        "Your output must be structurally consistent JSON with real or extremely authentic movie information. Return a maximum of 10 results per page.";

      const prompt = `Search Query: "${query}", Year Filter: "${year || 'Any'}", Type Filter: "${type || 'Any'}", Requested Page: ${page}. Generate 10 Telugu movies matching filters.`;

      const geminiRes = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              movies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    originalId: { type: Type.STRING, description: "A lowercase alphanumeric slug, e.g. gemini_interstellar" },
                    title: { type: Type.STRING },
                    year: { type: Type.STRING },
                    overview: { type: Type.STRING, description: "2-3 sentence engaging synopsis of the film in Telugu script" },
                    type: { type: Type.STRING, description: "movie, series, or episode" },
                    rating: { type: Type.STRING, description: "Rating score out of 10, e.g., '8.6'" },
                    releaseDate: { type: Type.STRING, description: "YYYY-MM-DD" },
                    genres: { type: Type.ARRAY, items: { type: Type.STRING } },
                    director: { type: Type.STRING },
                    cast: { type: Type.ARRAY, items: { type: Type.STRING } },
                    runtime: { type: Type.STRING, description: "e.g., '121 min'" },
                    posterKeyword: { type: Type.STRING, description: "Detailed visual search keyword for poster background" },
                    backdropKeyword: { type: Type.STRING, description: "Detailed visual search keyword for a wide panoramic banner" }
                  },
                  required: ["originalId", "title", "year", "overview", "type", "rating", "genres", "director", "cast", "runtime"]
                }
              },
              totalResults: { type: Type.INTEGER }
            },
            required: ["movies", "totalResults"]
          }
        }
      });

      const responseText = geminiRes.text;
      if (!responseText) {
        throw new Error("No response received from Gemini API");
      }

      const data = JSON.parse(responseText.trim());
      const mappedMovies = (data.movies || []).map((m: any) => ({
        id: `gemini_${m.originalId}`,
        source: 'gemini' as const,
        originalId: m.originalId,
        title: m.title,
        year: m.year,
        poster: getCinemaUnsplashUrl(m.posterKeyword || m.title),
        backdrop: getCinemaUnsplashUrl(m.backdropKeyword || m.title, true),
        overview: m.overview,
        type: m.type === 'series' ? ('series' as const) : ('movie' as const),
        rating: m.rating || '7.5',
        releaseDate: m.releaseDate,
        genres: m.genres || [],
        director: m.director,
        cast: m.cast || [],
        runtime: m.runtime,
      }));

      return res.json({
        movies: mappedMovies,
        totalResults: data.totalResults || 100,
        page,
        totalPages: Math.ceil((data.totalResults || 100) / 10),
        source: 'gemini',
        apiStatus
      });
    }

  } catch (error: any) {
    console.error("Search API Error:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred during search." });
  }
});

// 3. Movie Detail API
app.get("/api/movie/:id", async (req, res) => {
  try {
    const idParam = req.params.id;
    const separatorIndex = idParam.indexOf("_");
    if (separatorIndex === -1) {
      return res.status(400).json({ error: "Invalid movie ID format. Expected {provider}_{id}" });
    }

    const provider = idParam.substring(0, separatorIndex);
    const realId = idParam.substring(separatorIndex + 1);

    const tmdbKey = process.env.TMDB_API_KEY;
    const omdbKey = process.env.OMDB_API_KEY;

    if (provider === 'tmdb') {
      if (!tmdbKey) return res.status(400).json({ error: "TMDB API Key is not configured." });
      const tmdbUrl = `https://api.themoviedb.org/3/movie/${realId}?api_key=${tmdbKey}&append_to_response=credits,videos`;
      const tmdbRes = await fetch(tmdbUrl);
      if (!tmdbRes.ok) {
        return res.status(404).json({ error: "Movie not found on TMDB." });
      }
      const data = await tmdbRes.json();
      
      const cast = (data.credits?.cast || []).slice(0, 10).map((actor: any) => actor.name);
      const director = (data.credits?.crew || []).find((c: any) => c.job === "Director")?.name || "Unknown Director";
      const genres = (data.genres || []).map((g: any) => g.name);

      const movie: any = {
        ...mapTmdbMovie(data),
        genres,
        director,
        cast,
        runtime: data.runtime ? `${data.runtime} min` : "N/A",
        language: data.original_language?.toUpperCase() || "EN",
        votes: data.vote_count ? String(data.vote_count) : "N/A",
      };

      return res.json(movie);
    }

    if (provider === 'omdb') {
      if (!omdbKey) return res.status(400).json({ error: "OMDb API Key is not configured." });
      const omdbUrl = `https://www.omdbapi.com/?apikey=${omdbKey}&i=${realId}&plot=full`;
      const omdbRes = await fetch(omdbUrl);
      if (!omdbRes.ok) {
        return res.status(404).json({ error: "Movie not found on OMDb." });
      }
      const data = await omdbRes.json();
      if (data.Response === "False") {
        return res.status(404).json({ error: data.Error || "Movie not found on OMDb." });
      }

      const movie = {
        ...mapOmdbMovie(data),
        overview: data.Plot || "",
        releaseDate: data.Released || "",
        genres: data.Genre ? data.Genre.split(",").map((g: string) => g.trim()) : [],
        director: data.Director || "",
        cast: data.Actors ? data.Actors.split(",").map((a: string) => a.trim()) : [],
        runtime: data.Runtime || "",
        language: data.Language || "EN",
        votes: data.imdbVotes || "N/A",
        rating: data.imdbRating || "N/A"
      };

      return res.json(movie);
    }

    if (provider === 'gemini') {
      // 1. Check local static database first!
      const localMovie = teluguFallbackMovies.find(m => m.originalId === realId);
      if (localMovie) {
        return res.json({
          ...localMovie,
          language: "TE (తెలుగు)",
          votes: "10,000+"
        });
      }

      // 2. If not local, check if Gemini API is configured
      if (!ai) {
        return res.status(404).json({ error: "Gemini API is not configured, and this movie is not in our offline Telugu database." });
      }

      const systemInstruction = 
        "You are an expert film encyclopedist specializing in South Indian cinema (Tollywood). " +
        "Generate fully complete, highly realistic, and accurate film details in structured JSON format " +
        "based on the film title or ID provided. Ensure all text outputs (especially synopsis, cast characters, and genres) " +
        "are localized in Telugu script (తెలుగు) or written in Telugu with English equivalents.";

      const prompt = `Generate full details for Telugu film ID or title: "${realId}".`;

      const geminiRes = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              year: { type: Type.STRING },
              overview: { type: Type.STRING, description: "Detailed 3-4 sentence synopsis written in Telugu script (తెలుగు)" },
              rating: { type: Type.STRING },
              releaseDate: { type: Type.STRING },
              genres: { type: Type.ARRAY, items: { type: Type.STRING } },
              director: { type: Type.STRING },
              cast: { type: Type.ARRAY, items: { type: Type.STRING } },
              runtime: { type: Type.STRING },
              language: { type: Type.STRING },
              votes: { type: Type.STRING },
              posterKeyword: { type: Type.STRING },
              backdropKeyword: { type: Type.STRING }
            },
            required: ["title", "year", "overview", "rating", "genres", "director", "cast", "runtime", "language", "votes"]
          }
        }
      });

      const responseText = geminiRes.text;
      if (!responseText) throw new Error("No response received from Gemini");

      const data = JSON.parse(responseText.trim());
      const movie = {
        id: idParam,
        source: 'gemini' as const,
        originalId: realId,
        title: data.title,
        year: data.year,
        poster: getCinemaUnsplashUrl(data.posterKeyword || data.title),
        backdrop: getCinemaUnsplashUrl(data.backdropKeyword || data.title, true),
        overview: data.overview,
        type: 'movie' as const,
        rating: data.rating,
        releaseDate: data.releaseDate,
        genres: data.genres || [],
        director: data.director,
        cast: data.cast || [],
        runtime: data.runtime,
        language: data.language,
        votes: data.votes,
      };

      return res.json(movie);
    }

    res.status(400).json({ error: "Unsupported movie source prefix." });
  } catch (error: any) {
    console.error("Movie Detail API Error:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred while fetching details." });
  }
});

// --- Setup Vite Middleware or Static Assets ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
