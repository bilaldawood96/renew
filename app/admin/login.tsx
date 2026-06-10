'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AdminLogin() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Supabase auth logic goes here. Mocking for now.
    setTimeout(() => {
      router.push('/admin');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-white p-10 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="text-yellow-600" size={30} />
        </div>
        <h1 className="text-2xl font-black text-center uppercase tracking-widest mb-2">Admin Access</h1>
        <p className="text-gray-500 text-center mb-8 text-sm">Secure login to your dashboard</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-600 uppercase">Email</label>
            <input type="email" required className="w-full mt-1 border-b-2 border-gray-300 focus:border-yellow-600 py-2 outline-none transition bg-transparent font-medium" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 uppercase">Password</label>
            <input type="password" required className="w-full mt-1 border-b-2 border-gray-300 focus:border-yellow-600 py-2 outline-none transition bg-transparent font-medium" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-yellow-600 text-white font-bold py-3 rounded-lg hover:bg-yellow-700 transition mt-6">
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}