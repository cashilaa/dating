'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase';
import { Profile } from '@/types';
import { MapPin, ArrowLeft, Heart, Coins } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Nearby() {
  const { user, profile, updateProfile } = useAuth();
  const router = useRouter();
  const [nearbyUsers, setNearbyUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    if (!user || !profile) {
      router.push('/auth/login');
      return;
    }
    loadNearbyUsers();
  }, [user, profile]);

  const loadNearbyUsers = async () => {
    if (!user || !profile) return;

    const supabase = createClient();

    // Get users in the same location (simplified - in real app you'd use coordinates)
    const { data: users } = await supabase
      .from('profiles')
      .select('*')
      .neq('user_id', user.id)
      .eq('location', profile.location)
      .limit(10);

    if (users) {
      setNearbyUsers(users);
    }

    setLoading(false);
  };

  const purchaseAccess = async () => {
    if (!user || !profile || profile.coin_balance < 10) {
      alert('You need 10 coins to view nearby users. Buy more coins.');
      router.push('/coins');
      return;
    }

    setPurchasing(true);

    try {
      const supabase = createClient();

      // Deduct coins
      const newBalance = profile.coin_balance - 10;
      await updateProfile({ coin_balance: newBalance });

      // Record transaction
      await supabase.from('coin_transactions').insert({
        user_id: user.id,
        amount: -10,
        reason: 'View nearby users',
        transaction_type: 'spend'
      });

      setHasAccess(true);
    } catch (error) {
      console.error('Error purchasing access:', error);
      alert('Purchase failed. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const likeUser = async (likedUserId: string) => {
    if (!user) return;

    const supabase = createClient();

    try {
      // Record the like
      await supabase.from('likes').insert({
        liker_id: user.id,
        liked_id: likedUserId
      });

      // Check for mutual like
      const { data: mutualLike } = await supabase
        .from('likes')
        .select('*')
        .eq('liker_id', likedUserId)
        .eq('liked_id', user.id)
        .single();

      if (mutualLike) {
        // Create match
        await supabase.from('matches').insert({
          user1_id: user.id,
          user2_id: likedUserId,
          is_active: true
        });

        alert('It\'s a match! 🎉');
      }

      // Remove user from nearby list
      setNearbyUsers(prev => prev.filter(u => u.user_id !== likedUserId));
    } catch (error) {
      console.error('Error liking user:', error);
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
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">Nearby Users</h1>
            </div>
            <div className="flex items-center space-x-2 bg-yellow-100 px-3 py-1 rounded-full">
              <Coins className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                {profile?.coin_balance || 0}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {!hasAccess ? (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md mx-auto">
            <MapPin className="h-16 w-16 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Discover Nearby Users
            </h2>
            <p className="text-gray-600 mb-6">
              See who's around you in {profile?.location}. Find matches close to your location!
            </p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center space-x-2 text-primary font-semibold">
                <Coins className="h-5 w-5" />
                <span>10 coins required</span>
              </div>
            </div>
            <button
              onClick={purchaseAccess}
              disabled={purchasing || (profile?.coin_balance || 0) < 10}
              className="w-full bg-primary text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {purchasing ? 'Processing...' : 'Unlock Nearby Users (10 coins)'}
            </button>
            {(profile?.coin_balance || 0) < 10 && (
              <Link
                href="/coins"
                className="block mt-4 text-primary font-medium hover:underline"
              >
                Buy more coins
              </Link>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Users near {profile?.location}
              </h2>
              <p className="text-gray-600">
                {nearbyUsers.length} users found in your area
              </p>
            </div>

            {nearbyUsers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nearbyUsers.map((nearbyUser) => (
                  <div key={nearbyUser.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="h-48 bg-gradient-to-br from-pink-400 to-purple-500 relative flex items-center justify-center">
                      {nearbyUser.profile_photos.length > 0 ? (
                        <img
                          src={nearbyUser.profile_photos[0]}
                          alt={nearbyUser.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-white text-4xl font-bold">
                          {nearbyUser.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {nearbyUser.is_online && (
                        <div className="absolute top-3 right-3 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {nearbyUser.name}
                        </h3>
                        <span className="text-sm text-gray-500">
                          {nearbyUser.age}
                        </span>
                      </div>

                      <div className="flex items-center text-gray-600 mb-3">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span className="text-sm">{nearbyUser.location}</span>
                      </div>

                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {nearbyUser.bio}
                      </p>

                      {nearbyUser.interests.length > 0 && (
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1">
                            {nearbyUser.interests.slice(0, 3).map((interest) => (
                              <span
                                key={interest}
                                className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                              >
                                {interest}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => likeUser(nearbyUser.user_id)}
                        className="w-full bg-primary text-white py-2 px-4 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center space-x-2"
                      >
                        <Heart className="h-4 w-4" />
                        <span>Like</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No users nearby
                </h3>
                <p className="text-gray-600">
                  There are no other users in {profile?.location} right now. Check back later!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}