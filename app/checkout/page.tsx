'use client';
import React, { useState } from 'react';
import { 
  MapPin, ShieldCheck, Banknote, CreditCard, 
  ShoppingBag, ArrowLeft, Leaf, CheckCircle 
} from 'lucide-react';
import Link from 'next/link';
// Backend aur Context ke imports
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/context/CartContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, cartTotal } = useCart(); // Live Cart Items aur Total mangwa liya
  const [isSubmitting, setIsSubmitting] = useState(false); // Button loader ke liye

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    address: '',
    landmark: ''
  });

  // Calculations
  const deliveryFee = cartTotal > 3000 ? 0 : 200;
  const grandTotal = cartTotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    setIsSubmitting(true);

    try {
      // 1. Get exact next Order ID starting from 12001
      const { data: lastOrder } = await supabase
        .from('orders')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1);

      let nextIdNum = 12001;
      if (lastOrder && lastOrder.length > 0) {
        const lastNum = parseInt(lastOrder[0].id.replace('ORD-', ''));
        if (!isNaN(lastNum) && lastNum >= 12001) nextIdNum = lastNum + 1;
      }
      const orderId = `ORD-${nextIdNum}`;

      // 2. Insert Main Order
      const { error: orderError } = await supabase.from('orders').insert([{
        id: orderId,
        customer_name: formData.fullName,
        customer_mobile: formData.mobile,
        customer_address: `${formData.address} (Landmark: ${formData.landmark})`,
        subtotal: cartTotal,
        delivery_charge: deliveryFee,
        total_amount: grandTotal,
        status: 'Pending',
        payment_method: paymentMethod
      }]);
      if (orderError) throw orderError;

      // 3. Insert Items and Deduct Stock Immediately
      for (const item of cartItems) {
        await supabase.from('order_items').insert([{
          order_id: orderId, product_id: item.id, product_name: item.name, quantity: item.qty, price: item.price
        }]);

        // Stock Minus Logic
        const { data: prodData } = await supabase.from('products').select('stock').eq('id', item.id).single();
        if (prodData) {
          const newStock = Math.max(0, Number(prodData.stock) - item.qty);
          await supabase.from('products').update({ stock: newStock }).eq('id', item.id);
        }
      }

      // 4. Save data for Success Page and redirect
      const successData = {
        orderId: orderId,
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        paymentMethod: paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment',
        total: grandTotal,
        email: formData.email || 'Not provided'
      };
      localStorage.setItem('recent_order', JSON.stringify(successData));
      localStorage.removeItem('renew_cart'); // Empty cart
      
      window.location.href = '/success';

    } catch (error: any) {
      alert("Order placement failed: " + error.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9F5] font-sans text-gray-800 pb-16">
      
      {/* 1. SIMPLE HEADER */}
      <header className="bg-white border-b border-gray-100 py-5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Leaf className="text-[#0F4C36]" size={28} />
            <h1 className="text-2xl font-serif text-[#0F4C36] font-bold tracking-tight">RENEW</h1>
          </Link>
          <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
            <ShieldCheck size={18} className="text-[#0F4C36]"/>
            <span>Secure Checkout</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 mt-8">
        
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#0F4C36] mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Cart
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* LEFT COLUMN: SHIPPING DETAILS */}
          <div className="lg:col-span-7">
            <div className="bg-white p-8 md:p-10 rounded-[2rem] shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                <MapPin className="text-[#0F4C36]" size={24} />
                Shipping Details
              </h2>

              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="w-full border border-gray-200 p-3.5 rounded-xl outline-none focus:border-[#0F4C36] focus:ring-1 focus:ring-[#0F4C36] bg-gray-50 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="+92 300 1234567"
                      value={formData.mobile}
                      onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                      className="w-full border border-gray-200 p-3.5 rounded-xl outline-none focus:border-[#0F4C36] focus:ring-1 focus:ring-[#0F4C36] bg-gray-50 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address (Optional)</label>
                  <input 
                    type="email" 
                    placeholder="For order tracking updates"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full border border-gray-200 p-3.5 rounded-xl outline-none focus:border-[#0F4C36] focus:ring-1 focus:ring-[#0F4C36] bg-gray-50 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Complete Address</label>
                  <textarea 
                    required
                    placeholder="House/Apartment No, Street, Area, City"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="w-full border border-gray-200 p-3.5 rounded-xl outline-none focus:border-[#0F4C36] focus:ring-1 focus:ring-[#0F4C36] bg-gray-50 focus:bg-white transition-all h-28 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nearest Landmark</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Near Jamia Masjid"
                    value={formData.landmark}
                    onChange={(e) => setFormData({...formData, landmark: e.target.value})}
                    className="w-full border border-gray-200 p-3.5 rounded-xl outline-none focus:border-[#0F4C36] focus:ring-1 focus:ring-[#0F4C36] bg-gray-50 focus:bg-white transition-all"
                  />
                </div>

                <div className="pt-6 border-t border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* COD Option */}
                    <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-[#0F4C36] bg-[#0F4C36]/5' : 'border-gray-100 hover:border-gray-200 bg-white'}`}>
                      <input 
                        type="radio" 
                        name="payment" 
                        value="COD" 
                        checked={paymentMethod === 'COD'} 
                        onChange={() => setPaymentMethod('COD')} 
                        className="w-5 h-5 accent-[#0F4C36]" 
                      />
                      <div className="flex items-center gap-3">
                        <Banknote className={paymentMethod === 'COD' ? 'text-[#0F4C36]' : 'text-gray-400'} size={24} />
                        <div>
                          <p className={`font-bold ${paymentMethod === 'COD' ? 'text-[#0F4C36]' : 'text-gray-700'}`}>Cash on Delivery</p>
                          <p className="text-xs text-gray-500">Pay when you receive</p>
                        </div>
                      </div>
                    </label>

                    {/* Online Payment Option */}
                    <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === 'ONLINE' ? 'border-[#0F4C36] bg-[#0F4C36]/5' : 'border-gray-100 hover:border-gray-200 bg-white'}`}>
                      <input 
                        type="radio" 
                        name="payment" 
                        value="ONLINE" 
                        checked={paymentMethod === 'ONLINE'} 
                        onChange={() => setPaymentMethod('ONLINE')} 
                        className="w-5 h-5 accent-[#0F4C36]" 
                      />
                      <div className="flex items-center gap-3">
                        <CreditCard className={paymentMethod === 'ONLINE' ? 'text-[#0F4C36]' : 'text-gray-400'} size={24} />
                        <div>
                          <p className={`font-bold ${paymentMethod === 'ONLINE' ? 'text-[#0F4C36]' : 'text-gray-700'}`}>Bank / Card</p>
                          <p className="text-xs text-gray-500">Pay securely online</p>
                        </div>
                      </div>
                    </label>

                  </div>
                </div>

              </form>
            </div>
          </div>

          {/* RIGHT COLUMN: ORDER SUMMARY (THE PREMIUM GREEN CARD) */}
          <div className="lg:col-span-5 relative">
            <div className="bg-[#0F4C36] rounded-[2rem] p-8 md:p-10 text-white shadow-xl sticky top-28">
              
              <h2 className="text-xl font-bold mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
                <ShoppingBag size={20} className="text-yellow-400" />
                Order Summary
              </h2>

              {/* Cart Items List */}
              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5">
                    <div className="w-16 h-16 bg-white rounded-lg p-1 shrink-0">
                      <img src={item.img} alt={item.name} className="w-full h-full object-cover rounded-md" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-green-100/70 mt-1">Qty: {item.qty}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-yellow-400">PKR {(item.price * item.qty).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {cartItems.length === 0 && (
                  <p className="text-sm text-green-100/70 text-center py-4">Your cart is empty.</p>
                )}
              </div>

              {/* Bill Calculations */}
              <div className="space-y-3 border-t border-white/10 pt-6">
                <div className="flex justify-between text-sm text-green-100">
                  <span>Subtotal</span>
                  <span>PKR {cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-green-100">
                  <span>Delivery Logistics</span>
                  {deliveryFee === 0 ? (
                    <span className="text-yellow-400 font-bold uppercase text-xs px-2 py-1 bg-yellow-400/10 rounded">Free Delivery</span>
                  ) : (
                    <span>PKR {deliveryFee}</span>
                  )}
                </div>
              </div>

              {/* Grand Total */}
              <div className="flex justify-between items-end border-t border-white/10 mt-6 pt-6 mb-8">
                <div>
                  <p className="text-sm text-green-100 mb-1">Total Bill</p>
                  <p className="text-[10px] text-white/50">Includes all taxes</p>
                </div>
                <p className="text-3xl font-bold text-yellow-400">
                  PKR {grandTotal.toLocaleString()}
                </p>
              </div>

              {/* Submit Button */}
              <button 
                type="submit" 
                form="checkout-form"
                disabled={isSubmitting || cartItems.length === 0}
                className="w-full bg-yellow-400 text-[#0F4C36] py-4 rounded-xl font-bold text-lg hover:bg-yellow-300 transition-colors shadow-[0_10px_20px_rgba(250,204,21,0.2)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Placing Order...' : 'Place Order'}
              </button>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/60">
                <ShieldCheck size={14} className="text-green-400" />
                256-Bit Secure Encrypted Checkout
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}