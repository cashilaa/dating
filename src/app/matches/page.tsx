'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase';
import { Profile, Match } from '@/types';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface MatchWithProfile extends Match {
  profile: Profile;
}

export default function Matches() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<MatchWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !profile) {
      router.push('/auth/login');
      return;
    }
    loadMatches();
  }, [user, profile]);

  const loadMatches = async () => {
    if (!user) return;

    const supabase = createClient();
    
    const { data: matchData } = await supabase
      .from('matches')
      .select(`
        *,
        user1_profile:profiles!matches_user1_id_fkey(*),
        user2_profile:profiles!matches_user2_id_fkey(*)
      `)
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .eq('is_active', true)
      .order('matched_at', { ascending: false });

    if (matchData) {
      const matchesWithProfiles = matchData.map(match => ({
        ...match,
        profile: match.user1_id === user.id ? match.user2_profile : match.user1_profile
      }));
      setMatches(matchesWithProfiles);
    }

    setLoading(false);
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
            <h1 className="text-xl font-semibold text-gray-900">Matches</h1>
            <div className="w-16"></div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
              <div key={match.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                {/* Profile Image */}
                <div className="h-48 bg-gradient-to-br from-pink-400 to-purple-500 relative flex items-center justify-center">
                  {match.profile.profile_photos.length > 0 ? (
                    <img
                      src={match.profile.profile_photos[0]}
                      alt={match.profile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-white text-4xl font-bold">
                      {match.profile.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  
                  {/* Online indicator */}
                  {match.profile.is_online && (
                    <div className="absolute top-3 right-3 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>

                {/* Profile Info */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {match.profile.name}
                    </h3>
                    <span className="text-sm text-gray-500">
                      {match.profile.age}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {match.profile.bio}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      Matched {new Date(match.matched_at).toLocaleDateString()}
                    </span>
                    <Link
                      href={`/chat/${match.id}`}
                      className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors flex items-center space-x-1"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Chat</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="h-32 w-32 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
              <MessageCircle className="h-16 w-16 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              No Matches Yet
            </h2>
            <p className="text-gray-600 mb-6">
              Start swiping to find your perfect match!
            </p>
            <Link
              href="/discover"
              className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Start Swiping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}