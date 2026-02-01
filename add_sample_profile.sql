-- Add multiple sample profiles for testing
-- First get your user IDs: SELECT id, email FROM auth.users;

-- Profile 1 - Male looking for women
INSERT INTO profiles (
  user_id, username, name, age, gender, interested_in, bio, location, 
  interests, coin_balance, is_online, profile_photos
) VALUES (
  '1a722581-8ffb-4331-b5d3-787a8ac889f1', -- Your actual user ID
  'john_doe',
  'John Doe',
  28,
  'male',
  'women',
  'Love hiking and good coffee. Looking for someone to explore the city with!',
  'Nairobi, Kenya',
  ARRAY['Travel', 'Coffee', 'Hiking'],
  150,
  true,
  ARRAY[]::text[]
) ON CONFLICT (user_id) DO UPDATE SET
  name = EXCLUDED.name,
  bio = EXCLUDED.bio,
  interests = EXCLUDED.interests;

-- Create additional fake users for testing (you'll need to create these accounts first)
-- Or manually create 2-3 more accounts and replace these IDs

-- Profile 2 - Female looking for men  
INSERT INTO profiles (
  user_id, username, name, age, gender, interested_in, bio, location, 
  interests, coin_balance, is_online, profile_photos
) VALUES (
  '2b722581-8ffb-4331-b5d3-787a8ac889f2', -- Create this user account first
  'sarah_wilson',
  'Sarah Wilson',
  25,
  'female',
  'men',
  'Artist and yoga instructor. Love creativity and mindfulness.',
  'Nairobi, Kenya',
  ARRAY['Art', 'Yoga', 'Music'],
  100,
  true,
  ARRAY[]::text[]
) ON CONFLICT (user_id) DO NOTHING;

-- Profile 3 - Male looking for everyone
INSERT INTO profiles (
  user_id, username, name, age, gender, interested_in, bio, location, 
  interests, coin_balance, is_online, profile_photos
) VALUES (
  '3c722581-8ffb-4331-b5d3-787a8ac889f3', -- Create this user account first
  'mike_chen',
  'Mike Chen',
  30,
  'male',
  'everyone',
  'Software developer who loves cooking. Lets try new restaurants together!',
  'Nairobi, Kenya',
  ARRAY['Cooking', 'Technology', 'Food'],
  75,
  false,
  ARRAY[]::text[]
) ON CONFLICT (user_id) DO NOTHING;