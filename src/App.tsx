import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  MapPin,
  Heart,
  Bot,
  User as UserIcon,
  LogIn,
  LogOut,
  Bell,
  MessageSquare,
  ClipboardList,
  ShieldCheck,
  Star,
  Navigation,
  Pill,
  Wrench,
  Smartphone,
  BookOpen,
  Settings,
  ShoppingBag,
  PlusCircle,
  Clock,
  ThumbsUp,
  AlertCircle,
  Laptop
} from 'lucide-react';

import { User, Store, Product, Category, ProductRequest, Notification } from './types';
import LanguageToggle from './components/LanguageToggle';
import InteractiveMap from './components/InteractiveMap';
import AISearch from './components/AISearch';
import AIChatbot from './components/AIChatbot';
import MerchantDashboardPanel from './components/MerchantDashboardPanel';
import AdminDashboardPanel from './components/AdminDashboardPanel';
import AuthModal from './components/AuthModal';
import ProductSpecCard from './components/ProductSpecCard';
// @ts-ignore
import elantraBrakePadsImg from './assets/images/elantra_brake_pads_1781172525949.png';

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<'ar' | 'en'>('ar');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Tab states
  const [currentTab, setCurrentTab] = useState<'search' | 'requests' | 'merchant' | 'admin' | 'favorites'>('search');
  
  // Data catalogue states
  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [showSpecSheet, setShowSpecSheet] = useState<Record<string, boolean>>({});
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<any[] | null>(null);
  const [aiExplanation, setAiExplanation] = useState('');
  const [searchMethod, setSearchMethod] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  // Auth modal overlay
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Review submission state
  const [reviewingProdId, setReviewingProdId] = useState<string | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  // Product request creation state
  const [showRequestCreator, setShowRequestCreator] = useState(false);
  const [reqItemNameAr, setReqItemNameAr] = useState('');
  const [reqCity, setReqCity] = useState('دمشق');
  const [reqDesc, setReqDesc] = useState('');

  const isAr = currentLanguage === 'ar';

  // Load baseline values on launch
  const loadBaselineData = async () => {
    try {
      const [pRes, sRes, cRes, rRes] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/stores').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/requests').then(r => r.json())
      ]);

      setProducts(pRes);
      setStores(sRes);
      setCategories(cRes);
      setRequests(rRes);

      // Centered coordinate defaults
      if (sRes.length > 0 && !selectedStore) {
        setSelectedStore(sRes[0]);
      }
    } catch (e) {
      console.error('Error fetching baseline', e);
    }
  };

  useEffect(() => {
    loadBaselineData();
  }, []);

  // Fetch contextual user updates (Favorites, Notifications)
  const loadUserContext = async (usr: User) => {
    try {
      const [favRes, notifRes] = await Promise.all([
        fetch(`/api/favorites/${usr.id}`).then(r => r.json()),
        fetch(`/api/notifications/${usr.id}`).then(r => r.json())
      ]);
      setFavorites(favRes);
      setNotifications(notifRes);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadUserContext(currentUser);
    } else {
      setFavorites([]);
      setNotifications([]);
    }
  }, [currentUser]);

  const handleAuthSuccess = (usr: User) => {
    setCurrentUser(usr);
    setShowAuthModal(false);
    
    // Auto navigation depending on roles
    if (usr.role === 'merchant') {
      setCurrentTab('merchant');
    } else if (usr.role === 'admin') {
      setCurrentTab('admin');
    } else {
      setCurrentTab('search');
    }
  };

  // Perform natural language smart search
  const handleAISearch = async (query: string) => {
    setSearchQuery(query);
    setSearchLoading(true);
    setSelectedCategory(null); // clear category filters on natural text queries
    
    try {
      const response = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, userId: currentUser?.id })
      });
      const data = await response.json();
      
      setSearchResults(data.results || []);
      setAiExplanation(data.aiExplanation || '');
      setSearchMethod(data.method || '');
      
      // Select the first store that matched to display on map immediately
      if (data.results && data.results.length > 0) {
        const firstMatchProduct = data.results[0];
        if (firstMatchProduct.stocks && firstMatchProduct.stocks.length > 0) {
          const matchedStore = stores.find(s => s.id === firstMatchProduct.stocks[0].storeId);
          if (matchedStore) setSelectedStore(matchedStore);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleCategoryFilter = (catId: string) => {
    setSelectedCategory(catId === selectedCategory ? null : catId);
    setSearchQuery('');
    setSearchResults(null); // Return to default product catalog listing
    setAiExplanation('');
  };

  // Toggle user favorites
  const handleToggleFavorite = async (productId: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    try {
      const response = await fetch('/api/favorites/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, productId })
      });
      const data = await response.json();
      if (data.success) {
        setFavorites(data.favorites);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submitting buyer ratings
  const handleSubmitReview = async (productId: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    try {
      const matchedProd = products.find(p => p.id === productId);
      const storeId = matchedProd?.stocks?.[0]?.storeId;

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          storeId,
          userId: currentUser.id,
          userName: currentUser.fullName,
          rating: reviewRating,
          comment: reviewComment
        })
      });

      if (response.ok) {
        setReviewingProdId(null);
        setReviewComment('');
        loadBaselineData(); // Reload stats & scores
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submitting product inquiry tickets
  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.fullName,
          itemNameAr: reqItemNameAr,
          city: reqCity,
          description: reqDesc
        })
      });

      if (response.ok) {
        setReqItemNameAr('');
        setReqDesc('');
        setShowRequestCreator(false);
        loadBaselineData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Extract Lucide Icon based on identifier
  const getCategoryIcon = (icon: string) => {
    switch (icon) {
      case 'Pill': return <Pill className="h-4.5 w-4.5" />;
      case 'Wrench': return <Wrench className="h-4.5 w-4.5" />;
      case 'Smartphone': return <Smartphone className="h-4.5 w-4.5" />;
      case 'BookOpen': return <BookOpen className="h-4.5 w-4.5" />;
      case 'Settings': return <Settings className="h-4.5 w-4.5" />;
      default: return <ShoppingBag className="h-4.5 w-4.5" />;
    }
  };

  // Choose products depending on filters
  let displayedProducts = searchResults !== null ? searchResults : products;

  if (selectedCategory) {
    displayedProducts = displayedProducts.filter(p => p.categoryId === selectedCategory);
  }

  // Filter products for Favorite tab
  const favoriteProducts = products.filter(p => favorites.includes(p.id));

  return (
    <div
      id="root-viewport-wrapper"
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#0A0A0B] text-zinc-100 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-400 pb-16"
    >
      
      {/* Dynamic Background decor lines */}
      <div className="absolute top-0 inset-x-0 h-[450px] bg-gradient-to-b from-emerald-950/10 via-[#0A0A0B]/0 to-transparent pointer-events-none select-none" />

      {/* Primary Top Header */}
      <header className="sticky top-0 z-40 bg-[#0F1115]/90 backdrop-blur-md border-b border-white/[0.06] shadow-xl">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo / Syrian Name */}
          <div className="flex items-center gap-3">
            <div className="bg-[#1A1D23] border border-white/[0.08] p-2 rounded-xl shadow-lg">
              <Sparkles className="h-5 w-5 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg lg:text-xl font-display font-bold tracking-tight text-white">
                  وين؟ <span className="text-emerald-400 font-medium text-xs font-mono">Wayn?</span>
                </span>
                <span className="text-[9px] bg-red-600 text-white font-bold px-1.5 py-0.5 rounded tracking-wide">SYR</span>
              </div>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                {isAr ? 'بحث السلع الذكي في سوريا' : 'Syria AI Search Engine'}
              </p>
            </div>
          </div>

          {/* Navigation Tabs (RTL supportive spacing) */}
          <nav className="hidden md:flex items-center gap-1.5 text-sm font-semibold">
            <button
              onClick={() => setCurrentTab('search')}
              className={`px-3.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                currentTab === 'search' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-bold' 
                  : 'border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.02]'
              }`}
            >
              {isAr ? 'البحث الذكي والخريطة' : 'AI Search & Map'}
            </button>
            <button
              onClick={() => setCurrentTab('requests')}
              className={`px-3.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                currentTab === 'requests' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-bold' 
                  : 'border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.02]'
              }`}
            >
              {isAr ? 'طلبات المنتجات السريعة' : 'Client Requests Board'}
            </button>
            {favorites.length > 0 && (
              <button
                onClick={() => setCurrentTab('favorites')}
                className={`px-3.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  currentTab === 'favorites' 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-bold' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.02]'
                }`}
              >
                {isAr ? 'مفضلتي' : 'Starred'}
              </button>
            )}
            
            {/* Merchant Dashboard accessor */}
            {currentUser?.role === 'merchant' && (
              <button
                onClick={() => setCurrentTab('merchant')}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer border ${
                  currentTab === 'merchant' 
                    ? 'bg-emerald-500 border-transparent text-black font-bold' 
                    : 'border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                {isAr ? 'لوحة التاجر' : 'Merchant Panel'}
              </button>
            )}

            {/* Admin Dashboard accessor */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setCurrentTab('admin')}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer border ${
                  currentTab === 'admin' 
                    ? 'bg-emerald-500 border-transparent text-black font-bold' 
                    : 'border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                {isAr ? 'لوحة المشرف' : 'Admin Hub'}
              </button>
            )}
          </nav>

          {/* User controls (Language, Auth profiles) */}
          <div className="flex items-center gap-3">
            <LanguageToggle currentLanguage={currentLanguage} onToggle={setCurrentLanguage} />
            
            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-zinc-200">{currentUser.fullName}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">@{currentUser.username}</span>
                </div>
                <div className="bg-[#1A1D23] p-2 border border-white/[0.08] rounded-xl flex items-center justify-center text-emerald-400">
                  <UserIcon className="h-4 w-4" />
                </div>
                <button
                  onClick={() => setCurrentUser(null)}
                  className="p-2 hover:bg-red-950/20 hover:text-red-400 rounded-lg text-zinc-400 transition"
                  title={isAr ? 'تسجيل الخروج' : 'Log out'}
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-lg shadow-emerald-500/10 whitespace-nowrap"
              >
                <LogIn className="h-4 w-4" />
                <span>{isAr ? 'ابدأ كتاجر / زبون' : 'Merchant / Guest Sign In'}</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* Responsive tabs selector for mobile screens */}
      <div className="md:hidden border-b border-white/[0.06] bg-[#0F1115] flex font-semibold text-xs py-2 px-1">
        <button
          onClick={() => setCurrentTab('search')}
          className={`flex-1 text-center py-2 transition ${currentTab === 'search' ? 'text-emerald-400 font-bold' : 'text-zinc-400'}`}
        >
          {isAr ? 'البحث والخريطة' : 'Search & Map'}
        </button>
        <button
          onClick={() => setCurrentTab('requests')}
          className={`flex-1 text-center py-2 transition ${currentTab === 'requests' ? 'text-emerald-400 font-bold' : 'text-zinc-400'}`}
        >
          {isAr ? 'طلبات المنتجات' : 'Requests'}
        </button>
        {currentUser?.role === 'merchant' && (
          <button
            onClick={() => setCurrentTab('merchant')}
            className={`flex-1 text-center py-2 transition ${currentTab === 'merchant' ? 'text-emerald-400 font-bold bg-emerald-500/10' : 'text-zinc-400'}`}
          >
            {isAr ? 'لوحة التاجر' : 'Merchant'}
          </button>
        )}
        {currentUser?.role === 'admin' && (
          <button
            onClick={() => setCurrentTab('admin')}
            className={`flex-1 text-center py-2 transition ${currentTab === 'admin' ? 'text-emerald-400 font-bold bg-emerald-500/10' : 'text-zinc-400'}`}
          >
            {isAr ? 'المشرف' : 'Admin'}
          </button>
        )}
      </div>

      {/* Main Container Stage */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Auth modal drawer overlay */}
        {showAuthModal && (
          <div className="fixed inset-0 z-50 bg-[#0A0A0B]/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="relative w-full max-w-md">
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 left-4 text-zinc-400 hover:text-white p-1 rounded-full hover:bg-white/[0.04] transition z-10"
              >
                ✕
              </button>
              <AuthModal onSuccess={handleAuthSuccess} language={currentLanguage} />
            </div>
          </div>
        )}

        {/* -------------------- TAB 1: SMART AI SEARCH & DIRECTORY MAP -------------------- */}
        {currentTab === 'search' && (
          <div className="space-y-6">
            
            {/* AISearch Widget input */}
            <AISearch onSearch={handleAISearch} isLoading={searchLoading} language={currentLanguage} />

            {/* Category horizontal filters */}
            <div>
              <p className="text-xs text-zinc-500 text-right md:text-right mb-2 font-semibold font-display">
                {isAr ? 'تصفية المنتجات حسب التصنيف الأصلي:' : 'Filter listings by local category:'}
              </p>
              <div className="flex flex-wrap gap-2 justify-start md:justify-end">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                     <button
                      key={cat.id}
                      onClick={() => handleCategoryFilter(cat.id)}
                      className={`px-4 py-2 text-xs rounded-xl border font-semibold flex items-center gap-1.5 transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500 border-transparent text-black font-bold shadow-lg shadow-emerald-500/10'
                          : 'bg-[#0F1115] border-white/[0.06] text-zinc-300 hover:border-white/[0.12] hover:text-white'
                      }`}
                    >
                      {getCategoryIcon(cat.icon)}
                      <span>{isAr ? cat.nameAr : cat.nameEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Explanation Banner */}
            {aiExplanation && (
              <div className="bg-[#0F1115] border border-emerald-500/10 p-5 rounded-2xl flex items-start gap-4 flex-row-reverse text-right shadow-lg">
                <div className="bg-emerald-500/10 p-2.5 text-emerald-400 rounded-xl border border-emerald-500/20 shrink-0">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase">Engine: {searchMethod}</span>
                    <span className="text-xs text-emerald-400 font-bold font-display">{isAr ? 'تحليل ذكي فوري' : 'AI Explanation'}</span>
                  </div>
                  <p className="text-xs text-zinc-200 font-medium leading-relaxed">
                    {aiExplanation}
                  </p>
                </div>
              </div>
            )}

            {/* Interactive map display */}
            <div className="mt-2">
              <InteractiveMap
                stores={stores}
                selectedStore={selectedStore}
                onSelectStore={setSelectedStore}
                language={currentLanguage}
              />
            </div>

            {/* Products grid and directory */}
            <div className="space-y-4">
              <h3 className="text-sm font-extrabold text-zinc-400 tracking-wider text-right uppercase border-b border-white/[0.06] pb-2 font-display">
                {isAr ? 'السلع المتوفرة بدمشق والمحافظات السورية' : 'Available Local Stock Items'}
              </h3>

              {displayedProducts.length === 0 ? (
                <div className="bg-[#0F1115] p-12 text-center text-zinc-500 rounded-2xl border border-white/[0.06] text-xs text-right">
                  {isAr ? 'لم يتم العثور على سلع مطابقة لبحثك في الخريطة.' : 'No items matched your search filters.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {displayedProducts.map((p) => (
                    <div key={p.id} className="bg-[#0F1115] border border-white/[0.06] rounded-2xl overflow-hidden p-4 space-y-4 flex flex-col justify-between hover:border-emerald-500/20 transition-all duration-300 shadow-xl">
                      
                      {/* Product header & picture */}
                      <div className="space-y-3">
                        <div className="h-40 rounded-xl overflow-hidden relative border border-white/[0.04] bg-[#1A1D23] flex items-center justify-center">
                          {!(imageErrors[p.id] || showSpecSheet[p.id]) ? (
                            <img
                              src={p.id === 'prod-brake-elantra' ? elantraBrakePadsImg : (p.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400')}
                              alt={p.nameAr}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                              onError={() => setImageErrors(prev => ({ ...prev, [p.id]: true }))}
                            />
                          ) : (
                            <ProductSpecCard product={p} isAr={isAr} />
                          )}

                          {/* Top-right Heart Button */}
                          <button
                            onClick={() => handleToggleFavorite(p.id)}
                            className="absolute top-2.5 right-2.5 z-10 p-2 bg-[#0A0A0B]/80 hover:bg-[#0A0A0B] text-zinc-400 hover:text-rose-500 rounded-full transition duration-300 border border-white/[0.04]"
                          >
                            <Heart className={`h-4 w-4 ${favorites.includes(p.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                          </button>

                          {/* Bottom-left/right Specification Blueprint Toggle */}
                          {!imageErrors[p.id] && (
                            <button
                              onClick={() => setShowSpecSheet(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                              className="absolute bottom-2.5 left-2.5 z-10 px-2 py-1 text-[10px] font-bold font-display bg-[#0A0A0B]/90 hover:bg-[#1A1D23] hover:border-emerald-500/40 text-zinc-300 rounded-lg transition-all duration-300 border border-white/[0.06] flex items-center gap-1 shadow-lg backdrop-blur-sm"
                            >
                              {showSpecSheet[p.id] ? (
                                <>
                                  <span className="text-xs">🖼️</span>
                                  <span>{isAr ? 'عرض الصورة' : 'View Photo'}</span>
                                </>
                              ) : (
                                <>
                                  <span className="text-xs">🔬</span>
                                  <span>{isAr ? 'المخطط الفني والوصف' : 'CAD Spec Diagram'}</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] bg-[#1A1D23] text-emerald-400 font-bold px-2 py-0.5 rounded border border-emerald-500/10 font-mono">
                            {categories.find(c => c.id === p.categoryId)?.nameAr || (isAr ? 'عام' : 'General')}
                          </span>
                          <h4 className="text-sm font-bold text-zinc-100 mt-2 block tracking-tight">
                            {isAr ? p.nameAr : p.nameEn}
                          </h4>
                          <p className="text-[11px] text-zinc-400 leading-relaxed mt-1.5">
                            {isAr ? p.descriptionAr : p.descriptionEn}
                          </p>
                        </div>
                      </div>

                      {/* Stock availability matching listing */}
                      <div className="space-y-2 border-t border-white/[0.05] pt-3 text-right">
                        <p className="text-[10px] font-bold text-zinc-500 font-display">
                          {isAr ? 'مواقع السلعة الحقيقية والأسعار:' : 'Actual prices & stock points:'}
                        </p>

                        <div className="space-y-1.5">
                          {p.stocks && p.stocks.length > 0 ? (
                            p.stocks.map((st: any) => (
                              <div
                                key={st.id}
                                onClick={() => {
                                  const shop = stores.find(s => s.id === st.storeId);
                                  if (shop) setSelectedStore(shop);
                                }}
                                className="bg-[#1A1D23]/60 border border-white/[0.04] p-2 rounded-xl flex items-center justify-between text-xs hover:border-emerald-500/20 transition cursor-pointer"
                              >
                                <div className="text-left font-mono">
                                  <span className="block text-emerald-400 font-bold">
                                    {st.priceSyp?.toLocaleString()} ل.س
                                  </span>
                                  <span className="text-[9px] text-zinc-500">
                                    {isAr ? `متوفر: ${st.quantity} قطع` : `${st.quantity} units`}
                                  </span>
                                </div>
                                <div className="text-right flex items-center gap-1.5 flex-row-reverse">
                                  <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
                                  <div>
                                    <span className="text-zinc-200 block text-[11px] font-semibold">{st.storeNameAr}</span>
                                    <span className="text-[9px] text-zinc-400 font-medium">
                                      {st.storeNeighborhoodAr}، {st.storeCityAr}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-[10px] text-rose-400 font-medium">
                              {isAr ? 'غير متوفر بالمحلات حالياً (قدم طلباً!)' : 'Out of stock (Post a custom request!)'}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Review triggers section / writing rate */}
                      <div className="pt-2 border-t border-white/[0.05] flex justify-between items-center text-[10px] text-zinc-500">
                        <button
                          onClick={() => setReviewingProdId(reviewingProdId === p.id ? null : p.id)}
                          className="text-emerald-400 hover:underline flex items-center gap-1.5"
                        >
                          <Star className="h-3.5 w-3.5 fill-amber-400 stroke-amber-400" />
                          <span>{isAr ? 'تقييمات المشترين والردود' : 'Buyer Reviews'}</span>
                        </button>
                        <span className="font-mono">SKU: {p.sku || 'N/A'}</span>
                      </div>

                      {/* Review writing drawer */}
                      {reviewingProdId === p.id && (
                        <div className="bg-[#1A1D23] border border-white/[0.04] p-3 rounded-xl mt-2 space-y-2 text-right">
                          <h5 className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest font-display">{isAr ? 'كتابة تقييم لتجربتك بالموقع' : 'Post Buyer Feedback'}</h5>
                          
                          <div className="flex gap-1 justify-end">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                className={`text-sm ${star <= reviewRating ? 'text-amber-400' : 'text-zinc-600'}`}
                              >
                                ★
                              </button>
                            ))}
                          </div>

                          <textarea
                             value={reviewComment}
                             onChange={(e) => setReviewComment(e.target.value)}
                             placeholder={isAr ? 'اكتب تعليقاً... مثال: معتمدة وسعرها ممتاز' : 'Write comment...'}
                             rows={2}
                             className="w-full text-right px-2 py-1.5 bg-[#0A0A0B] text-xs text-white border border-white/[0.06] rounded-md focus:outline-none focus:border-emerald-500/30 font-sans"
                          />

                          <button
                            onClick={() => handleSubmitReview(p.id)}
                            className="bg-emerald-500 hover:bg-emerald-600 font-bold text-black text-[10px] px-3 py-1.5 rounded-lg transition-all"
                          >
                            {isAr ? 'تثبيت التقييم' : 'Post review'}
                          </button>
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
        {currentTab === 'requests' && (
          <div className="space-y-6">
            
            {/* Header banner */}
            <div className="bg-[#0F1115] border border-white/[0.06] p-6 rounded-2xl flex flex-col md:flex-row-reverse items-center justify-between gap-4 text-right shadow-xl">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white font-display">
                  {isAr ? 'منصة طلب المنتجات والأدوية المفقودة' : 'Inquiries & Special Request Board'}
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed max-w-xl">
                  {isAr 
                    ? 'إذا كنت تبحث عن دواء مفقود بصيدليات دمشق، أو قطعة غيار سيارة كورية نادرة، اطرح طلبك وسيقوم التجار النشطون بالرد المباشر بأسعار وعروض فورية.'
                    : 'Post any specialized items or prescription medicines you are finding difficult to source. Active Syria merchants reply directly to your bid.'}
                </p>
              </div>

              <button
                onClick={() => {
                  if (!currentUser) setShowAuthModal(true);
                  else setShowRequestCreator(!showRequestCreator);
                }}
                className="bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg transition active:scale-95"
              >
                {isAr ? 'تقديم طلب منتج معطل أو مفقود' : 'Submit custom product bid'}
              </button>
            </div>

            {/* Request Creator Modal Form */}
            {showRequestCreator && (
              <form onSubmit={handleCreateRequest} className="bg-[#0F1115] border border-emerald-500/10 p-6 rounded-2xl shadow-xl max-w-xl mx-auto space-y-4 text-right">
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-display">
                  {isAr ? 'تعبئة بيانات السلعة المطلوبة' : 'Draft New Product Request'}
                </h3>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400 font-medium">{isAr ? 'اسم المنتج أو الدواء المفقود بالتفصيل' : 'Product name'}</label>
                  <input
                    type="text"
                    value={reqItemNameAr}
                    onChange={(e) => setReqItemNameAr(e.target.value)}
                    required
                    placeholder={isAr ? 'مثال: علبة حليب أطفال رقم ١ نان' : 'e.g. Nan 1 Baby milk'}
                    className="px-3 py-2 text-xs bg-[#0A0A0B] border border-white/[0.06] rounded-lg text-white text-right focus:outline-none focus:border-emerald-500/30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-zinc-400 font-medium">{isAr ? 'المحافظة السورية المستهدفة' : 'Target City'}</label>
                    <select
                      value={reqCity}
                      onChange={(e) => setReqCity(e.target.value)}
                      className="px-3 py-2 text-xs bg-[#0A0A0B] border border-white/[0.06] rounded-lg text-white text-right focus:outline-none"
                    >
                      <option value="دمشق">دمشق (Damascus)</option>
                      <option value="حلب">حلب (Aleppo)</option>
                      <option value="حمص">حمص (Homs)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400 font-medium">{isAr ? 'المواصفات وتوجيهات الطلب الإسابية' : 'Specifications'}</label>
                  <textarea
                    value={reqDesc}
                    onChange={(e) => setReqDesc(e.target.value)}
                    placeholder="جرّب شرح الحالة، أو تاريخ الصيانة المطلوب..."
                    rows={3}
                    className="px-3 py-2 text-xs bg-[#0A0A0B] border border-white/[0.06] rounded-lg text-white text-right focus:outline-none focus:border-emerald-500/30"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-500 hover:bg-emerald-600 py-2.5 text-xs text-black rounded-xl font-bold transition cursor-pointer"
                >
                  {isAr ? 'نشر الطلب الآن بالمنصة' : 'Publish Request'}
                </button>
              </form>
            )}

            {/* Inquiries list feed */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-400 text-right font-display">
                {isAr ? 'طلبات المنتجات السارية بالمنصة حالياً' : 'Live Request Feeds'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans">
                {requests.map((req) => (
                  <div key={req.id} className="bg-[#0F1115] border border-white/[0.06] p-5 rounded-2xl space-y-3 hover:border-white/[0.12] transition text-right shadow-md">
                    <div className="flex items-center justify-between flex-row-reverse gap-2">
                      <h4 className="text-sm font-bold text-white leading-tight">
                        {isAr ? req.itemNameAr : req.itemNameEn}
                      </h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        req.status === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {req.status === 'pending' ? (isAr ? 'قيد الانتظار' : 'Pending') : (isAr ? 'تم الرد وتوفير السعر' : 'Replied')}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400 leading-relaxed">
                      "{req.description || (isAr ? 'لا يوجد مواصفات معينة مطلوبة' : 'No description')}"
                    </p>

                    <div className="flex justify-between items-center text-[11px] text-zinc-500 pt-2 border-t border-white/[0.04]">
                      <span>{isAr ? `المدينة: ${req.city}` : `City: ${req.city}`}</span>
                      <span>{isAr ? `بواسطة: ${req.userName}` : `By: ${req.userName}`}</span>
                    </div>

                    {/* Merchant responses */}
                    {req.replies && req.replies.length > 0 && (
                      <div className="mt-3.5 space-y-2 text-right">
                        <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-display">
                          {isAr ? 'عروض أسعار التجار:' : 'Merchant Offers:'}
                        </p>

                        {req.replies.map((reply) => (
                          <div key={reply.id} className="bg-[#1A1D23] p-3 rounded-xl border border-white/[0.04] space-y-1.5 hover:border-emerald-500/10 transition">
                            <div className="flex items-center justify-between text-xs flex-row-reverse pt-0.5">
                              <span className="font-bold text-white">{isAr ? reply.merchantName : 'Verified Merchant'}</span>
                              <span className="text-emerald-400 font-mono font-bold">{reply.priceSyp?.toLocaleString()} ل.س</span>
                            </div>
                            <p className="text-[11px] text-zinc-400 pr-1 leading-relaxed">
                              "{reply.notes}"
                            </p>
                            <span className="text-[9px] text-zinc-500 block">
                              {isAr ? `متجر: ${reply.storeNameAr}` : `Store: ${reply.storeNameEn}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* -------------------- TAB 3: MERCHANT STORAGE DASHBOARD -------------------- */}
        {currentTab === 'merchant' && currentUser?.role === 'merchant' && (
          <MerchantDashboardPanel
            user={currentUser}
            store={stores.find(s => s.merchantId === currentUser.id) || null}
            products={products}
            requests={requests}
            categories={categories}
            onRefresh={loadBaselineData}
            language={currentLanguage}
          />
        )}

        {/* -------------------- TAB 4: ADMIN HUB -------------------- */}
        {currentTab === 'admin' && currentUser?.role === 'admin' && (
          <AdminDashboardPanel language={currentLanguage} />
        )}

        {/* -------------------- TAB 5: FAVORITES CATALOG -------------------- */}
        {currentTab === 'favorites' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white text-right font-display">
              {isAr ? 'السلع المفضلة المحفوظة' : 'My Starred Items'}
            </h2>
            
            {favoriteProducts.length === 0 ? (
              <div className="bg-[#0F1115] p-8 text-center text-zinc-500 rounded-xl border border-white/[0.06]">
                {isAr ? 'لا توجد عناصر محفوظة بمفضلتك حالياً.' : 'Your favorites tray is currently empty.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
                {favoriteProducts.map((p) => (
                  <div key={p.id} className="bg-[#0F1115] border border-white/[0.06] rounded-2xl overflow-hidden p-4 space-y-4 text-right shadow-xl">
                    <h4 className="text-sm font-bold text-white">{isAr ? p.nameAr : p.nameEn}</h4>
                    <span className="text-emerald-400 font-bold block font-mono">{p.estimatedPriceSyp?.toLocaleString()} ل.س</span>
                    <button
                      onClick={() => handleToggleFavorite(p.id)}
                      className="w-full text-center text-xs py-1.5 rounded-lg bg-[#1A1D23] hover:bg-rose-950/20 text-rose-500 border border-white/[0.04] hover:border-rose-900 cursor-pointer transition-all"
                    >
                      {isAr ? 'إزالة السلعة من المفضلة' : 'Remove from Favorites'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Floating AI Chatbot Assistant drawer */}
      <AIChatbot language={currentLanguage} />

      {/* Footer credits and Syrian standard timezone */}
      <footer className="border-t border-gray-950 bg-slate-900/30 text-gray-500 text-center py-6 text-xs font-sans mt-auto border-none select-none relative z-10 p-4">
        <div className="w-full max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="text-[11px] md:order-2">
            {isAr ? 'جميع الحقوق محفوظة © منصة وين؟ سوريا للبحث السريع ٢٠٢٦' : 'All rights reserved © Wayn? Syria Platform 2026'}
          </p>
          <div className="text-[10px] text-gray-600 flex items-center gap-1">
            <Clock className="h-3 w-3 shrink-0" />
            <span>UTC Clock: 2026-06-11 09:10:21</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
