'use client';
import React, { useState } from 'react';
import { Search, Leaf, ArrowLeft, User, Phone, Calendar, MapPin, Package } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]); // Items alag state mein
  const [errorMsg, setErrorMsg] = useState('');

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;

    setLoading(true);
    setErrorMsg('');
    setOrder(null);
    setItems([]);

    try {
      // 1. Sirf Orders table se data (Purani stable method)
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId.toUpperCase())
        .single();

      if (orderError || !orderData) {
        setErrorMsg('Order not found. Please check your ID.');
      } else {
        setOrder(orderData);
        
        // 2. Separate query for items to avoid relation errors
        const { data: itemsData } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', orderId.toUpperCase());
          
        setItems(itemsData || []);
      }
    } catch (err) {
      setErrorMsg('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] font-sans text-gray-800">
      <header className="bg-white border-b border-gray-100 py-5 sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2"><Leaf className="text-[#0F4C36]" size={28} /> <h1 className="text-2xl font-serif text-[#0F4C36] font-bold">RENEW</h1></Link>
          <Link href="/" className="text-sm text-gray-500">Back to Store</Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <form onSubmit={handleTrackOrder} className="flex gap-3 mb-10">
          <input 
            type="text" 
            placeholder="Enter Order ID (e.g. ORD-12001)" 
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="flex-1 border-2 border-gray-200 rounded-xl px-6 py-4 uppercase font-bold outline-none focus:border-[#0F4C36]"
          />
          <button type="submit" disabled={loading} className="bg-[#0F4C36] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#0a3626]">
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {errorMsg && <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center font-bold mb-6">{errorMsg}</div>}

        {order && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-xl font-bold">Ref: {order.id}</h2>
              <span className="bg-green-100 text-green-800 px-4 py-1 rounded-full text-xs font-bold uppercase">{order.status}</span>
            </div>

            <div className="text-sm space-y-2 text-gray-600">
              <p><User size={16} className="inline"/> {order.customer_name}</p>
              <p><Phone size={16} className="inline"/> {order.customer_mobile}</p>
              <p><MapPin size={16} className="inline"/> {order.customer_address}</p>
              <p><Calendar size={16} className="inline"/> Placed: {new Date(order.created_at).toLocaleDateString()}</p>
            </div>

            <div className="border-t pt-4">
              <p className="font-bold text-sm mb-2 text-[#0F4C36]">Products:</p>
              {items.map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm py-1">
                  <span>{item.product_name} <span className="text-gray-400">x{item.quantity}</span></span>
                  <span className="font-bold">PKR {item.price.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-sm py-1 text-gray-600">
               <span>Delivery Charges</span>
               <span className="font-bold">PKR {order.delivery_charge?.toLocaleString() || '0'}</span>
            </div>

            <div className="flex justify-between font-bold text-lg text-[#0F4C36] pt-4 border-t">
              <span>Total Bill</span>
              <span>PKR {order.total_amount.toLocaleString()}</span>
            </div>

          
            
            <div className="text-[10px] text-gray-400 text-center uppercase tracking-widest mt-4">
              Status Updated: {new Date(order.updated_at || order.created_at).toLocaleString()}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}