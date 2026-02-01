'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase';
import { Message, Profile } from '@/types';
import { Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Chat({ params }: { params: { matchId: string } }) {
  const { user, profile, updateProfile } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherProfile, setOtherProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !profile) {
      router.push('/auth/login');
      return;
    }
    loadChatData();
  }, [user, profile, params.matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatData = async () => {
    if (!user) return;

    const supabase = createClient();

    // Get match details and other user's profile
    const { data: match } = await supabase
      .from('matches')
      .select(`
        *,
        profiles!matches_user1_id_fkey(*),
        profiles!matches_user2_id_fkey(*)
      `)
      .eq('id', params.matchId)
      .single();

    if (match) {
      const otherUser = match.user1_id === user.id ? match.profiles[1] : match.profiles[0];
      setOtherProfile(otherUser);
    }

    // Load messages
    const { data: messageData } = await supabase
      .from('messages')
      .select('*')
      .eq('match_id', params.matchId)
      .order('created_at', { ascending: true });

    if (messageData) {
      setMessages(messageData);
    }

    setLoading(false);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !profile || !otherProfile || sending) return;

    // Check if user has coins for first message
    const isFirstMessage = messages.length === 0;
    if (isFirstMessage && profile.coin_balance < 5) {
      alert('You need 5 coins to send your first message. Buy coins to continue.');
      router.push('/coins');
      return;
    }

    setSending(true);
    const supabase = createClient();

    try {
      // Send message
      const { data: messageData, error } = await supabase
        .from('messages')
        .insert({
          match_id: params.matchId,
          sender_id: user.id,
          receiver_id: otherProfile.user_id,
          content: newMessage.trim()
        })
        .select()
        .single();

      if (error) throw error;

      // Deduct coins for first message
      if (isFirstMessage) {
        const newBalance = profile.coin_balance - 5;
        await updateProfile({ coin_balance: newBalance });

        // Record transaction
        await supabase.from('coin_transactions').insert({
          user_id: user.id,
          amount: -5,
          reason: 'First message sent',
          transaction_type: 'spend'
        });
      }

      // Add message to local state
      setMessages(prev => [...prev, messageData]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/matches" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              {otherProfile && (
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">
                      {otherProfile.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h1 className="text-lg font-semibold text-gray-900">{otherProfile.name}</h1>
                    {otherProfile.is_online && (
                      <span className="text-sm text-green-600">Online</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                Start your conversation with {otherProfile?.name}!
              </div>
              <div className="text-sm text-gray-400">
                First message costs 5 coins
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    message.sender_id === user?.id
                      ? 'bg-primary text-white'
                      : 'bg-white text-gray-900 shadow-sm'
                  }`}
                >
                  <p>{message.content}</p>
                  <p className={`text-xs mt-1 ${
                    message.sender_id === user?.id ? 'text-pink-100' : 'text-gray-500'
                  }`}>
                    {new Date(message.created_at).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="bg-white border-t p-4">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={sendMessage} className="flex space-x-4">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={messages.length === 0 ? "Send your first message (5 coins)" : "Type a message..."}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || sending}
              className="bg-primary text-white p-3 rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}