-- Sample profiles for testing
-- Run this in Supabase SQL Editor after creating a few test users

-- Note: Replace the user_id values with actual user IDs from your auth.users table
-- You can get these by running: SELECT id, email FROM auth.users;

-- Sample Profile 1
INSERT INTO profiles (
  user_id, username, name, age, gender, interested_in, bio, location, 
  interests, coin_balance, is_online, profile_photos
) VALUES (
  '00000000-0000-0000-0000-000000000001', -- Replace with real user ID
  'sarah_jones',
  'Sarah Jones',
  25,
  'female',
  'men',
  'Love hiking, coffee, and good conversations. Looking for someone genuine!',
  'New York, NY',
  ARRAY['Travel', 'Coffee', 'Hiking', 'Photography'],
  50,
  true,
  ARRAY[]::text[]
) ON CONFLICT (user_id) DO NOTHING;

-- Sample Profile 2
INSERT INTO profiles (
  user_id, username, name, age, gender, interested_in, bio, location, 
  interests, coin_balance, is_online, profile_photos
) VALUES (
  '00000000-0000-0000-0000-000000000002', -- Replace with real user ID
  'mike_chen',
  'Mike Chen',
  28,
  'male',
  'women',
  'Software developer who loves cooking and trying new restaurants. Lets explore the city together!',
  'New York, NY',
  ARRAY['Cooking', 'Technology', 'Food', 'Movies'],
  75,
  false,
  ARRAY[]::text[]
) ON CONFLICT (user_id) DO NOTHING;

-- Sample Profile 3
INSERT INTO profiles (
  user_id, username, name, age, gender, interested_in, bio, location, 
  interests, coin_balance, is_online, profile_photos
) VALUES (
  '00000000-0000-0000-0000-000000000003', -- Replace with real user ID
  'emma_wilson',
  'Emma Wilson',
  23,
  'female',
  'everyone',
  'Artist and yoga instructor. Passionate about creativity and mindfulness.',
  'Los Angeles, CA',
  ARRAY['Art', 'Yoga', 'Music', 'Nature'],
  100,
  true,
  ARRAY[]::text[]
) ON CONFLICT (user_id) DO NOTHING;

-- Sample Profile 4
INSERT INTO profiles (
  user_id, username, name, age, gender, interested_in, bio, location, 
  interests, coin_balance, is_online, profile_photos
) VALUES (
  '00000000-0000-0000-0000-000000000004', -- Replace with real user ID
  'alex_rodriguez',
  'Alex Rodriguez',
  30,
  'male',
  'women',
  'Fitness enthusiast and travel blogger. Always planning the next adventure!',
  'Miami, FL',
  ARRAY['Fitness', 'Travel', 'Photography', 'Sports'],
  25,
  true,
  ARRAY[]::text[]
) ON CONFLICT (user_id) DO NOTHING;