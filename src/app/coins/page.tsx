'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase';
import { CoinTransaction } from '@/types';
import { Coins, ArrowLeft, Star, Zap, Crown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const coinPackages = [
  {
    id: '1',
    name: 'Starter Pack',
    coins: 50,
    price: 4.99,
    currency: 'USD',
    is_popular: false,
    icon: Coins
  },
  {
    id: '2',
    name: 'Popular Pack',
    coins: 150,
    price: 9.99,
    currency: 'USD',
    is_popular: true,
    icon: Star
  },
  {
    id: '3',
    name: 'Power Pack',
    coins: 300,
    price: 19.99,
    currency: 'USD',
    is_popular: false,
    icon: Zap
  },
  {
    id: '4',
    name: 'Ultimate Pack',
    coins: 500,
    price: 29.99,
    currency: 'USD',
    is_popular: false,
    icon: Crown
  }
];

const coinPrices = {
  'Send first message': 5,
  'View nearest users': 10,
  'Unlock profile photos': 15,
  'Boost profile': 25,
  'See who liked you': 20
};

export default function Coins() {
  const { user, profile, updateProfile } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !profile) {
      router.push('/auth/login');
      return;
    }
    loadTransactions();
  }, [user, profile]);

  const loadTransactions = async () => {
    if (!user) return;

    const supabase = createClient();
    const { data } = await supabase
      .from('coin_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) setTransactions(data);
    setLoading(false);
  };

  const handlePurchase = async (packageId: string) => {
    if (!user || !profile) return;

    const selectedPackage = coinPackages.find(p => p.id === packageId);
    if (!selectedPackage) return;

    setPurchasing(packageId);

    try {
      const supabase = createClient();

      // In a real app, you'd integrate with a payment processor here
      // For demo purposes, we'll simulate a successful purchase
      
      // Add coins to user balance
      const newBalance = profile.coin_balance + selectedPackage.coins;
      await updateProfile({ coin_balance: newBalance });

      // Record transaction
      await supabase.from('coin_transactions').insert({
        user_id: user.id,
        amount: selectedPackage.coins,
        reason: `Purchased ${selectedPackage.name}`,
        transaction_type: 'purchase'
      });

      // Reload transactions
      await loadTransactions();

      alert(`Successfully purchased ${selectedPackage.coins} coins!`);
    } catch (error) {
      console.error('Error purchasing coins:', error);
      alert('Purchase failed. Please try again.');
    } finally {
      setPurchasing(null);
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
            <h1 className="text-xl font-semibold text-gray-900">Coins</h1>
            <div className="flex items-center space-x-2 bg-yellow-100 px-3 py-1 rounded-full">
              <Coins className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                {profile?.coin_balance || 0}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Current Balance */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-6 text-white mb-8">
          <div className="text-center">
            <Coins className="h-16 w-16 mx-auto mb-4 opacity-90" />
            <h2 className="text-3xl font-bold mb-2">{profile?.coin_balance || 0} Coins</h2>
            <p className="opacity-90">Your current balance</p>
          </div>
        </div>

        {/* Coin Packages */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Buy Coins</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {coinPackages.map((pkg) => {
              const IconComponent = pkg.icon;
              return (
                <div
                  key={pkg.id}
                  className={`bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow relative ${
                    pkg.is_popular ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  {pkg.is_popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-primary text-white px-3 py-1 rounded-full text-sm font-medium">
                        Most Popular
                      </span>
                    </div>
                  )}
                  
                  <div className="text-center">
                    <IconComponent className="h-12 w-12 mx-auto mb-4 text-primary" />
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      {pkg.name}
                    </h4>
                    <div className="text-3xl font-bold text-primary mb-2">
                      {pkg.coins}
                    </div>
                    <div className="text-sm text-gray-600 mb-4">coins</div>
                    <div className="text-2xl font-bold text-gray-900 mb-4">
                      ${pkg.price}
                    </div>
                    <button
                      onClick={() => handlePurchase(pkg.id)}
                      disabled={purchasing === pkg.id}
                      className="w-full bg-primary text-white py-3 px-4 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                    >
                      {purchasing === pkg.id ? 'Processing...' : 'Buy Now'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coin Usage Guide */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">How to Use Coins</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(coinPrices).map(([action, cost]) => (
              <div key={action} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">{action}</span>
                <div className="flex items-center space-x-1 text-primary font-semibold">
                  <Coins className="h-4 w-4" />
                  <span>{cost}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Recent Transactions</h3>
          {transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 border-b border-gray-100 last:border-b-0">
                  <div>
                    <div className="font-medium text-gray-900">{transaction.reason}</div>
                    <div className="text-sm text-gray-500">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className={`flex items-center space-x-1 font-semibold ${
                    transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <Coins className="h-4 w-4" />
                    <span>{transaction.amount > 0 ? '+' : ''}{transaction.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No transactions yet</p>
          )}
        </div>
      </div>
    </div>
  );
}