'use client';
import React from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function CartDrawer() {
  const { isCartOpen, setIsCartOpen, cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();

  const FREE_DELIVERY_THRESHOLD = 3000;
  const deliveryFee = cartTotal >= FREE_DELIVERY_THRESHOLD || cartTotal === 0 ? 0 : 200;
  const grandTotal = cartTotal + deliveryFee;

  // Agar drawer open nahi hai toh kuch render na karein
  if (!isCartOpen) return null;

  return (
    <>
      {/* Background Overlay (Black shadow) */}
      <div 
        className="fixed inset-0 bg-black/40 z-[9998] transition-opacity backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
      ></div>

      {/* Sliding Drawer */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-[9999] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold flex items-center gap-2 text-gray-900 uppercase tracking-wide">
            <ShoppingBag size={20} /> Your Basket
          </h2>
          <button 
            onClick={() => setIsCartOpen(false)} 
            className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cart Items Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
              <ShoppingBag size={48} className="text-gray-300" />
              <p>Your basket is empty.</p>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="text-[#0F4C36] font-bold underline"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 border border-gray-100 p-4 rounded-2xl bg-gray-50/50">
                {/* Product Image */}
                <div className="w-20 h-20 bg-white rounded-xl p-1 border border-gray-100 shrink-0">
                  <img src={item.img} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                </div>
                
                {/* Details */}
                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-sm text-gray-900 line-clamp-2 pr-2">{item.name}</h4>
                    <button 
                      onClick={() => removeFromCart(item.id)} 
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  
                  <p className="text-[#0F4C36] font-bold text-sm mt-auto mb-2">
                    PKR {item.price.toLocaleString()}
                  </p>
                  
                  {/* Qty Controls */}
                  <div className="flex items-center w-max bg-white border border-gray-200 rounded-lg overflow-hidden h-8 text-sm">
                    <button onClick={() => updateQuantity(item.id, item.qty - 1)} className="px-3 text-gray-600 hover:bg-gray-100"><Minus size={14}/></button>
                    <span className="w-8 text-center font-medium">{item.qty}</span>
                    <button onClick={() => updateQuantity(item.id, item.qty + 1)} className="px-3 text-gray-600 hover:bg-gray-100"><Plus size={14}/></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer (Totals & Checkout) */}
        {cartItems.length > 0 && (
          <div className="border-t border-gray-100 p-6 bg-white">
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span className="font-bold text-gray-900">PKR {cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Delivery Fee</span>
                {deliveryFee === 0 ? (
                  <span className="font-bold text-green-500 uppercase text-xs tracking-wider">Free</span>
                ) : (
                  <span className="font-bold text-gray-900">PKR {deliveryFee}</span>
                )}
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                <span className="font-bold text-gray-900">Grand Total</span>
                <span className="text-xl font-bold text-[#0F4C36]">PKR {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <Link href="/checkout" onClick={() => setIsCartOpen(false)}>
              <button className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
                PROCEED TO CHECKOUT <ArrowRight size={18} />
              </button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}