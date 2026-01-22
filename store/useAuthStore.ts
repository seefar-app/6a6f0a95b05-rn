import { create } from 'zustand';
import { User, UserProfile, Subscription } from '@/types';

interface AuthState {
  user: User | null;
  currentProfile: UserProfile | null;
  profiles: UserProfile[];
  subscription: Subscription | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setPreferences: (preferences: string[]) => void;
  switchProfile: (profile: UserProfile) => void;
  createProfile: (name: string, isKids: boolean) => void;
}

const mockUser: User = {
  id: '1',
  email: 'john@streamverse.com',
  name: 'John Doe',
  avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  subscription_tier: 'premium',
  created_at: new Date(),
  preferences: ['Action', 'Sci-Fi', 'Drama'],
};

const mockProfiles: UserProfile[] = [
  {
    id: '1',
    user_id: '1',
    name: 'John',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    parental_controls_enabled: false,
    maturity_rating_limit: 'NC-17',
    is_kids: false,
  },
  {
    id: '2',
    user_id: '1',
    name: 'Kids',
    avatar: 'https://ui-avatars.com/api/?name=Kids&background=10b981&color=fff&size=200',
    parental_controls_enabled: true,
    maturity_rating_limit: 'G',
    is_kids: true,
  },
];

const mockSubscription: Subscription = {
  id: '1',
  user_id: '1',
  tier: 'premium',
  status: 'active',
  billing_date: new Date('2024-01-01'),
  next_billing_date: new Date('2024-02-01'),
  price: 14.99,
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  currentProfile: null,
  profiles: [],
  subscription: null,
  isAuthenticated: false,
  isLoading: false,
  
  login: async (email: string, password: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (email && password) {
      set({
        user: mockUser,
        profiles: mockProfiles,
        currentProfile: mockProfiles[0],
        subscription: mockSubscription,
        isAuthenticated: true,
        isLoading: false,
      });
      return true;
    }
    
    set({ isLoading: false });
    return false;
  },
  
  signup: async (name: string, email: string, password: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=dc2626&color=fff&size=200`,
      subscription_tier: 'free',
      created_at: new Date(),
      preferences: [],
    };
    
    const defaultProfile: UserProfile = {
      id: '1',
      user_id: newUser.id,
      name,
      avatar: newUser.avatar,
      parental_controls_enabled: false,
      maturity_rating_limit: 'NC-17',
      is_kids: false,
    };
    
    set({
      user: newUser,
      profiles: [defaultProfile],
      currentProfile: defaultProfile,
      subscription: { ...mockSubscription, tier: 'free', price: 0 },
      isAuthenticated: true,
      isLoading: false,
    });
    
    return true;
  },
  
  logout: () => {
    set({
      user: null,
      currentProfile: null,
      profiles: [],
      subscription: null,
      isAuthenticated: false,
    });
  },
  
  setPreferences: (preferences) => {
    const { user } = get();
    if (user) {
      set({ user: { ...user, preferences } });
    }
  },
  
  switchProfile: (profile) => {
    set({ currentProfile: profile });
  },
  
  createProfile: (name, isKids) => {
    const { profiles, user } = get();
    const newProfile: UserProfile = {
      id: Date.now().toString(),
      user_id: user?.id || '',
      name,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${isKids ? '10b981' : 'dc2626'}&color=fff&size=200`,
      parental_controls_enabled: isKids,
      maturity_rating_limit: isKids ? 'G' : 'NC-17',
      is_kids: isKids,
    };
    
    set({ profiles: [...profiles, newProfile] });
  },
}));