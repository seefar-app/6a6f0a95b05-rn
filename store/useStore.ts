import { create } from 'zustand';
import { Content, ViewingHistory, WatchlistItem, Genre, Episode } from '@/types';

interface StoreState {
  // Content
  trendingContent: Content[];
  newReleases: Content[];
  recommendations: Content[];
  continueWatching: (Content & { progress: number })[];
  genres: Genre[];
  
  // Search
  searchResults: Content[];
  searchQuery: string;
  selectedGenre: string | null;
  
  // Watchlist
  watchlist: WatchlistItem[];
  
  // Viewing History
  viewingHistory: ViewingHistory[];
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedGenre: (genre: string | null) => void;
  searchContent: (query: string) => void;
  addToWatchlist: (content: Content) => void;
  removeFromWatchlist: (contentId: string) => void;
  isInWatchlist: (contentId: string) => boolean;
  updateProgress: (contentId: string, progress: number) => void;
  getContentById: (id: string) => Content | undefined;
}

const mockGenres: Genre[] = [
  { id: '1', name: 'Action', icon: 'flame', color: '#ef4444' },
  { id: '2', name: 'Comedy', icon: 'happy', color: '#fbbf24' },
  { id: '3', name: 'Drama', icon: 'heart', color: '#ec4899' },
  { id: '4', name: 'Sci-Fi', icon: 'planet', color: '#8b5cf6' },
  { id: '5', name: 'Horror', icon: 'skull', color: '#1f2937' },
  { id: '6', name: 'Romance', icon: 'rose', color: '#f472b6' },
  { id: '7', name: 'Thriller', icon: 'eye', color: '#14b8a6' },
  { id: '8', name: 'Documentary', icon: 'film', color: '#059669' },
];

