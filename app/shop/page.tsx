'use client';
import React, { useState, useEffect } from 'react';
import { 
  Search, Heart, ShoppingBag, Leaf, 
  ChevronDown, Filter, User, Truck, Menu, Star, Mail, Phone, MapPin, ShieldCheck 
} from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase';

export default function ShopPage() {
  const { addToCart, cartCount, setIsCartOpen } = useCart();
  
  // Real Data States
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [activeCategory, setActiveCategory] = useState('All');
  const [priceRange, setPriceRange] = useState(10000);

  // Categories list
  const categories = ['All', 'Hair Care', 'Face Care', 'Serums', 'Beauty Kits', 'Essential Oils'];

  // Fetch Live Products from Supabase
  useEffect(() => {
    const fetchLiveProducts = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (data) setProducts(data);
     } catch (error: any) {
  console.error("Error fetching products:", error.message || JSON.stringify(error));
  alert("Supabase Error: " + (error.message || "Connection failed. Check API Keys."));
}finally {
        setLoading(false);
      }
    };




    fetchLiveProducts();
  }, []);

  // Filter Logic on Live Data
  const filteredProducts = products.filter(p => {
    // Note: If you add 'category' column to supabase, you can uncomment category logic
    // const matchCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchPrice = Number(p.price) <= priceRange;
    return matchPrice; // add matchCategory here later if needed
  });

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800 flex flex-col">
      
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#0F4C36] text-white text-[11px] py-2 text-center font-medium tracking-wide">
        FREE DELIVERY ON ALL ORDERS ABOVE PKR 3,000
      </div>

      {/* 2. HEADER (Same as Front Page) */}
      <header className="border-b border-gray-100 sticky top-0 bg-white z-50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Leaf className="text-[#0F4C36]" size={28} />
            <h1 className="text-2xl font-serif text-[#0F4C36] font-bold tracking-tight">RENEW</h1>
          </Link>

          <nav className="hidden lg:flex items-center gap-8 text-sm font-bold text-gray-700 tracking-wider">
            <Link href="/" className="hover:text-[#0F4C36] transition-colors">HOME</Link>
            <Link href="/shop" className="text-[#0F4C36] border-b-2 border-[#0F4C36] pb-1">SHOP ALL</Link>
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

      {/* PAGE TITLE BANNER */}
      <div className="bg-[#0F4C36] py-16 text-center">
        <h2 className="text-4xl font-serif font-bold text-white mb-4">Our Complete Collection</h2>
        <p className="text-green-100/80 max-w-xl mx-auto text-sm">
          Discover our full range of 100% organic, dermatologist-tested products crafted for your natural beauty.
        </p>
      </div>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-6 mt-10 mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          
          {/* SIDEBAR FILTERS */}
          <aside className="lg:col-span-1">
            <div className="bg-[#F8F9F5] p-6 rounded-[1.5rem] border border-gray-100 sticky top-28">
              <div className="flex items-center gap-2 mb-6 font-bold text-gray-900 border-b border-gray-200 pb-4">
                <Filter size={18} /> Filters
              </div>
              
              {/* Categories */}
              <div className="mb-8">
                <h4 className="font-bold text-sm mb-4 uppercase tracking-wider text-gray-500">Categories</h4>
                <ul className="space-y-3">
                  {categories.map(cat => (
                    <li key={cat}>
                      <button 
                        onClick={() => setActiveCategory(cat)}
                        className={`text-sm font-medium transition-colors ${activeCategory === cat ? 'text-[#0F4C36] font-bold' : 'text-gray-600 hover:text-[#0F4C36]'}`}
                      >
                        {cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Price Range */}
              <div>
                <h4 className="font-bold text-sm mb-4 uppercase tracking-wider text-gray-500">Max Price: PKR {priceRange}</h4>
                <input 
                  type="range" 
                  min="500" 
                  max="10000" 
                  step="100"
                  value={priceRange} 
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-[#0F4C36]"
                />
                <div className="flex justify-between text-xs font-bold text-gray-500 mt-2">
                  <span>PKR 500</span>
                  <span>PKR 10,000+</span>
                </div>
              </div>
            </div>
          </aside>

          {/* PRODUCT GRID */}
          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm font-medium text-gray-500">
                Showing <span className="font-bold text-gray-900">{filteredProducts.length}</span> products
              </p>
            </div>

            {loading ? (
              <div className="text-center py-20 text-gray-500 font-bold animate-pulse">
                Loading products from database...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-gray-50 rounded-[2rem] border border-gray-100">
                <Search className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="text-xl font-bold text-gray-900">No products found</h3>
                <p className="text-gray-500 mt-2">Try adjusting your filters or price range.</p>
                <button 
                  onClick={() => {setActiveCategory('All'); setPriceRange(10000);}}
                  className="mt-6 border-2 border-[#0F4C36] text-[#0F4C36] px-6 py-2 rounded-xl font-bold hover:bg-green-50 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="group flex flex-col bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl transition-shadow duration-300 p-4">
                    
                    <Link href={`/product/${product.id}`} className="block bg-[#F8F9F5] rounded-xl h-64 relative flex items-center justify-center overflow-hidden mb-4 p-4">
                      {product.old_price && (
                        <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full z-10 bg-red-500 text-white">
                          Sale
                        </span>
                      )}
                      <img src={product.images?.[0]} alt={product.name} className="h-full w-auto object-contain group-hover:scale-110 transition-transform duration-500 mix-blend-multiply" />
                    </Link>
                    
                    <div className="flex-1 flex flex-col px-2">
                      <div className="flex items-center gap-1 mb-1">
                        {Array(5).fill(0).map((_, i) => <Star key={i} size={10} className="text-yellow-400" fill="currentColor" />)}
                        <span className="text-[10px] text-gray-400 ml-1">(Reviews)</span>
                      </div>
                      
                      <Link href={`/product/${product.id}`}>
                        <h4 className="font-bold text-gray-800 mb-1 leading-snug hover:text-[#0F4C36] transition-colors">{product.name}</h4>
                      </Link>
                      
                      <div className="flex items-center gap-2 mb-4 mt-auto">
                        <span className="font-bold text-[#0F4C36] text-lg">PKR {Number(product.price).toLocaleString()}</span>
                        {product.old_price && <span className="text-sm text-gray-400 line-through">PKR {Number(product.old_price).toLocaleString()}</span>}
                      </div>
                      
                      <button 
                        onClick={() => addToCart({ id: product.id, name: product.name, price: Number(product.price), qty: 1, img: product.images?.[0] })}
                        className="w-full bg-gray-50 border-2 border-transparent text-[#0F4C36] py-2.5 rounded-xl font-bold text-sm group-hover:border-[#0F4C36] group-hover:bg-white transition-all flex justify-center items-center gap-2"
                      >
                        <ShoppingBag size={16} /> ADD TO BASKET
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>

      {/* PREMIUM FOOTER SECTION (Same as Front Page) */}
      <footer className="bg-[#0F4C36] text-green-50 pt-16 pb-8 mt-auto rounded-t-[3rem]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 border-b border-white/10 pb-12 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Leaf className="text-yellow-400" size={32} />
              <h2 className="text-3xl font-serif font-bold tracking-tight text-white">RENEW</h2>
            </div>
            <p className="text-green-100/80 text-sm leading-relaxed mb-6">
              Premium organic hair and face care products made with 100% natural ingredients. Formulated to restore your confidence.
            </p>
            
          </div>
          <div>
            <h4 className="font-bold text-lg text-white mb-6 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-3 text-sm text-green-100/80">
              <li><Link href="/shop" className="hover:text-yellow-400 hover:translate-x-1 inline-block transition-all">Shop All Products</Link></li>
              <li><Link href="/track" className="hover:text-yellow-400 hover:translate-x-1 inline-block transition-all">Track Your Order</Link></li>
              <li><Link href="/contact" className="hover:text-yellow-400 hover:translate-x-1 inline-block transition-all">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg text-white mb-6 uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-4 text-sm text-green-100/80">
              <li className="flex items-start gap-3"><MapPin size={18} className="shrink-0 text-yellow-400"/> DHA Phase 6, Karachi, Pakistan</li>
              <li className="flex items-center gap-3"><Phone size={18} className="shrink-0 text-yellow-400"/> +92 300 1234567</li>
              <li className="flex items-center gap-3"><Mail size={18} className="shrink-0 text-yellow-400"/> support@renewbeauty.pk</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg text-white mb-6 uppercase tracking-wider">Newsletter</h4>
            <p className="text-sm text-green-100/80 mb-4">Subscribe to get 10% off your first order!</p>
            <div className="flex bg-white/10 p-1 rounded-xl">
              <input type="email" placeholder="Your email address" className="bg-transparent border-none outline-none text-sm px-4 w-full text-white placeholder-green-100/50" />
              <button className="bg-yellow-400 text-[#0F4C36] px-4 py-2.5 rounded-lg font-bold text-sm hover:bg-yellow-300 transition-colors">Join</button>
            </div>
          </div>
        </div>
        <div className="text-center text-xs text-green-100/60 flex flex-col md:flex-row items-center justify-between max-w-[1400px] mx-auto px-6 md:px-12">
          <p>© {new Date().getFullYear()} Renew Beauty Cosmetics. All Rights Reserved.</p>
          <div className="flex items-center gap-2 mt-4 md:mt-0">
            <ShieldCheck size={14} className="text-yellow-400" /> Secure SSL Checked
          </div>
        </div>
      </footer>
    </div>
  );
}