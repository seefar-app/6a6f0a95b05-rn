export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  subscription_tier: 'free' | 'basic' | 'premium' | 'vip';
  created_at: Date;
  preferences: string[];
}

export interface UserProfile {
  id: string;
  user_id: string;
  name: string;
  avatar: string;
  parental_controls_enabled: boolean;
  maturity_rating_limit: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
  is_kids: boolean;
}

export interface Content {
  id: string;
  title: string;
  type: 'movie' | 'series';
  synopsis: string;
  poster_url: string;
  backdrop_url: string;
  rating: number;
  genres: string[];
  year: number;
  duration: number;
  language: string;
  maturity_rating: 'G' | 'PG' | 'PG-13' | 'R' | 'NC-17';
  cast: CastMember[];
  seasons?: number;
  episodes?: Episode[];
  trailer_url?: string;
}

export interface CastMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export interface Episode {
  id: string;
  content_id: string;
  season: number;
  episode_number: number;
  title: string;
  synopsis: string;
  duration: number;
  release_date: string;
  thumbnail_url: string;
}

export interface ViewingHistory {
  id: string;
  user_id: string;
  content_id: string;
  episode_id?: string;
  timestamp_watched: number;
  total_duration: number;
  completed_at?: Date;
  last_watched: Date;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  content_id: string;
  added_at: Date;
  content: Content;
}

export interface Subscription {
  id: string;
  user_id: string;
  tier: 'free' | 'basic' | 'premium' | 'vip';
  status: 'active' | 'expired' | 'cancelled';
  billing_date: Date;
  next_billing_date: Date;
  price: number;
}

export interface Review {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar: string;
  content_id: string;
  rating: number;
  comment: string;
  created_at: Date;
  likes: number;
}

export interface Genre {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type ContentStatus = 'not_started' | 'in_progress' | 'completed' | 'watchlist_added' | 'downloaded';