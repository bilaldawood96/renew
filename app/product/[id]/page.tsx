'use client';
import React, { useState, useEffect } from 'react';
import { 
  Star, Plus, Minus, ShoppingBag, 
  ShieldCheck, Truck, Leaf, ChevronDown, 
  ChevronUp, ArrowLeft, Heart, Search, User, Menu, CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation'; // URL se ID nikalne ke liye
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase'; // Database connection

export default function ProductDetailsPage() {
  const params = useParams(); // URL se /product/123 wali ID pakrega
  const { addToCart, cartCount, setIsCartOpen } = useCart();
  
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  
  // Real Database States
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Agar ID nahi hai toh wapas jao
    if (!params.id) return;

    const fetchSingleProduct = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', params.id)
          .single(); // Sirf 1 product mangwao jiski ID match ho

        if (error) throw error;
        if (data) setProduct(data);
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSingleProduct();
  }, [params.id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      qty: qty,
      img: product.images?.[0] || ''
    });
    setQty(1); // Quantity wapas 1 kar do
    setIsCartOpen(true); // Cart Drawer khol do
  };

  const toggleTab = (tab: string) => {
    setActiveTab(activeTab === tab ? '' : tab);
  };

  // Agar database load ho raha hai
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9F5]">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <Leaf className="text-[#0F4C36]" size={48} />
          <h2 className="text-2xl font-serif text-[#0F4C36] font-bold">Loading Product...</h2>
        </div>
      </div>
    );
  }

  // Agar product database mein na milay
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Product Not Found</h2>
          <p className="text-gray-500 mb-6">The item you are looking for does not exist.</p>
          <Link href="/shop" className="bg-[#0F4C36] text-white px-6 py-3 rounded-xl font-bold">Return to Shop</Link>
        </div>
      </div>
    );
  }

  // Default features list for all products (kyunke admin panel mein humne features add nahi kiye thay)
  const defaultFeatures = [
    'Dermatologist Tested', 
    '100% Organic & Plant-based', 
    'Sulfate & Paraben Free',
    'Locally Crafted in Pakistan'
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800 pb-20 flex flex-col">
      
      {/* 1. MAIN HEADER */}
      <header className="border-b border-gray-100 sticky top-0 bg-white z-50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Leaf className="text-[#0F4C36]" size={28} />
            <h1 className="text-2xl font-serif text-[#0F4C36] font-bold tracking-tight">RENEW</h1>
          </Link>

          <nav className="hidden lg:flex items-center gap-8 text-sm font-bold text-gray-700 tracking-wider">
            <Link href="/" className="hover:text-[#0F4C36] transition-colors">HOME</Link>
            <Link href="/shop" className="hover:text-[#0F4C36] transition-colors">SHOP ALL</Link>
            <Link href="/contact" className="hover:text-[#0F4C36] transition-colors">CONTACT US</Link>
          </nav>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsCartOpen(true)} 
              className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-[#0F4C36] transition-colors relative"
            >
              <ShoppingBag size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
              <span className="hidden md:inline">Basket</span>
            </button>
            <button className="lg:hidden text-gray-800 hover:text-[#0F4C36] transition-colors">
              <Menu size={28} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. BREADCRUMBS */}
      <div className="bg-[#F8F9F5] border-b border-gray-100">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-[#0F4C36] transition-colors flex items-center gap-1">
            <ArrowLeft size={14} /> Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#0F4C36] transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate">{product.name}</span>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] mx-auto px-4 md:px-6 mt-8 md:mt-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          
          {/* LEFT: PRODUCT IMAGE GALLERY */}
          <div className="flex flex-col gap-4">
            <div className="bg-[#F8F9F5] rounded-[2rem] h-[400px] md:h-[600px] w-full relative flex items-center justify-center p-8 border border-gray-100 shadow-sm overflow-hidden group">
              {product.old_price && (
                <span className="absolute top-6 left-6 text-[12px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full z-10 bg-red-500 text-white shadow-md">
                  Sale Item
                </span>
              )}
              <button className="absolute top-6 right-6 bg-white p-3 rounded-full shadow-md text-gray-400 hover:text-red-500 transition-colors z-10">
                <Heart size={20} />
              </button>
              <img 
                src={product.images?.[0]} 
                alt={product.name} 
                className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-700" 
              />
            </div>
          </div>

          {/* RIGHT: PRODUCT DETAILS */}
          <div className="flex flex-col">
            
            {/* Badges & Title */}
            <div className="mb-6">
              <span className="bg-green-100 text-green-800 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4 inline-block">
                Premium Quality
              </span>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 leading-tight mb-3">
                {product.name}
              </h1>
              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} size={16} className="text-yellow-400" fill="currentColor" />
                  ))}
                </div>
                <span className="text-sm text-[#0F4C36] font-medium underline cursor-pointer">
                  (Verified Quality)
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3 mb-6 pb-6 border-b border-gray-100">
              <span className="text-4xl font-bold text-[#0F4C36]">PKR {Number(product.price).toLocaleString()}</span>
              {product.old_price && (
                <span className="text-xl text-gray-400 line-through mb-1">PKR {Number(product.old_price).toLocaleString()}</span>
              )}
            </div>

            {/* Short Features List */}
            <div className="mb-8">
              <ul className="space-y-2">
                {defaultFeatures.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                    <CheckCircle size={16} className="text-[#0F4C36]" /> {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <div className="flex items-center justify-between bg-[#F8F9F5] border border-gray-200 rounded-xl px-2 w-full sm:w-32 h-14">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-2 text-gray-600 hover:text-black transition-colors"><Minus size={18}/></button>
                <span className="font-bold text-lg">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="p-2 text-gray-600 hover:text-black transition-colors"><Plus size={18}/></button>
              </div>
              
              <button 
                onClick={handleAddToCart}
                disabled={Number(product.stock) < 1}
                className="flex-1 bg-[#0F4C36] text-white h-14 rounded-xl font-bold hover:bg-[#0a3626] transition-colors shadow-lg flex items-center justify-center gap-3 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <ShoppingBag size={20} /> 
                {Number(product.stock) < 1 ? 'Out of Stock' : 'Add to Basket'}
              </button>
            </div>

            {/* Trust Info */}
            <div className="grid grid-cols-2 gap-4 mb-10 bg-gray-50 p-4 rounded-2xl border border-gray-100 text-sm font-medium text-gray-700">
              <div className="flex items-center gap-2"><Truck size={18} className="text-[#0F4C36]"/> Nationwide Delivery</div>
              <div className="flex items-center gap-2"><ShieldCheck size={18} className="text-[#0F4C36]"/> 100% Secure Checkout</div>
            </div>

            {/* Accordion Sections */}
            <div className="border-t border-gray-100">
              
              {/* Description Tab */}
              <div className="border-b border-gray-100">
                <button 
                  onClick={() => toggleTab('description')} 
                  className="w-full flex items-center justify-between py-5 text-left font-bold text-gray-900 hover:text-[#0F4C36] transition-colors"
                >
                  Product Description
                  {activeTab === 'description' ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
                </button>
                {activeTab === 'description' && (
                  <div className="pb-6 text-gray-600 text-sm leading-relaxed animate-in fade-in slide-in-from-top-2">
                    {product.description || "Premium quality product formulated to give you the best natural results."}
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      </main>
    </div>
  );
}