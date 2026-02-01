'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase';
import { Profile } from '@/types';
import { Heart, X, MapPin, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Discover() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);

  useEffect(() => {
    if (!user || !profile) {
      router.push('/auth/login');
      return;
    }
    loadNextProfile();
  }, [user, profile]);

  const loadNextProfile = async () => {
    if (!user || !profile) return;

    setLoading(true);
    const supabase = createClient();

    // Get profiles that haven't been swiped on yet
    const { data: swipedProfiles } = await supabase
      .from('swipe_actions')
      .select('swiped_id')
      .eq('swiper_id', user.id);

    const swipedIds = swipedProfiles?.map(s => s.swiped_id) || [];

    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .neq('user_id', user.id)
      .not('user_id', 'in', swipedIds.length > 0 ? `(${swipedIds.join(',')})` : '(null)')
      .limit(1);

    if (profiles && profiles.length > 0) {
      setCurrentProfile(profiles[0]);
    } else {
      setCurrentProfile(null);
    }
    setLoading(false);
  };

  const handleSwipe = async (action: 'like' | 'pass') => {
    if (!currentProfile || !user || swiping) return;

    setSwiping(true);
    const supabase = createClient();

    try {
      // Record the swipe action
      await supabase.from('swipe_actions').insert({
        swiper_id: user.id,
        swiped_id: currentProfile.user_id,
        action
      });

      if (action === 'like') {
        // Record the like
        await supabase.from('likes').insert({
          liker_id: user.id,
          liked_id: currentProfile.user_id
        });

        // Check if it's a mutual like
        const { data: mutualLike } = await supabase
          .from('likes')
          .select('*')
          .eq('liker_id', currentProfile.user_id)
          .eq('liked_id', user.id)
          .single();

        if (mutualLike) {
          // Create a match
          await supabase.from('matches').insert({
            user1_id: user.id,
            user2_id: currentProfile.user_id,
            is_active: true
          });

          // Show match notification (you can implement a modal here)
          alert('It\'s a match! 🎉');
        }
      }

      // Load next profile
      await loadNextProfile();
    } catch (error) {
      console.error('Error handling swipe:', error);
    } finally {
      setSwiping(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">Discover</h1>
            <div className="w-16"></div>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-8">
        {currentProfile ? (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Profile Image */}
            <div className="h-96 bg-gradient-to-br from-pink-400 to-purple-500 relative flex items-center justify-center">
              {currentProfile.profile_photos.length > 0 ? (
                <img
                  src={currentProfile.profile_photos[0]}
                  alt={currentProfile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-white text-6xl font-bold">
                  {currentProfile.name.charAt(0).toUpperCase()}
                </div>
              )}
              
              {/* Age badge */}
              <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm font-medium">
                {currentProfile.age}
              </div>
            </div>

            {/* Profile Info */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {currentProfile.name}
                </h2>
                {currentProfile.is_online && (
                  <div className="flex items-center space-x-1 text-green-600">
                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Online</span>
                  </div>
                )}
              </div>

              <div className="flex items-center text-gray-600 mb-4">
                <MapPin className="h-4 w-4 mr-1" />
                <span className="text-sm">{currentProfile.location}</span>
              </div>

              <p className="text-gray-700 mb-4">{currentProfile.bio}</p>

              {/* Interests */}
              {currentProfile.interests.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentProfile.interests.slice(0, 6).map((interest) => (
                      <span
                        key={interest}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-center space-x-6">
                <button
                  onClick={() => handleSwipe('pass')}
                  disabled={swiping}
                  className="h-16 w-16 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors disabled:opacity-50"
                >
                  <X className="h-8 w-8 text-gray-600" />
                </button>
                <button
                  onClick={() => handleSwipe('like')}
                  disabled={swiping}
                  className="h-16 w-16 bg-primary hover:bg-primary/90 rounded-full flex items-center justify-center transition-colors disabled:opacity-50"
                >
                  <Heart className="h-8 w-8 text-white" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="h-32 w-32 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Heart className="h-16 w-16 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No More Profiles
            </h2>
            <p className="text-gray-600 mb-6">
              You've seen everyone in your area. Check back later for new profiles!
            </p>
            <Link
              href="/dashboard"
              className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}