const mockContent: Content[] = [
  {
    id: '1',
    title: 'Forest Dreams',
    type: 'movie',
    synopsis: 'A breathtaking journey through enchanted forests where dreams become reality. Follow Maya as she discovers a hidden world beneath ancient trees.',
    poster_url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200',
    rating: 4.8,
    genres: ['Fantasy', 'Adventure'],
    year: 2024,
    duration: 142,
    language: 'English',
    maturity_rating: 'PG',
    cast: [
      { id: '1', name: 'Emma Stone', role: 'Maya', avatar: 'https://randomuser.me/api/portraits/women/1.jpg' },
      { id: '2', name: 'Oscar Isaac', role: 'The Guardian', avatar: 'https://randomuser.me/api/portraits/men/2.jpg' },
    ],
  },
  {
    id: '2',
    title: 'Midnight Symphony',
    type: 'movie',
    synopsis: 'A renowned pianist discovers mysterious melodies that unlock doors to parallel dimensions.',
    poster_url: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200',
    rating: 4.5,
    genres: ['Drama', 'Mystery'],
    year: 2024,
    duration: 128,
    language: 'English',
    maturity_rating: 'PG-13',
    cast: [
      { id: '3', name: 'Ryan Gosling', role: 'Victor', avatar: 'https://randomuser.me/api/portraits/men/3.jpg' },
      { id: '4', name: 'Ana de Armas', role: 'Luna', avatar: 'https://randomuser.me/api/portraits/women/4.jpg' },
    ],
  },
  {
    id: '3',
    title: 'Neon Nights',
    type: 'series',
    synopsis: 'In a cyberpunk future, a group of hackers uncover a conspiracy that threatens humanity.',
    poster_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200',
    rating: 4.7,
    genres: ['Sci-Fi', 'Thriller'],
    year: 2024,
    duration: 55,
    language: 'English',
    maturity_rating: 'R',
    seasons: 2,
    cast: [
      { id: '5', name: 'Zendaya', role: 'Nova', avatar: 'https://randomuser.me/api/portraits/women/5.jpg' },
      { id: '6', name: 'Timothée Chalamet', role: 'Cipher', avatar: 'https://randomuser.me/api/portraits/men/6.jpg' },
    ],
    episodes: [
      { id: 'e1', content_id: '3', season: 1, episode_number: 1, title: 'Genesis', synopsis: 'Nova joins the underground hacker collective.', duration: 52, release_date: '2024-01-15', thumbnail_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400' },
      { id: 'e2', content_id: '3', season: 1, episode_number: 2, title: 'Firewall', synopsis: 'The team faces their first major challenge.', duration: 48, release_date: '2024-01-22', thumbnail_url: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400' },
    ],
  },
  {
    id: '4',
    title: 'Echoes of Tomorrow',
    type: 'movie',
    synopsis: 'A time-traveling scientist must prevent a catastrophic future while confronting her past.',
    poster_url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200',
    rating: 4.6,
    genres: ['Sci-Fi', 'Drama'],
    year: 2023,
    duration: 156,
    language: 'English',
    maturity_rating: 'PG-13',
    cast: [
      { id: '7', name: 'Margot Robbie', role: 'Dr. Sarah Chen', avatar: 'https://randomuser.me/api/portraits/women/7.jpg' },
      { id: '8', name: 'Idris Elba', role: 'Commander Hayes', avatar: 'https://randomuser.me/api/portraits/men/8.jpg' },
    ],
  },
  {
    id: '5',
    title: 'The Last Harmony',
    type: 'series',
    synopsis: 'Musicians from different eras find themselves connected through an ancient instrument.',
    poster_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200',
    rating: 4.4,
    genres: ['Drama', 'Fantasy'],
    year: 2024,
    duration: 48,
    language: 'English',
    maturity_rating: 'PG',
    seasons: 1,
    cast: [
      { id: '9', name: 'Florence Pugh', role: 'Elena', avatar: 'https://randomuser.me/api/portraits/women/9.jpg' },
      { id: '10', name: 'Daniel Kaluuya', role: 'Marcus', avatar: 'https://randomuser.me/api/portraits/men/10.jpg' },
    ],
  },
  {
    id: '6',
    title: 'Urban Legends',
    type: 'movie',
    synopsis: 'A documentary filmmaker investigates urban myths that turn out to be terrifyingly real.',
    poster_url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200',
    rating: 4.2,
    genres: ['Horror', 'Thriller'],
    year: 2024,
    duration: 118,
    language: 'English',
    maturity_rating: 'R',
    cast: [
      { id: '11', name: 'Lupita Nyong\'o', role: 'Diana', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
      { id: '12', name: 'John Boyega', role: 'Marcus', avatar: 'https://randomuser.me/api/portraits/men/12.jpg' },
    ],
  },
  {
    id: '7',
    title: 'Wanderlust Chronicles',
    type: 'series',
    synopsis: 'Follow adventurers as they explore the most remote and beautiful places on Earth.',
    poster_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
    rating: 4.9,
    genres: ['Documentary', 'Adventure'],
    year: 2024,
    duration: 45,
    language: 'English',
    maturity_rating: 'G',
    seasons: 3,
    cast: [],
  },
  {
    id: '8',
    title: 'Heartstrings',
    type: 'movie',
    synopsis: 'Two strangers connected by a lost guitar discover love through music.',
    poster_url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200',
    rating: 4.3,
    genres: ['Romance', 'Drama'],
    year: 2024,
    duration: 112,
    language: 'English',
    maturity_rating: 'PG-13',
    cast: [
      { id: '13', name: 'Saoirse Ronan', role: 'Melody', avatar: 'https://randomuser.me/api/portraits/women/13.jpg' },
      { id: '14', name: 'Dev Patel', role: 'Arjun', avatar: 'https://randomuser.me/api/portraits/men/14.jpg' },
    ],
  },
  {
    id: '9',
    title: 'Code Red',
    type: 'movie',
    synopsis: 'An elite team of hackers must stop a global cyber attack before time runs out.',
    poster_url: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=1200',
    rating: 4.5,
    genres: ['Action', 'Thriller'],
    year: 2024,
    duration: 135,
    language: 'English',
    maturity_rating: 'PG-13',
    cast: [
      { id: '15', name: 'Chris Hemsworth', role: 'Jack', avatar: 'https://randomuser.me/api/portraits/men/15.jpg' },
      { id: '16', name: 'Scarlett Johansson', role: 'Phoenix', avatar: 'https://randomuser.me/api/portraits/women/16.jpg' },
    ],
  },
  {
    id: '10',
    title: 'The Sound of Silence',
    type: 'movie',
    synopsis: 'A deaf musician creates revolutionary music that changes the world.',
    poster_url: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400',
    backdrop_url: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=1200',
    rating: 4.8,
    genres: ['Drama', 'Documentary'],
    year: 2024,
    duration: 124,
    language: 'English',
    maturity_rating: 'PG',
    cast: [
      { id: '17', name: 'Riz Ahmed', role: 'David', avatar: 'https://randomuser.me/api/portraits/men/17.jpg' },
    ],
  },
];

const mockContinueWatching: (Content & { progress: number })[] = [
  { ...mockContent[2], progress: 65 },
  { ...mockContent[4], progress: 30 },
  { ...mockContent[6], progress: 80 },
];

export const useStore = create<StoreState>((set, get) => ({
  trendingContent: mockContent.slice(0, 5),
  newReleases: mockContent.slice(3, 8),
  recommendations: mockContent.slice(5, 10),
  continueWatching: mockContinueWatching,
  genres: mockGenres,
  
  searchResults: [],
  searchQuery: '',
  selectedGenre: null,
  
  watchlist: [],
  viewingHistory: [],
  
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  setSelectedGenre: (genre) => set({ selectedGenre: genre }),
  
  searchContent: (query) => {
    const { selectedGenre } = get();
    let results = mockContent;
    
    if (query) {
      results = results.filter(c => 
        c.title.toLowerCase().includes(query.toLowerCase()) ||
        c.genres.some(g => g.toLowerCase().includes(query.toLowerCase()))
      );
    }
    
    if (selectedGenre) {
      results = results.filter(c => c.genres.includes(selectedGenre));
    }
    
    set({ searchResults: results, searchQuery: query });
  },
  
  addToWatchlist: (content) => {
    const { watchlist } = get();
    if (!watchlist.find(w => w.content_id === content.id)) {
      set({
        watchlist: [
          ...watchlist,
          {
            id: Date.now().toString(),
            user_id: '1',
            content_id: content.id,
            added_at: new Date(),
            content,
          },
        ],
      });
    }
  },
  
  removeFromWatchlist: (contentId) => {
    set({
      watchlist: get().watchlist.filter(w => w.content_id !== contentId),
    });
  },
  
  isInWatchlist: (contentId) => {
    return get().watchlist.some(w => w.content_id === contentId);
  },
  
  updateProgress: (contentId, progress) => {
    set({
      continueWatching: get().continueWatching.map(c =>
        c.id === contentId ? { ...c, progress } : c
      ),
    });
  },
  
  getContentById: (id) => {
    return mockContent.find(c => c.id === id);
  },
}));