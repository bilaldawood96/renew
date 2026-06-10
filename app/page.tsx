'use client';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Menu, ShieldCheck, Leaf, 
  FlaskConical, Truck, ChevronLeft, ChevronRight, Star,
  Mail, Phone, MapPin
} from 'lucide-react';
import { useCart } from '@/context/CartContext'; 
import { supabase } from '@/lib/supabase';

export default function PremiumStorefront() {
  const { cartCount, addToCart, setIsCartOpen } = useCart(); 
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 14, seconds: 32 });
  
  // Real Data States
  const [products, setProducts] = useState<any[]>([]);
  const [slides, setSlides] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch Data from Supabase
  useEffect(() => {
    const fetchFrontData = async () => {
      try {
        const { data: prodData } = await supabase.from('products').select('*').order('created_at', { ascending: false }).limit(8);
        if (prodData) setProducts(prodData);

        const { data: slideData } = await supabase.from('sliders').select('*').order('created_at', { ascending: false });
        if (slideData) setSlides(slideData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFrontData();
  }, []);

  // Flash Sale Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.hours === 0 && prev.minutes === 0 && prev.seconds === 0) return { hours: 2, minutes: 0, seconds: 0 };
        let s = prev.seconds - 1, m = prev.minutes, h = prev.hours;
        if (s < 0) { s = 59; m -= 1; }
        if (m < 0) { m = 59; h -= 1; }
        return { hours: h, minutes: m, seconds: s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto Slideshow Logic
  useEffect(() => {
    if (slides.length <= 1) return;
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000); // Changes slide every 5 seconds
    return () => clearInterval(slideInterval);
  }, [slides.length]);

  const formatNum = (num: number) => String(num).padStart(2, '0');

  const nextSlide = () => setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800 flex flex-col">
      
      {/* TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#0F4C36] text-white text-[11px] py-2 text-center font-medium tracking-wide">
        RENEW ECOMMERCE PLATFORM - PREMIUM UI/UX DESIGN
      </div>

      {/* MAIN HEADER */}
      <header className="border-b border-gray-100 sticky top-0 bg-white z-50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer">
            <Leaf className="text-[#0F4C36]" size={28} />
            <h1 className="text-2xl font-serif text-[#0F4C36] font-bold tracking-tight">RENEW</h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-bold text-gray-700 tracking-wider">
            <Link href="/" className="text-[#0F4C36] border-b-2 border-[#0F4C36] pb-1">HOME</Link>
            <Link href="/shop" className="hover:text-[#0F4C36] transition-colors">SHOP ALL</Link>
            <Link href="/contact" className="hover:text-[#0F4C36] transition-colors">CONTACT US</Link>
          </nav>

          {/* Utility Icons (Cart only + Mobile Menu) */}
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
          <Link href="/track" className="hidden md:flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-[#0F4C36] transition-colors">
  <Truck size={20} /> <span className="hidden xl:inline">Track Order</span>
</Link>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-6">
        
        {/* DYNAMIC SLIDESHOW SECTION */}
        <section className="mt-6 bg-[#F8F9F5] rounded-[2rem] overflow-hidden relative h-[400px] md:h-[550px] shadow-sm group">
          {slides.length > 0 ? (
            <>
              {slides.map((slide, index) => (
                <div 
                  key={slide.id} 
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out flex flex-col md:flex-row items-center justify-between px-8 md:px-16 ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                >
                  <div className="md:w-1/2 z-20 py-10 text-center md:text-left mt-10 md:mt-0">
                    <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif text-[#0F4C36] leading-tight mb-4 drop-shadow-sm">
                      {slide.title || 'Refresh Your Beauty'}
                    </h2>
                    <p className="text-gray-700 mb-8 max-w-md text-sm md:text-base leading-relaxed mx-auto md:mx-0 font-medium">
                      {slide.subtitle || 'Premium Organic Care for your daily routine.'}
                    </p>
                    <Link href="/shop">
                      <button className="bg-[#0F4C36] text-white px-8 py-3.5 rounded-full font-bold text-sm hover:bg-[#0a3626] transition-colors shadow-lg">
                        SHOP NOW
                      </button>
                    </Link>
                  </div>
                  <div className="md:w-1/2 relative h-full flex items-center justify-center">
                     <img src={slide.image_url} alt={slide.title} className="object-cover h-full w-full absolute inset-0 opacity-20 md:opacity-100 md:relative md:object-contain md:h-[90%] md:w-[90%] z-10 drop-shadow-2xl mix-blend-multiply" />
                  </div>
                </div>
              ))}
              
              {/* Slider Controls */}
              {slides.length > 1 && (
                <>
                  <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-md hover:bg-white text-[#0F4C36] z-30 opacity-0 group-hover:opacity-100 transition-opacity"><ChevronLeft size={24}/></button>
                  <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-md hover:bg-white text-[#0F4C36] z-30 opacity-0 group-hover:opacity-100 transition-opacity"><ChevronRight size={24}/></button>
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                    {slides.map((_, i) => (
                      <button key={i} onClick={() => setCurrentSlide(i)} className={`w-3 h-3 rounded-full transition-colors ${i === currentSlide ? 'bg-[#0F4C36]' : 'bg-gray-300'}`}/>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
             <div className="w-full h-full flex items-center justify-center bg-[#F8F9F5]">
               {loading ? <p className="text-[#0F4C36] font-bold animate-pulse">Loading Banners...</p> : <p className="text-gray-400 font-medium">No Banners Found. Add from Admin Panel.</p>}
             </div>
          )}
        </section>

        {/* TRUST BADGES */}
        <section className="py-12 border-b border-gray-100">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col items-center">
              <FlaskConical className="text-[#0F4C36] mb-3" size={32} strokeWidth={1.5} />
              <h4 className="font-semibold text-sm text-gray-800">Dermatologist Tested</h4>
              <p className="text-xs text-gray-500 mt-1">Safe & Effective</p>
            </div>
            <div className="flex flex-col items-center">
              <Leaf className="text-[#0F4C36] mb-3" size={32} strokeWidth={1.5} />
              <h4 className="font-semibold text-sm text-gray-800">Natural Ingredients</h4>
              <p className="text-xs text-gray-500 mt-1">Plant-based & Organic</p>
            </div>
            <div className="flex flex-col items-center">
              <ShieldCheck className="text-[#0F4C36] mb-3" size={32} strokeWidth={1.5} />
              <h4 className="font-semibold text-sm text-gray-800">Secure Checkout</h4>
              <p className="text-xs text-gray-500 mt-1">100% Protected</p>
            </div>
            <div className="flex flex-col items-center">
              <Truck className="text-[#0F4C36] mb-3" size={32} strokeWidth={1.5} />
              <h4 className="font-semibold text-sm text-gray-800">Made For Pakistan</h4>
              <p className="text-xs text-gray-500 mt-1">Nationwide Delivery</p>
            </div>
          </div>
        </section>

        {/* FLASH SALE BANNER */}
        <section className="bg-[#0F4C36] rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between my-12 shadow-lg">
          <div className="flex items-center gap-3 text-white mb-4 md:mb-0">
            <div className="bg-yellow-400 p-2 rounded-full"><Leaf size={20} className="text-[#0F4C36]" /></div>
            <div>
              <h4 className="font-bold text-lg uppercase tracking-wider">ORGANIC FLASH SALE</h4>
              <p className="text-sm text-green-100">Limited time offers on premium items</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 font-mono">
             <div className="bg-white text-[#0F4C36] px-4 py-2 rounded-lg text-xl font-bold w-16 text-center shadow-inner">{formatNum(timeLeft.hours)}</div>
             <span className="text-yellow-400 font-bold text-xl">:</span>
             <div className="bg-white text-[#0F4C36] px-4 py-2 rounded-lg text-xl font-bold w-16 text-center shadow-inner">{formatNum(timeLeft.minutes)}</div>
             <span className="text-yellow-400 font-bold text-xl">:</span>
             <div className="bg-white text-red-600 px-4 py-2 rounded-lg text-xl font-bold w-16 text-center shadow-inner">{formatNum(timeLeft.seconds)}</div>
          </div>
          
          <Link href="/shop">
            <button className="bg-white text-[#0F4C36] px-6 py-2.5 rounded-full font-bold text-sm hover:bg-yellow-400 hover:text-[#0F4C36] transition-colors mt-4 md:mt-0">
              SHOP DEALS
            </button>
          </Link>
        </section>

        {/* REAL PRODUCTS FROM DATABASE */}
        <section className="pb-20">
          <div className="flex justify-between items-end mb-8">
            <h3 className="text-2xl font-bold text-gray-800 uppercase tracking-wide">OUR PREMIUM COLLECTION</h3>
            <Link href="/shop" className="text-sm font-bold text-[#0F4C36] hover:underline flex items-center gap-1">View All <ChevronRight size={16}/></Link>
          </div>

          {loading ? (
            <div className="py-20 text-center text-gray-500 font-bold animate-pulse">Loading amazing products...</div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center text-gray-500">No products available. Add some from Admin Panel.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <div key={product.id} className="group flex flex-col bg-white border border-gray-100 rounded-[1.5rem] overflow-hidden hover:shadow-xl transition-all duration-300 p-4">
                  
                  {/* Image Links to Product Detail Page */}
                  <Link href={`/product/${product.id}`} className="block bg-[#F8F9F5] rounded-xl h-64 relative flex items-center justify-center p-4 overflow-hidden mb-4">
                    {product.old_price && (
                      <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full z-10 bg-red-500 text-white">
                        Sale
                      </span>
                    )}
                    <img src={product.images?.[0]} alt={product.name} className="h-full w-auto object-contain group-hover:scale-110 transition-transform duration-500 mix-blend-multiply" />
                  </Link>
                  
                  <div className="flex-1 flex flex-col px-2">
                    <div className="flex items-center gap-1 mb-2">
                      {Array(5).fill(0).map((_, i) => <Star key={i} size={12} className="text-yellow-400" fill="currentColor" />)}
                      <span className="text-[10px] text-gray-400 ml-1">(Reviews)</span>
                    </div>
                    
                    {/* Title Links to Product Detail Page */}
                    <Link href={`/product/${product.id}`}>
                      <h4 className="font-bold text-gray-800 mb-1 leading-snug hover:text-[#0F4C36] transition-colors">{product.name}</h4>
                    </Link>
                    
                    <div className="flex items-center gap-2 mb-4 mt-auto">
                      <span className="font-bold text-[#0F4C36] text-lg">PKR {Number(product.price).toLocaleString()}</span>
                      {product.old_price && <span className="text-sm text-gray-400 line-through">PKR {Number(product.old_price).toLocaleString()}</span>}
                    </div>
                    
                    <button 
                      onClick={() => addToCart({ id: product.id, name: product.name, price: Number(product.price), qty: 1, img: product.images?.[0] })}
                      className="w-full bg-gray-50 border-2 border-transparent text-[#0F4C36] py-3 rounded-xl font-bold text-sm group-hover:border-[#0F4C36] group-hover:bg-white transition-all flex justify-center items-center gap-2"
                    >
                      <ShoppingBag size={18} /> ADD TO BASKET
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* PREMIUM FOOTER SECTION */}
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
              <li><Link href="#" className="hover:text-yellow-400 hover:translate-x-1 inline-block transition-all">Return Policy</Link></li>
              <li><Link href="#" className="hover:text-yellow-400 hover:translate-x-1 inline-block transition-all">Terms & Conditions</Link></li>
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