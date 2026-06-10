'use client';
import React, { useState, useEffect } from 'react';
import { 
  Download, Package, Users, Settings, Image as ImageIcon, PlusCircle, 
  FileText, DollarSign, Clock, LogOut, Menu, X, UploadCloud, 
  BarChart3, ShoppingCart, AlertTriangle, User, Trash2, Eye, Search, Leaf, TrendingUp, PackageMinus, Save
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentDateTime, setCurrentDateTime] = useState('');
  const [toast, setToast] = useState<{show: boolean, msg: string, type: 'success' | 'error'}>({show: false, msg: '', type: 'success'});

  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [slides, setSlides] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  
  const [loadingData, setLoadingData] = useState(true);
  const [pendingUpdates, setPendingUpdates] = useState<{ [key: string]: string }>({});

  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [productForm, setProductForm] = useState({ name: '', desc: '', price: '', oldPrice: '', stock: '' });
  const [productImageFile, setProductImageFile] = useState<File | null>(null);
  
  const [slideForm, setSlideForm] = useState({ title: '', subtitle: '' });
  const [slideImageFile, setSlideImageFile] = useState<File | null>(null);

  const [userForm, setUserForm] = useState({ fullName: '', email: '', password: '', role: 'Staff' });
  
  const [deliverySettings, setDeliverySettings] = useState({ charge: 200, freeThreshold: 3000 });
  
  // Added paymentMethod
  const [manualOrder, setManualOrder] = useState({ customerName: '', mobile: '', address: '', productId: '', qty: 1, paymentMethod: 'COD' });

 const generateNextOrderId = () => {
    // 1. Sab se bara number dhundo jo pehle se exist karta hai
    let maxId = 12000; // Hum ne base 12000 rakha hai
    
    orders.forEach(o => {
      // Sirf 'ORD-' wale numbers ko extract karo
      const num = parseInt(o.id.replace('ORD-', ''));
      if (!isNaN(num) && num > maxId) {
        maxId = num;
      }
    });

    // 2. Agla number return karo
    return `ORD-${maxId + 1}`;
  };

  useEffect(() => {
    const sessionActive = localStorage.getItem('rh_admin_auth');
    if (sessionActive === 'true') {
      setIsAuthenticated(true);
      fetchDashboardData();
      fetchStaff();
      
      const savedSettings = localStorage.getItem('rh_settings');
      if(savedSettings) setDeliverySettings(JSON.parse(savedSettings));
    }
    const timer = setInterval(() => {
      setCurrentDateTime(new Date().toLocaleString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type: 'success' }), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
      if (error) throw error;
      if (data?.user) {
        localStorage.setItem('rh_admin_auth', 'true');
        setIsAuthenticated(true);
        showToast("Logged in successfully");
        fetchDashboardData();
        fetchStaff();
      }
    } catch (err: any) {
      showToast("Invalid Email or Password", 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('rh_admin_auth');
    setIsAuthenticated(false);
  };

  const bypassLoginForDev = () => {
    localStorage.setItem('rh_admin_auth', 'true');
    window.location.reload();
  };

  const fetchDashboardData = async () => {
    setLoadingData(true);
    try {
      const { data: oData } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      const { data: iData } = await supabase.from('order_items').select('*');
      if (oData) {
        setOrders(oData.map(o => ({ ...o, order_items: iData?.filter(i => i.order_id === o.id) || [] })));
      }
      const { data: pData } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      if (pData) setProducts(pData);
      const { data: sData } = await supabase.from('sliders').select('*').order('created_at', { ascending: false });
      if (sData) setSlides(sData);
    } catch (err) { showToast("Failed to load data", 'error'); } 
    finally { setLoadingData(false); }
  };

  const fetchStaff = async () => {
    try {
      const { data } = await supabase.from('staff_roles').select('*');
      setStaffList(data || []);
    } catch (err) { console.log('Staff table missing or RLS blocking fetch'); }
  };

  const uploadImageToStorage = async (file: File, bucket: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const { error } = await supabase.storage.from(bucket).upload(`public/${fileName}`, file);
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(`public/${fileName}`);
    return data.publicUrl;
  };

  const saveOrderStatus = async (orderId: string) => {
    const newStatus = pendingUpdates[orderId];
    if(!newStatus) return;
    try {
      await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
      if (newStatus === 'Delivered') {
        const targetOrder = orders.find(o => o.id === orderId);
        if(targetOrder && targetOrder.order_items) {
          for(let item of targetOrder.order_items) {
            const prod = products.find(p => p.name === item.product_name);
            if(prod) await supabase.from('products').update({stock: Math.max(0, Number(prod.stock) - item.quantity)}).eq('id', prod.id);
          }
          fetchDashboardData(); 
        }
      }
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      const newPending = {...pendingUpdates}; delete newPending[orderId]; setPendingUpdates(newPending);
      showToast("Order status updated");
    } catch (error) { showToast("Failed to update status", 'error'); }
  };

  const addProduct = async () => {
    if(!productForm.name || !productForm.price || !productImageFile) return showToast("Name, Price and Image required", 'error');
    try {
      const imageUrl = await uploadImageToStorage(productImageFile, 'products');
      const { error } = await supabase.from('products').insert([{ 
        name: productForm.name, 
        description: productForm.desc, 
        price: Number(productForm.price), 
        old_price: productForm.oldPrice ? Number(productForm.oldPrice) : null,
        stock: Number(productForm.stock), 
        images: [imageUrl] 
      }]);
      
      if (error) throw error; 

      showToast("Product added successfully");
      setProductForm({ name: '', desc: '', price: '', oldPrice: '', stock: '' }); 
      setProductImageFile(null); 
      fetchDashboardData(); 
    } catch (e: any) { 
      showToast(`Failed: ${e.message || 'Database error'}`, 'error'); 
    }
  };

  const deleteProduct = async (id: string) => {
    if(window.confirm("Are you sure you want to delete this product?")) {
      await supabase.from('products').delete().eq('id', id); fetchDashboardData(); showToast("Product deleted");
    }
  };

  const addSlide = async () => {
    if(!slideImageFile) return showToast("Image is required", 'error');
    try {
      const imageUrl = await uploadImageToStorage(slideImageFile, 'sliders');
      const { error } = await supabase.from('sliders').insert([{ 
        title: slideForm.title, 
        subtitle: slideForm.subtitle, 
        image_url: imageUrl 
      }]);

      if (error) throw error; 

      showToast("Banner added"); 
      setSlideForm({ title: '', subtitle: '' }); 
      setSlideImageFile(null); 
      fetchDashboardData();
    } catch (e: any) { 
      showToast(`Failed: ${e.message || 'Database error'}`, 'error'); 
    }
  };

  const deleteSlide = async (id: string) => {
    if(window.confirm("Delete this banner?")) { await supabase.from('sliders').delete().eq('id', id); fetchDashboardData(); showToast("Banner deleted"); }
  };

  const handleStaffCreation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('staff_roles').insert([{ name: userForm.fullName, email: userForm.email, role: userForm.role, password_hash: userForm.password }]);
      if(error) throw error;
      showToast("Staff member added"); setUserForm({ fullName: '', email: '', password: '', role: 'Staff' }); fetchStaff();
    } catch (err) { showToast("Failed to add staff (Check Table RLS)", "error"); }
  };

  const deleteStaff = async (id: string) => {
    if(window.confirm("Remove this staff member?")) { await supabase.from('staff_roles').delete().eq('id', id); fetchStaff(); showToast("Staff removed"); }
  };

  const handleSaveSettings = () => {
    localStorage.setItem('rh_settings', JSON.stringify(deliverySettings));
    showToast("Settings Saved!");
  }

  const handleCreateManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualOrder.productId) return showToast("Please select a product", 'error');
    const selectedProd = products.find(p => p.id.toString() === manualOrder.productId);
    if (!selectedProd) return;
    
    const subtotal = selectedProd.price * manualOrder.qty;
    const delivery = subtotal >= deliverySettings.freeThreshold ? 0 : deliverySettings.charge;
    const total = subtotal + delivery;
    const newOrderNo = generateNextOrderId();

    try {
      await supabase.from('orders').insert([{ 
        id: newOrderNo, 
        customer_name: manualOrder.customerName, 
        customer_mobile: manualOrder.mobile, 
        customer_address: manualOrder.address, 
        subtotal: subtotal, 
        delivery_charge: delivery, 
        total_amount: total, 
        status: 'Pending', 
        payment_method: manualOrder.paymentMethod // Updated to use selected method
      }]);
      await supabase.from('order_items').insert([{ order_id: newOrderNo, product_id: selectedProd.id, product_name: selectedProd.name, quantity: manualOrder.qty, price: selectedProd.price }]);
      showToast(`Order ${newOrderNo} Created Successfully`);
      setManualOrder({ customerName: '', mobile: '', address: '', productId: '', qty: 1, paymentMethod: 'COD' }); fetchDashboardData();
    } catch (error) { showToast("Failed to create order", 'error'); }
  };

  const filteredOrders = orders.filter(o => {
    let dateMatch = true; let searchMatch = true;
    if (filterDateFrom || filterDateTo) {
      const orderDate = new Date(o.created_at).getTime();
      const fromTime = filterDateFrom ? new Date(filterDateFrom).getTime() : 0;
      const toTime = filterDateTo ? new Date(filterDateTo).setHours(23,59,59,999) : Infinity;
      dateMatch = orderDate >= fromTime && orderDate <= toTime;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      searchMatch = o.id.toLowerCase().includes(q) || o.customer_name.toLowerCase().includes(q) || o.customer_mobile.includes(q);
    }
    return dateMatch && searchMatch;
  });

  // Calculations for Revenue based ONLY on Delivered Orders
  const deliveredOrders = orders.filter(o => o.status === 'Delivered');
  const totalSales = deliveredOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const codSales = deliveredOrders.filter(o => o.payment_method === 'COD' || o.payment_method === 'Cash on Delivery').reduce((sum, o) => sum + Number(o.total_amount), 0);
  const onlineSales = totalSales - codSales;
  
  const pendingCount = orders.filter(o => o.status === 'Pending').length;
  const lowStockCount = products.filter(p => Number(p.stock) < 5).length;
  const totalProductsSold = deliveredOrders.reduce((sum, o) => sum + (o.order_items?.reduce((s:any, i:any)=>s+i.quantity,0) || 0), 0);

  const generatePDFTable = () => {
    const doc = new jsPDF('landscape');
    doc.setFontSize(18); doc.text("Orders Report", 14, 20);
    doc.setFontSize(10); doc.text(`Date: ${new Date().toLocaleString()}`, 14, 28);
    const tableData = filteredOrders.map(o => [ o.id, new Date(o.created_at).toLocaleDateString(), `${o.customer_name}\n${o.customer_mobile}`, o.order_items?.map((i:any)=>`${i.product_name} (x${i.quantity})`).join('\n') || '-', o.status, `Rs ${o.total_amount}` ]);
    autoTable(doc, { head: [["Order ID", "Date", "Customer", "Items", "Status", "Total"]], body: tableData, startY: 35, theme: 'grid' });
    doc.save(`Orders_Report_${Date.now()}.pdf`);
  };

  const exportToExcel = () => {
    if(filteredOrders.length === 0) return showToast("No data to export", "error");
    const rows = filteredOrders.map(o => ({ 'Order ID': o.id, 'Date': new Date(o.created_at).toLocaleString(), 'Customer': o.customer_name, 'Mobile': o.customer_mobile, 'Address': o.customer_address, 'Items': o.order_items?.map((i:any)=>`${i.product_name} (x${i.quantity})`).join(', ') || '-', 'Status': o.status, 'Total (PKR)': o.total_amount }));
    const worksheet = XLSX.utils.json_to_sheet(rows); const workbook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(workbook, worksheet, "Orders"); XLSX.writeFile(workbook, `Orders_${Date.now()}.xlsx`);
  };

  const downloadOrderSlip = (order: any, action: 'view' | 'download' = 'download') => {
    const doc = new jsPDF();
    doc.setFontSize(22); doc.text("RENEW HAIR", 105, 20, { align: "center" });
    doc.setFontSize(10); doc.text(`Invoice: ${order.id} | Date: ${new Date(order.created_at).toLocaleString()}`, 105, 28, { align: "center" });
    doc.setFontSize(12); doc.text("Customer Details:", 14, 45);
    doc.setFontSize(10); doc.text(`Name: ${order.customer_name}`, 14, 52); doc.text(`Phone: ${order.customer_mobile}`, 14, 58); doc.text(`Address: ${order.customer_address}`, 14, 64);
    const tableRows = order.order_items && order.order_items.length > 0 ? order.order_items.map((item: any) => [item.product_name, item.quantity, `Rs ${item.price}`, `Rs ${item.price * item.quantity}`]) : [["No Items", "-", "-", "-"]];
    autoTable(doc, { head: [["Product", "Qty", "Price", "Total"]], body: tableRows, startY: 75, theme: 'grid' });
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(12); doc.text(`Delivery Charge: Rs ${order.delivery_charge}`, 130, finalY); doc.text(`Grand Total: Rs ${order.total_amount}`, 130, finalY + 8);
    if(action === 'view') window.open(URL.createObjectURL(doc.output('blob'))); else doc.save(`Invoice_${order.id}.pdf`);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Dispatched': return 'bg-blue-100 text-blue-800';
      case 'Returned':
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFC]">
        <div className="w-full max-w-md bg-white p-10 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4"><Leaf className="text-[#0F4C36]" size={40} /></div>
            <h1 className="text-3xl font-serif font-bold text-[#0F4C36]">Renew Admin</h1>
            <p className="text-sm text-gray-500 mt-2">Sign in to manage your store</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} required className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#0F4C36] focus:border-transparent outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} required className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#0F4C36] focus:border-transparent outline-none transition-all" />
            </div>
            <button type="submit" disabled={authLoading} className="w-full bg-[#0F4C36] text-white font-medium py-3 rounded-xl hover:bg-[#0a3626] transition-colors mt-2">
              {authLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <button onClick={bypassLoginForDev} className="mt-6 w-full text-center text-xs text-gray-400 hover:text-gray-600 underline">Bypass for testing</button>
        </div>
        <AnimatePresence>{toast.show && <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={`fixed top-5 right-5 px-6 py-3 rounded-xl shadow-lg font-medium text-white ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>{toast.msg}</motion.div>}</AnimatePresence>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F9FAFC] font-sans text-gray-900">
      <AnimatePresence>
        {toast.show && <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className={`fixed top-5 right-5 z-[9999] px-6 py-3 rounded-xl shadow-lg font-medium text-white ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>{toast.msg}</motion.div>}
      </AnimatePresence>

      <aside className={`w-64 bg-[#0F4C36] border-r border-[#0a3626] flex flex-col transition-all z-40 fixed lg:relative h-full ${isSidebarOpen ? 'left-0' : '-left-64 lg:left-0'} shadow-xl`}>
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Leaf className="text-white" size={24} />
            <h1 className="text-2xl font-serif font-bold text-white tracking-wide">RENEW</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white"><X size={20}/></button>
        </div>
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {[ 
            { name: 'Dashboard', icon: <BarChart3 size={20}/> }, 
            { name: 'Analytics', icon: <TrendingUp size={20}/> }, 
            { name: 'Orders', icon: <ShoppingCart size={20}/> }, 
            { name: 'Add Manual Order', icon: <PlusCircle size={20}/> }, 
            { name: 'Products', icon: <Package size={20}/> }, 
            { name: 'Web Banners', icon: <ImageIcon size={20}/> }, 
            { name: 'Manage Staff', icon: <Users size={20}/> }, 
            { name: 'Settings', icon: <Settings size={20}/> } 
          ].map(tab => (
            <button 
              key={tab.name} 
              onClick={() => { setActiveTab(tab.name); if(window.innerWidth < 1024) setIsSidebarOpen(false); }} 
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                activeTab === tab.name 
                ? 'bg-[#0a3626] text-white border-l-4 border-yellow-500 shadow-inner' 
                : 'text-white/70 hover:bg-white/5 hover:text-white border-l-4 border-transparent'
              }`}
            >
              {tab.icon} {tab.name}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-red-300 hover:bg-red-500/10 hover:text-red-200 rounded-xl text-sm font-medium transition-colors">
            <LogOut size={20}/> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="bg-white border-b border-gray-100 h-20 flex items-center justify-between px-8 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-gray-600"><Menu size={24}/></button>
            <h2 className="text-xl font-bold text-gray-800">{activeTab}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100">
               <Clock size={16} className="text-[#0F4C36]" />
               <span className="text-sm font-medium text-gray-600">{currentDateTime}</span>
            </div>
            <div className="w-10 h-10 bg-[#0F4C36] text-white rounded-full flex items-center justify-center font-bold shadow-sm">
              AD
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          
          {activeTab === 'Dashboard' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* 1. Total Revenue */}
                <div className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sm font-medium text-gray-500">Total Revenue (Delivered)</p>
                    <DollarSign size={20} className="text-[#0F4C36]"/>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">PKR {totalSales.toLocaleString()}</h3>
                </div>

                {/* 2. Bank / Online */}
                <div className="bg-blue-50 p-6 rounded-[1.5rem] border border-blue-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sm font-medium text-blue-700">Bank / Online (Received)</p>
                  </div>
                  <h3 className="text-3xl font-bold text-blue-900">PKR {onlineSales.toLocaleString()}</h3>
                </div>

                {/* 3. COD */}
                <div className="bg-green-50 p-6 rounded-[1.5rem] border border-green-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sm font-medium text-green-700">COD (Received)</p>
                  </div>
                  <h3 className="text-3xl font-bold text-green-900">PKR {codSales.toLocaleString()}</h3>
                </div>

                {/* 4. Total Orders */}
                <div className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sm font-medium text-gray-500">Total Orders</p>
                    <ShoppingCart size={20} className="text-[#0F4C36]"/>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">{orders.length}</h3>
                </div>

                {/* 5. Pending Actions */}
                <div className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sm font-medium text-gray-500">Pending Actions</p>
                    <Clock size={20} className="text-yellow-500"/>
                  </div>
                  <h3 className="text-3xl font-bold text-yellow-600">{pendingCount}</h3>
                </div>

                {/* 6. Low Stock */}
                <div className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-sm">
                   <div className="flex justify-between items-start mb-2">
                    <p className="text-sm font-medium text-gray-500">Low Stock Items</p>
                    <AlertTriangle size={20} className="text-red-500"/>
                  </div>
                  <h3 className="text-3xl font-bold text-red-600">{lowStockCount}</h3>
                </div>

              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-gray-800">Recent Orders</h3>
                    <button onClick={()=>setActiveTab('Orders')} className="text-sm font-medium text-[#0F4C36] hover:underline">View All</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 text-gray-500">
                        <tr><th className="p-5 font-medium">Order ID</th><th className="p-5 font-medium">Customer</th><th className="p-5 font-medium">Amount</th><th className="p-5 font-medium">Status</th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {orders.slice(0, 5).map(o => (
                          <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="p-5 font-bold text-gray-900">{o.id}</td>
                            <td className="p-5 text-gray-600">{o.customer_name}</td>
                            <td className="p-5 font-bold text-gray-900">PKR {o.total_amount.toLocaleString()}</td>
                            <td className="p-5"><span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(o.status)}`}>{o.status}</span></td>
                          </tr>
                        ))}
                        {orders.length===0 && <tr><td colSpan={4} className="p-6 text-center text-gray-400">No Orders Yet</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100"><h3 className="font-bold text-lg text-gray-800 flex items-center gap-2"><PackageMinus size={20} className="text-[#0F4C36]"/> Inventory Alerts</h3></div>
                  <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
                    {products.filter(p => Number(p.stock) < 10).map(p => (
                      <div key={p.id} className="flex justify-between items-center bg-red-50/50 p-3 rounded-xl border border-red-100">
                        <div><p className="font-bold text-sm text-gray-900 line-clamp-1">{p.name}</p><p className="text-[10px] uppercase text-red-500 font-bold tracking-wider mt-1">Low Stock</p></div>
                        <div className="text-xl font-bold text-red-600 bg-white w-10 h-10 flex items-center justify-center rounded-lg shadow-sm">{p.stock}</div>
                      </div>
                    ))}
                    {products.filter(p => Number(p.stock) < 10).length === 0 && <p className="text-center text-green-600 font-medium p-4 bg-green-50 rounded-xl border border-green-100">Stock levels are healthy!</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Analytics' && (
            <div className="max-w-7xl mx-auto space-y-6">
               <div className="bg-[#0F4C36] rounded-[1.5rem] p-8 text-white flex flex-col md:flex-row justify-between items-center shadow-lg">
                 <div>
                   <h2 className="text-2xl font-bold mb-2">Store Performance Overview</h2>
                   <p className="text-green-100/80 text-sm">Key metrics based on all 'Delivered' orders.</p>
                 </div>
                 <div className="mt-6 md:mt-0 bg-white/10 p-4 rounded-xl border border-white/20 text-center">
                   <p className="text-xs uppercase tracking-widest font-bold text-yellow-400 mb-1">Total Products Sold</p>
                   <p className="text-3xl font-bold">{totalProductsSold}</p>
                 </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-6">
                    <h3 className="font-bold text-lg text-gray-800 mb-6">Top Selling Products</h3>
                    <div className="space-y-4">
                      {products.slice(0,5).map((p, i) => (
                        <div key={p.id} className="flex items-center gap-4 border-b border-gray-50 pb-4">
                          <div className="text-xl font-bold text-gray-300 w-6">#{i+1}</div>
                          <img src={p.images?.[0]} className="w-12 h-12 rounded-lg object-cover bg-gray-50" alt=""/>
                          <div className="flex-1"><h4 className="font-bold text-sm text-gray-900">{p.name}</h4><p className="text-xs text-gray-500">PKR {p.price}</p></div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-6 flex flex-col justify-center items-center text-center">
                    <TrendingUp size={48} className="text-gray-300 mb-4" />
                    <h3 className="font-bold text-lg text-gray-900 mb-2">Detailed Analytics Locked</h3>
                    <p className="text-gray-500 text-sm max-w-sm mb-6">Connect a charting library like Chart.js or Recharts to visualize monthly sales trends and customer demographics.</p>
                    <button className="px-6 py-2 bg-gray-100 text-gray-600 rounded-xl font-medium text-sm">Integration Needed</button>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'Orders' && (
            <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-8rem)]">
              <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder="Search orders..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full border border-gray-200 rounded-xl pl-12 pr-4 py-2.5 text-sm outline-none focus:border-[#0F4C36] transition-colors bg-gray-50 focus:bg-white" />
                </div>
                <div className="flex gap-3">
                  <button onClick={generatePDFTable} className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 flex items-center gap-2 transition-colors"><FileText size={18}/> PDF</button>
                  <button onClick={exportToExcel} className="bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 flex items-center gap-2 transition-colors"><Download size={18}/> Excel</button>
                </div>
              </div>

              <div className="overflow-auto flex-1">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50 sticky top-0 border-b border-gray-100 z-10">
                    <tr>
                      <th className="p-5 font-medium text-gray-500">Order Ref</th>
                      <th className="p-5 font-medium text-gray-500">Customer</th>
                      <th className="p-5 font-medium text-gray-500">Items</th>
                      <th className="p-5 font-medium text-gray-500">Total (PKR)</th>
                      <th className="p-5 font-medium text-gray-500">Status</th>
                      <th className="p-5 font-medium text-gray-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredOrders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50/50">
                        <td className="p-5"><p className="font-bold text-gray-900">{order.id}</p><p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">{new Date(order.created_at).toLocaleDateString()}</p></td>
                        <td className="p-5"><p className="font-medium text-gray-800">{order.customer_name}</p><p className="text-xs text-gray-500 mt-1">{order.customer_mobile}</p></td>
                        <td className="p-5"><div className="text-sm text-gray-600 max-w-[200px] truncate">{order.order_items?.map((i:any)=>`${i.product_name} (x${i.quantity})`).join(', ') || 'No Items'}</div></td>
                        <td className="p-5 font-bold text-gray-900">{order.total_amount.toLocaleString()}</td>
                        <td className="p-5">
                          <div className="flex items-center gap-2">
                            <select value={pendingUpdates[order.id] || order.status} onChange={(e) => setPendingUpdates({...pendingUpdates, [order.id]: e.target.value})} className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-bold outline-none focus:border-[#0F4C36] bg-white cursor-pointer">
                              <option value="Pending">Pending</option><option value="Dispatched">Dispatched</option><option value="Delivered">Delivered</option><option value="Returned">Returned</option><option value="Cancelled">Cancelled</option>
                            </select>
                            {pendingUpdates[order.id] && pendingUpdates[order.id] !== order.status && (
                              <button onClick={() => saveOrderStatus(order.id)} className="bg-[#0F4C36] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#0a3626]">Save</button>
                            )}
                          </div>
                        </td>
                        <td className="p-5 text-right flex justify-end gap-2">
                          <button onClick={() => downloadOrderSlip(order, 'view')} className="text-gray-500 hover:text-[#0F4C36] bg-gray-50 hover:bg-green-50 p-2 rounded-lg transition-colors"><Eye size={16}/></button>
                          <button onClick={() => downloadOrderSlip(order, 'download')} className="text-gray-500 hover:text-[#0F4C36] bg-gray-50 hover:bg-green-50 p-2 rounded-lg transition-colors"><Download size={16}/></button>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-gray-500">No orders found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Add Manual Order' && (
            <div className="max-w-4xl mx-auto bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-8 md:p-10">
              <h3 className="text-2xl font-bold mb-8 text-gray-800">Create Manual Order</h3>
              <form onSubmit={handleCreateManualOrder} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label><input type="text" value={manualOrder.customerName} onChange={e => setManualOrder({...manualOrder, customerName: e.target.value})} required className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] transition-colors bg-gray-50 focus:bg-white" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label><input type="text" value={manualOrder.mobile} onChange={e => setManualOrder({...manualOrder, mobile: e.target.value})} required className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] transition-colors bg-gray-50 focus:bg-white" /></div>
                </div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Shipping Address</label><textarea value={manualOrder.address} onChange={e => setManualOrder({...manualOrder, address: e.target.value})} required className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] transition-colors bg-gray-50 focus:bg-white h-28 resize-none" /></div>
                
                {/* Product & Payment Dropdowns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#F8F9F5] p-6 rounded-2xl border border-gray-100">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-[#0F4C36] mb-2">Select Product</label>
                    <select value={manualOrder.productId} onChange={e => setManualOrder({...manualOrder, productId: e.target.value})} required className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-white text-gray-900 font-medium">
                      <option value="">-- Choose Product --</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} - PKR {p.price.toLocaleString()}</option>)}
                    </select>
                  </div>
                  <div><label className="block text-sm font-medium text-[#0F4C36] mb-2">Quantity</label><input type="number" min="1" value={manualOrder.qty} onChange={e => setManualOrder({...manualOrder, qty: Number(e.target.value)})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] text-center bg-white" /></div>
                  
                  {/* Payment Method Selected */}
                  <div className="md:col-span-3 pt-2">
                    <label className="block text-sm font-medium text-[#0F4C36] mb-2">Payment Method</label>
                    <select 
                      value={manualOrder.paymentMethod} 
                      onChange={e => setManualOrder({...manualOrder, paymentMethod: e.target.value})} 
                      className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-white"
                    >
                      <option value="COD">Cash on Delivery (COD)</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Easypaisa">Easypaisa</option>
                      <option value="JazzCash">JazzCash</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="w-full bg-[#0F4C36] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#0a3626] transition-colors shadow-md">Place Order</button>
              </form>
            </div>
          )}

          {activeTab === 'Products' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-1 bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-6 md:p-8 h-max">
                <h3 className="text-xl font-bold mb-6 text-gray-800">Add Product</h3>
                <div className="space-y-5">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label><input type="text" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-gray-50 focus:bg-white"/></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Description</label><textarea value={productForm.desc} onChange={e => setProductForm({...productForm, desc: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] h-24 resize-none bg-gray-50 focus:bg-white"/></div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-bold text-[#0F4C36] mb-2">Sale Price (PKR)</label><input type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full border-2 border-green-100 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-white font-bold text-[#0F4C36]" placeholder="e.g. 2500"/></div>
                    <div><label className="block text-sm font-medium text-gray-500 mb-2">Old Price (Optional)</label><input type="number" value={productForm.oldPrice} onChange={e => setProductForm({...productForm, oldPrice: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-gray-400 bg-gray-50 focus:bg-white" placeholder="Crossed Out"/></div>
                  </div>
                  
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Total Stock</label><input type="number" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-gray-50 focus:bg-white"/></div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
                    <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:bg-gray-50 transition-colors bg-gray-50/50">{productImageFile ? <p className="text-sm font-medium text-center px-4 text-[#0F4C36]">{productImageFile.name}</p> : <div className="text-center text-gray-500"><UploadCloud className="mx-auto mb-2 text-gray-400" size={28}/><p className="text-sm">Click to upload</p></div>}<input type="file" className="hidden" accept="image/*" onChange={(e) => setProductImageFile(e.target.files?.[0] || null)} /></label>
                  </div>
                  <button onClick={addProduct} className="w-full bg-[#0F4C36] text-white py-3.5 rounded-xl font-bold hover:bg-[#0a3626] transition-colors mt-2">Save Product</button>
                </div>
              </div>

              <div className="xl:col-span-2 bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-6 md:p-8">
                <h3 className="text-xl font-bold mb-6 text-gray-800">Product List</h3>
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                  {products.map(p => (
                    <div key={p.id} className="flex items-center justify-between border border-gray-100 p-4 rounded-2xl hover:shadow-md transition-shadow bg-gray-50/30">
                      <div className="flex items-center gap-5">
                        <div className="w-20 h-20 bg-white rounded-xl overflow-hidden flex items-center justify-center border border-gray-100 p-1">
                          {p.images?.[0] ? <img src={p.images[0]} className="w-full h-full object-contain mix-blend-multiply" alt={p.name}/> : <ImageIcon className="text-gray-300" size={32}/>}
                        </div>
                        <div>
                          <p className="font-bold text-lg text-gray-900 leading-tight">{p.name}</p>
                          <div className="flex items-center gap-3 mt-1">
                             <p className="text-[#0F4C36] font-bold text-sm">PKR {p.price.toLocaleString()}</p>
                             {p.old_price && <p className="text-gray-400 text-xs line-through">PKR {p.old_price.toLocaleString()}</p>}
                             <p className="text-xs text-gray-500 ml-2 border-l border-gray-200 pl-3">Stock: <span className={Number(p.stock) < 10 ? 'text-red-500 font-bold bg-red-50 px-2 py-0.5 rounded' : 'font-medium text-gray-700'}>{p.stock}</span></p>
                          </div>
                        </div>
                      </div>
                      <button onClick={() => deleteProduct(p.id)} className="text-red-400 hover:bg-red-50 hover:text-red-600 p-3 rounded-xl transition-colors"><Trash2 size={20}/></button>
                    </div>
                  ))}
                  {products.length === 0 && <div className="text-center text-gray-400 py-20 border-2 border-dashed border-gray-100 rounded-2xl"><Package size={48} className="mx-auto mb-4 opacity-50"/>No products added yet.</div>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Web Banners' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-8 h-max">
                <h3 className="text-xl font-bold mb-6 text-gray-800">Upload Slide Banner</h3>
                <div className="space-y-5">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Main Heading</label><input type="text" value={slideForm.title} onChange={e => setSlideForm({...slideForm, title: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-gray-50 focus:bg-white transition-colors" placeholder="e.g. Refresh Your Beauty"/></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Subtext / Paragraph</label><input type="text" value={slideForm.subtitle} onChange={e => setSlideForm({...slideForm, subtitle: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-gray-50 focus:bg-white transition-colors" placeholder="e.g. 100% Organic Products"/></div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Banner Image (Transparent PNG recommended)</label>
                    <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:bg-gray-50 bg-gray-50/50 transition-colors">{slideImageFile ? <p className="text-sm font-medium px-4 text-[#0F4C36]">{slideImageFile.name}</p> : <div className="text-center text-gray-500"><UploadCloud className="mx-auto mb-2 text-gray-400" size={32}/><p className="text-sm">Click to upload image</p></div>}<input type="file" className="hidden" accept="image/*" onChange={(e) => setSlideImageFile(e.target.files?.[0] || null)} /></label>
                  </div>
                  <button onClick={addSlide} className="w-full bg-[#0F4C36] text-white py-3.5 rounded-xl font-bold hover:bg-[#0a3626] transition-colors mt-2">Publish Banner to Home Page</button>
                </div>
              </div>
              
              <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-8">
                <h3 className="text-xl font-bold mb-6 text-gray-800">Active Banners</h3>
                <div className="space-y-6">
                  {slides.map(slide => (
                    <div key={slide.id} className="relative rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 group shadow-sm flex items-center p-4 gap-4">
                      <div className="w-24 h-24 bg-white rounded-lg p-2 shrink-0 border border-gray-100"><img src={slide.image_url} className="w-full h-full object-contain mix-blend-multiply" alt="slide"/></div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 leading-tight">{slide.title}</h4>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{slide.subtitle}</p>
                      </div>
                      <button onClick={() => deleteSlide(slide.id)} className="bg-red-50 text-red-500 p-2.5 rounded-xl hover:bg-red-500 hover:text-white transition-colors shrink-0"><Trash2 size={18}/></button>
                    </div>
                  ))}
                  {slides.length === 0 && <p className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-100 rounded-2xl">No banners running.</p>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Manage Staff' && (
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-8">
                <h3 className="text-xl font-bold mb-6 text-gray-800">Add Staff Account</h3>
                <form onSubmit={handleStaffCreation} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label><input type="text" value={userForm.fullName} onChange={e=>setUserForm({...userForm, fullName:e.target.value})} required className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-gray-50 focus:bg-white" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label><input type="email" value={userForm.email} onChange={e=>setUserForm({...userForm, email:e.target.value})} required className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-gray-50 focus:bg-white" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Password</label><input type="password" value={userForm.password} onChange={e=>setUserForm({...userForm, password:e.target.value})} required className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-gray-50 focus:bg-white" /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Assign Role</label><select value={userForm.role} onChange={e=>setUserForm({...userForm, role:e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:border-[#0F4C36] bg-white"><option>Staff</option><option>Admin</option></select></div>
                  <div className="md:col-span-2 pt-2"><button type="submit" className="bg-[#0F4C36] text-white px-8 py-3.5 rounded-xl font-bold hover:bg-[#0a3626] transition-colors">Create Account</button></div>
                </form>
              </div>
              <div className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-8">
                <h3 className="text-xl font-bold mb-6 text-gray-800">Staff Directory</h3>
                <div className="space-y-4">
                  {staffList.map((staff) => (
                    <div key={staff.id} className="flex justify-between items-center p-5 border border-gray-100 rounded-2xl bg-gray-50 hover:bg-white transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#0F4C36] text-white rounded-full flex items-center justify-center font-bold text-lg">{staff.name?.charAt(0) || 'U'}</div>
                        <div><p className="font-bold text-gray-900 text-lg">{staff.name}</p><p className="text-sm text-gray-500 mt-1">{staff.email}</p></div>
                      </div>
                      <div className="flex items-center gap-5"><span className="bg-green-100 text-green-800 px-4 py-1.5 text-[10px] uppercase tracking-widest font-bold rounded-full">{staff.role}</span><button onClick={() => deleteStaff(staff.id)} className="text-red-400 hover:bg-red-50 hover:text-red-600 p-2.5 rounded-xl transition-colors"><Trash2 size={20}/></button></div>
                    </div>
                  ))}
                  {staffList.length === 0 && <p className="text-gray-400 py-10 text-center border-2 border-dashed border-gray-100 rounded-2xl">No extra staff accounts created. Check Supabase RLS.</p>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Settings' && (
            <div className="max-w-4xl mx-auto bg-white rounded-[1.5rem] border border-gray-100 shadow-sm p-10">
              <h3 className="text-2xl font-bold mb-8 text-gray-800">Store Rules & Settings</h3>
              <div className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50/50 p-8 rounded-3xl border border-gray-100">
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-3">Standard Delivery Charge (PKR)</label>
                    <input type="number" value={deliverySettings.charge} onChange={(e) => setDeliverySettings({...deliverySettings, charge: Number(e.target.value)})} className="w-full border border-gray-200 p-4 rounded-xl outline-none focus:border-[#0F4C36] text-lg font-bold bg-white text-gray-900" />
                    <p className="text-xs text-gray-500 mt-2">Applies to orders below the free threshold.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#0F4C36] mb-3">Free Delivery Threshold (PKR)</label>
                    <input type="number" value={deliverySettings.freeThreshold} onChange={(e) => setDeliverySettings({...deliverySettings, freeThreshold: Number(e.target.value)})} className="w-full border-2 border-green-100 p-4 rounded-xl outline-none focus:border-[#0F4C36] text-lg font-bold bg-white text-[#0F4C36]" placeholder="e.g. 3000" />
                    <p className="text-xs text-gray-500 mt-2">Orders above this amount get Free Shipping.</p>
                  </div>
                </div>

                <button onClick={handleSaveSettings} className="w-full bg-[#0F4C36] text-white px-6 py-4 rounded-xl font-bold text-lg hover:bg-[#0a3626] transition-colors shadow-lg flex justify-center items-center gap-2">
                  <Save size={20}/> Save Settings
                </button>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}