export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  interested_in: 'men' | 'women' | 'everyone';
  bio: string;
  location: string;
  latitude?: number;
  longitude?: number;
  profile_photos: string[];
  interests: string[];
  height?: number;
  lifestyle?: {
    smoking?: string;
    drinking?: string;
  };
  coin_balance: number;
  is_online: boolean;
  last_active: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface CoinTransaction {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  transaction_type: 'purchase' | 'spend' | 'bonus';
  created_at: string;
}

export interface Match {
  id: string;
  user1_id: string;
  user2_id: string;
  matched_at: string;
  is_active: boolean;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type: 'text' | 'image' | 'emoji';
  is_read: boolean;
  created_at: string;
}

export interface Like {
  id: string;
  liker_id: string;
  liked_id: string;
  created_at: string;
}

export interface CoinPackage {
  id: string;
  name: string;
  coins: number;
  price: number;
  currency: string;
  is_popular: boolean;
}

export interface SwipeAction {
  id: string;
  swiper_id: string;
  swiped_id: string;
  action: 'like' | 'pass';
  created_at: string;
}
