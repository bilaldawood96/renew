'use client';
import React from 'react';
import { useCart } from '@/context/CartContext';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Leaf, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  
  // Free delivery threshold
  const FREE_DELIVERY_THRESHOLD = 3000;
  const deliveryFee = cartTotal >= FREE_DELIVERY_THRESHOLD || cartTotal === 0 ? 0 : 200;
  const grandTotal = cartTotal + deliveryFee;

  return (
    <div className="min-h-screen bg-[#F8F9F5] font-sans text-gray-800 pb-20">
      
      {/* HEADER */}
      <header className="bg-white border-b border-gray-100 py-5 sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Leaf className="text-[#0F4C36]" size={28} />
            <h1 className="text-2xl font-serif text-[#0F4C36] font-bold tracking-tight">RENEW</h1>
          </Link>
          <Link href="/" className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#0F4C36] transition-colors">
            <ArrowLeft size={16}/> Continue Shopping
          </Link>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 md:px-6 mt-10">
        <h2 className="text-3xl font-serif font-bold text-gray-900 mb-8 flex items-center gap-3">
          <ShoppingBag className="text-[#0F4C36]" size={32} />
          Your Shopping Cart
        </h2>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-16 text-center border border-gray-100 shadow-sm">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="text-[#0F4C36]" size={40} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">Looks like you haven't added any of our premium organic products to your cart yet.</p>
            <Link href="/">
              <button className="bg-[#0F4C36] text-white px-8 py-4 rounded-xl font-medium hover:bg-[#0a3626] transition-colors shadow-md">
                Start Shopping Now
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* CART ITEMS LIST */}
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-4 md:p-6 flex flex-col sm:flex-row items-center gap-6 border border-gray-100 shadow-sm hover:shadow-md transition-all">
                  
                  {/* Product Image */}
                  <div className="w-24 h-24 bg-[#F8F9F5] rounded-xl overflow-hidden shrink-0 border border-gray-100 p-2 flex items-center justify-center">
                    <img src={item.img} alt={item.name} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                  </div>
                  
                  {/* Details */}
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="font-bold text-gray-900 text-lg mb-1">{item.name}</h3>
                    <p className="text-[#0F4C36] font-bold">PKR {item.price.toLocaleString()}</p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
                      <button onClick={() => updateQuantity(item.id, item.qty - 1)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 hover:text-black transition-colors"><Minus size={16}/></button>
                      <span className="w-8 text-center font-bold text-sm">{item.qty}</span>
                      <button onClick={() => updateQuantity(item.id, item.qty + 1)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 hover:text-black transition-colors"><Plus size={16}/></button>
                    </div>
                    
                    <button onClick={() => removeFromCart(item.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Remove item">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ORDER SUMMARY (RIGHT SIDE) */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 sticky top-28">
                <h3 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Order Summary</h3>
                
                <div className="space-y-4 mb-6 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cartItems.length} items)</span>
                    <span className="font-medium text-gray-900">PKR {cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    {deliveryFee === 0 ? (
                      <span className="font-bold text-green-600">FREE</span>
                    ) : (
                      <span className="font-medium text-gray-900">PKR {deliveryFee}</span>
                    )}
                  </div>
                </div>

                {/* Free Delivery Progress Bar */}
                {deliveryFee > 0 && (
                  <div className="mb-6 bg-green-50 p-4 rounded-xl border border-green-100">
                    <p className="text-xs text-[#0F4C36] font-medium mb-2">
                      Add PKR {(FREE_DELIVERY_THRESHOLD - cartTotal).toLocaleString()} more to get FREE Delivery!
                    </p>
                    <div className="w-full bg-white rounded-full h-2">
                      <div className="bg-[#0F4C36] h-2 rounded-full" style={{ width: `${(cartTotal / FREE_DELIVERY_THRESHOLD) * 100}%` }}></div>
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-100 pt-6 mb-8 flex justify-between items-end">
                  <span className="font-bold text-gray-900 text-lg">Total</span>
                  <span className="text-2xl font-bold text-[#0F4C36]">PKR {grandTotal.toLocaleString()}</span>
                </div>

                <Link href="/checkout">
                  <button className="w-full bg-[#0F4C36] text-white py-4 rounded-xl font-bold hover:bg-[#0a3626] transition-colors shadow-lg flex justify-center items-center gap-2">
                    Proceed to Checkout <ArrowRight size={18} />
                  </button>
                </Link>
                
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}