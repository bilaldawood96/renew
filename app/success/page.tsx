'use client';
import React, { useEffect, useState } from 'react';
import { CheckCircle, Package, ArrowRight, Leaf } from 'lucide-react';
import Link from 'next/link';

export default function SuccessPage() {
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    const savedOrder = localStorage.getItem('recent_order');
    if (savedOrder) {
      setOrderData(JSON.parse(savedOrder));
      // Optional: Clear it after reading so it doesn't stay forever
      // localStorage.removeItem('recent_order'); 
    }
  }, []);

  if (!orderData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9F5]">
        <Leaf className="text-[#0F4C36] animate-pulse mb-4" size={48} />
        <h2 className="text-xl font-bold text-[#0F4C36]">Verifying Order...</h2>
        <Link href="/" className="mt-4 text-sm text-gray-500 underline">Return to Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9F5] flex flex-col font-sans">
      <header className="bg-white border-b border-gray-100 py-5">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2 cursor-pointer">
            <Leaf className="text-[#0F4C36]" size={28} />
            <h1 className="text-2xl font-serif text-[#0F4C36] font-bold tracking-tight">RENEW</h1>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white max-w-2xl w-full rounded-[2rem] shadow-xl overflow-hidden border border-gray-100">
          
          <div className="bg-[#0F4C36] p-10 text-center relative overflow-hidden">
            <CheckCircle className="text-yellow-400 mx-auto mb-4 relative z-10" size={64} />
            <h2 className="text-3xl font-serif font-bold text-white mb-2 relative z-10">Order Confirmed!</h2>
            <p className="text-green-100 relative z-10">Thank you for shopping with Renew. Your order has been placed and is currently being processed.</p>
          </div>

          <div className="p-10">
            <div className="grid grid-cols-2 gap-y-8 gap-x-4 border-b border-gray-100 pb-8 mb-8">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Order Number</p>
                <p className="text-lg font-bold text-gray-900">{orderData.orderId}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Date</p>
                <p className="text-lg font-bold text-gray-900">{orderData.date}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Payment Method</p>
                <p className="text-lg font-bold text-gray-900">{orderData.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Amount</p>
                <p className="text-xl font-bold text-[#0F4C36]">PKR {orderData.total.toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 mb-8 flex gap-4">
              <Package className="text-gray-400 shrink-0" size={24} />
              <div>
                <h4 className="font-bold text-gray-900 mb-1">What happens next?</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  We'll send an order confirmation along with shipping updates to <span className="font-medium text-gray-900">{orderData.email}</span>. Standard delivery takes 3-5 business days.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/track" className="flex-1 bg-white border-2 border-[#0F4C36] text-[#0F4C36] py-3.5 rounded-xl font-bold hover:bg-green-50 transition-colors flex items-center justify-center gap-2">
                <Package size={18} /> View Order Status
              </Link>
              <Link href="/shop" className="flex-1 bg-[#0F4C36] text-white py-3.5 rounded-xl font-bold hover:bg-[#0a3626] transition-colors flex items-center justify-center gap-2">
                Continue Shopping <ArrowRight size={18} />
              </Link>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}