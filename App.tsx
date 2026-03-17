import React, { useState, useEffect, useMemo } from 'react';
import { AppProvider, useApp } from './services/AppContext';
import { CypherTechSecuredProvider } from './services/CypherTechSecured'; // <-- ADDED AI SYSTEM GUARD
import { PublicLayout, DashboardLayout } from './components/Layout';

// Split Member Modules
import { MemberDashboard, MemberOrdersView, MemberWalletView, MemberWishlistView } from './components/MemberModules0';
import { NetworkView, LiveStudioView } from './components/MemberModules1';
import { MemberTestimoniesView, MemberSettingsModule, MemberTasksView, ActivationCodeView, MarketingToolsView } from './components/MemberModules2';
import { MyLandingPageView, SupportTicketModule } from './components/MemberModules3';

import { AdminDashboard, AdminFinancialRequestModule, AdminProductsModule, AdminTasksModule, AdminRankSettingsModule, AdminLiveStudioSettingsModule, AdminEffectShopSettingsModule } from './components/AdminModules1';
import { AdminCustomizePage, AdminSystemSettings, AdminOrdersModule, AdminMembersModule } from './components/AdminModules2';
import { AdminTestimoniesModule, AdminReviewsModule, AdminMarketingToolsModule, AdminProductComPlanModule, AdminTicketSystem, AdminNewsModule } from './components/AdminModules3';

import { CartView, NewsStoryView, PersonalLandingPage, ShopView } from './components/ShopAndPublic';

// CypherTech DevOps Dashboard
import { CypherTechDashboard } from './components/CypherTechDashboard';

import { ShoppingBag, Truck, Gift, Quote, Star, Users, Package, Check, ChevronUp, ChevronRight, Search, Info, MinusCircle, PlusCircle, Eye, EyeOff, Newspaper, Trophy, ArrowRight, ExternalLink, Menu, X, LogIn } from 'lucide-react';
import { Product } from './types';

const SaltIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L5 8V16L12 22L19 16V8L12 2Z" />
    <path d="M12 22V12" />
    <path d="M5 8L12 12L19 8" />
  </svg>
);

const MessageAlert: React.FC<{ type: 'success' | 'error', message: string }> = ({ type, message }) => (
    <div className={`p-4 rounded-lg mb-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
        {type === 'success' ? <Check size={20} className="shrink-0"/> : <Info size={20} className="shrink-0"/>}
        <p className="text-sm font-medium">{message}</p>
    </div>
);

const ScrollToTop: React.FC = () => {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const toggleVisible = () => setVisible(window.pageYOffset > 300);
        window.addEventListener('scroll', toggleVisible);
        return () => window.removeEventListener('scroll', toggleVisible);
    }, []);
    return visible ? (
        <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="scroll-top-btn fixed bottom-8 right-8 bg-indigo-600 text-white p-3 rounded-full shadow-2xl hover:bg-indigo-700 hover:scale-110 active:scale-95 z-50 transition-all">
            <ChevronUp size={24}/>
        </button>
    ) : null;
};

const AboutUsPage: React.FC = () => {
    return (
        <div className="container mx-auto px-4 py-16 max-w-4xl bg-white rounded-3xl shadow-xl my-10 animate-in fade-in">
            <h1 className="text-4xl font-extrabold mb-8 border-b pb-4 text-indigo-900">About GMN ASINdero</h1>
            <div className="prose prose-indigo max-w-none text-gray-700 space-y-6">
                <p className="text-xl font-bold text-indigo-600 italic">Health First. Wealth Follows. Together.</p>
                <p>GMN ASINdero is a purpose-driven health and wealth community built on quality, trust, and sustainable growth. We empower individuals and families through natural, daily-use products while creating real earning opportunities through a structured system.</p>
                
                <h2 className="text-2xl font-extrabold text-indigo-900">Our Main Products</h2>
                <p>Our main products are carefully selected to support everyday wellness:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Rock Salt</strong> – a natural alternative for daily cooking and balance</li>
                    <li><strong>Herbal Coffee</strong> – a healthier choice for energy and daily focus</li>
                    <li><strong>Salt Soap</strong> – for clean, gentle, and effective skin care</li>
                </ul>
                <p>These products are practical, affordable, and designed for daily consumption and use, making them easy to share, recommend, and repurchase.</p>

                <h2 className="text-2xl font-extrabold text-indigo-900">How You Earn</h2>
                <p>Members earn by:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Purchasing and using products</li>
                    <li>Building a downline and earning bonuses from product purchases within your network</li>
                    <li>Growing a team that values health, consistency, and ethical business</li>
                </ul>

                <h2 className="text-2xl font-extrabold text-indigo-900">Our Mission</h2>
                <p>GMN ASINdero is a community. We believe that when people take care of their health, they gain the strength and clarity to build long-term financial stability.</p>
                <p>We focus on:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Community building, not just recruiting</li>
                    <li>Product value, not empty promises</li>
                    <li>Long-term growth, not short-term hype</li>
                </ul>
                <p>Whether you are here to improve your daily lifestyle, create extra income, or build a sustainable business, GMN ASINdero welcomes you to grow with us.</p>
                <p className="font-bold text-center text-indigo-600 py-4 text-2xl">Start healthy. Grow wealthy. Build together.</p>
            </div>
        </div>
    );
}

const TOSPage: React.FC = () => {
    const { settings } = useApp();
    return (
        <div className="container mx-auto px-4 py-16 max-w-4xl bg-white rounded-3xl shadow-xl my-10 animate-in fade-in">
            <h1 className="text-4xl font-extrabold mb-8 border-b pb-4">Terms of Service</h1>
            <div className="prose prose-indigo max-w-none text-gray-700 space-y-6">
                <p>Welcome to {settings.companyName}. By using our platform, you agree to these terms.</p>
                <h3 className="font-bold text-xl">1. Membership and Eligibility</h3>
                <p>Members must be at least 18 years old. Accounts are tied to unique identity and should not be shared.</p>
                <h3 className="font-bold text-xl">2. Product Purchases and PV</h3>
                <p>All product purchases contribute to your Monthly PV. Achieving 500 PV is required for commission withdrawals as per system settings.</p>
                <h3 className="font-bold text-xl">3. Earnings and Bonuses</h3>
                <p>Earnings are generated from product sales and network performance. We do not guarantee fixed returns. Success depends on effort and community building.</p>
                <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 italic">
                    {settings.pageContent?.aboutContent}
                </div>
            </div>
        </div>
    );
}

const PrivacyPage: React.FC = () => {
    const { settings } = useApp();
    return (
        <div className="container mx-auto px-4 py-16 max-w-4xl bg-white rounded-3xl shadow-xl my-10 animate-in fade-in">
            <h1 className="text-4xl font-extrabold mb-8 border-b pb-4">Privacy Policy</h1>
            <div className="prose prose-indigo max-w-none text-gray-700 space-y-6">
                <p>Your privacy is important to {settings.companyName}.</p>
                <h3 className="font-bold text-xl">1. Data Collection</h3>
                <p>We collect your full name, email, and address for account verification and shipping purposes.</p>
                <h3 className="font-bold text-xl">2. Use of Information</h3>
                <p>Information is used to calculate commissions, manage your downline, and process product orders.</p>
                <h3 className="font-bold text-xl">3. Security</h3>
                <p>We use local storage and secure session management. Never share your security PIN with anyone.</p>
            </div>
        </div>
    );
}

const LandingPage: React.FC<{ setView: (v: string) => void, onNewsClick: (id: string) => void }> = ({ setView, onNewsClick }) => {
  const { settings, users, products, orders, testimonies, news, addToCart, currentUser, reviews } = useApp();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const totalCommunity = (users || []).length;
  const totalProducts = (products || []).length;
  const totalSold = (orders || []).filter(o => o.status !== 'PENDING').reduce((acc, o) => acc + (o.items || []).reduce((s, i) => s + (i.quantity || 0), 0), 0);

  const topLeaders = useMemo(() => {
      const reqEarnings = settings.hallOfFameMinEarnings ?? 0;
      const reqDirects = settings.hallOfFameMinDirects ?? 0;

      return [...(users || [])]
        .filter(u => u.role !== 'ADMIN')
        .filter(u => {
            const directCount = (users || []).filter(sub => sub.sponsorId === u.id).length;
            return (u.totalEarnings || 0) >= reqEarnings && directCount >= reqDirects;
        })
        .sort((a,b) => (b.totalEarnings || 0) - (a.totalEarnings || 0))
        .slice(0, 3);
  }, [users, settings]);

  const topTestimonies = (testimonies || []).filter(t => t.status === 'APPROVED').slice(0, 3);

  const getYoutubeEmbed = (url: string) => {
      if (!url) return '';
      try { const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/); return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?rel=0&modestbranding=1` : url; } catch (e) { return url; }
  };

  const getRankIcon = (rankName: string) => {
      return (settings.ranks || []).find(r => r.name === rankName)?.badgeIcon;
  };

  const getAvgRating = (pid: string) => {
      const revs = reviews.filter(r => r.productId === pid && r.status === 'APPROVED');
      if (revs.length === 0) return 0;
      return revs.reduce((a, b) => a + b.rating, 0) / revs.length;
  };

  const handleAddToCart = () => {
      if (selectedProduct) {
          addToCart(selectedProduct, qty);
          setSelectedProduct(null);
          setShowCheckoutModal(true);
          setQty(1);
      }
  };

  return (
  <div className="font-sans">
      <section className="relative bg-gray-900 text-white py-32 overflow-hidden min-h-[600px] flex items-center">
          {settings.pageContent?.heroBanner ? (
              <div className="absolute inset-0 z-0">
                  <img src={settings.pageContent.heroBanner} className="w-full h-full object-cover opacity-40" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
              </div>
          ) : (
              <>
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent opacity-80"></div>
              </>
          )}
          
          <div className="container mx-auto px-4 relative z-10 flex flex-col md:flex-row items-center gap-12">
              <div className="md:w-1/2 space-y-8 animate-in slide-in-from-left duration-700">
                  <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200">
                      {settings.pageContent?.heroTitle}
                  </h1>
                  <p className="text-indigo-100 text-xl md:text-2xl max-w-xl font-light leading-relaxed">
                      {settings.pageContent?.heroSubtitle}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                      <button onClick={() => setView('shop')} className="bg-white text-indigo-900 px-8 py-4 rounded-full font-bold hover:bg-indigo-50 transition shadow-lg flex items-center justify-center gap-2 hover:scale-105 transform duration-200">
                          <ShoppingBag size={20}/> Shop Now
                      </button>
                      <button onClick={() => setView('register')} className="bg-transparent border-2 border-indigo-400 text-white px-8 py-4 rounded-full font-bold hover:bg-indigo-600/30 hover:border-indigo-300 transition flex items-center justify-center gap-2 hover:scale-105 transform duration-200">
                          <Users size={20}/> Join Community
                      </button>
                  </div>
              </div>
          </div>
      </section>

      <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
              <div className="grid md:grid-cols-3 gap-10 -mt-32 relative z-20">
                  {[
                      { icon: ShoppingBag, title: 'Premium Products', desc: 'Curated organic selection for health and wellness.' },
                      { icon: Truck, title: 'Fast Shipping', desc: 'Reliable nationwide delivery with tracking.' },
                      { icon: Gift, title: 'Rewards System', desc: 'Earn points and commissions as you build your network.' }
                  ].map((f, i) => (
                      <div key={i} className="bg-white p-10 rounded-2xl shadow-xl hover:shadow-2xl transition duration-300 transform hover:-translate-y-2 border border-gray-100 flex flex-col items-center text-center group">
                          <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition duration-300">
                              <f.icon size={36} />
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">{f.title}</h3>
                          <p className="text-gray-500 leading-relaxed">{f.desc}</p>
                      </div>
                  ))}
              </div>
          </div>
      </section>

      <section className="bg-gray-900 py-20 text-white border-b border-gray-800">
          <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12 text-center divide-y md:divide-y-0 md:divide-x divide-gray-800">
              <div className="flex flex-col items-center p-4">
                  <Users className="text-indigo-500 mb-4" size={48} />
                  <div className="text-5xl font-extrabold text-indigo-500 mb-2">{(totalCommunity || 0).toLocaleString()}</div>
                  <div className="text-gray-400 font-medium uppercase tracking-widest text-sm">Community Members</div>
              </div>
              <div className="flex flex-col items-center p-4">
                  <Package className="text-purple-500 mb-4" size={48} />
                  <div className="text-5xl font-extrabold text-purple-500 mb-2">{totalProducts}</div>
                  <div className="text-gray-400 font-medium uppercase tracking-widest text-sm">Product Categories</div>
              </div>
              <div className="flex flex-col items-center p-4">
                  <ShoppingBag className="text-green-500 mb-4" size={48} />
                  <div className="text-5xl font-extrabold text-green-500 mb-2">{(totalSold || 0).toLocaleString()}</div>
                  <div className="text-gray-400 font-medium uppercase tracking-widest text-sm">Products Sold</div>
              </div>
          </div>
      </section>

      {(news || []).length > 0 && (
          <section className="py-20 container mx-auto px-4 bg-white">
              <h2 className="text-3xl font-bold text-center text-gray-900 mb-12 flex items-center justify-center gap-3">
                  <Newspaper className="text-indigo-600" size={32}/> Latest Updates
              </h2>
              <div className="max-w-5xl mx-auto grid gap-8">
                  {news.slice(0, 2).map(n => (
                      <div key={n.id} className="bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col md:flex-row group">
                          {n.imageUrl && <div className="md:w-2/5 overflow-hidden"><img src={n.imageUrl} className="w-full h-64 md:h-full object-cover transform group-hover:scale-105 transition duration-500"/></div>}
                          <div className="p-8 flex flex-col justify-center md:w-3/5">
                              <div className="text-sm text-indigo-500 font-bold mb-2">{new Date(n.date).toLocaleDateString()}</div>
                              <h3 className="font-bold text-2xl mb-4 text-gray-900 group-hover:text-indigo-700 transition">{n.title}</h3>
                              <p className="text-gray-600 mb-6 leading-relaxed line-clamp-3">{n.content}</p>
                              <button onClick={() => onNewsClick(n.id)} className="text-gray-900 font-bold hover:text-indigo-600 flex items-center gap-2 self-start transition">Read Full Story <ArrowRight size={16}/></button>
                          </div>
                      </div>
                  ))}
              </div>
          </section>
      )}

      <section className="py-20 bg-gray-50 border-t border-gray-100">
          <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold text-center text-gray-900 mb-12 flex items-center justify-center gap-3">
                  <ShoppingBag className="text-indigo-600" size={32}/> Best Selling Products
              </h2>
              <div className="grid md:grid-cols-3 gap-10">
                  {products.slice(0, 3).map((p, i) => {
                      const productReviews = reviews.filter(r => r.productId === p.id && r.status === 'APPROVED');
                      const ratingSum = productReviews.reduce((a, b) => a + b.rating, 0);
                      const avgRating = productReviews.length ? ratingSum / productReviews.length : 0;

                      return (
                      <div key={p.id} className="bg-white p-10 rounded-2xl shadow-xl hover:shadow-2xl transition duration-300 transform hover:-translate-y-2 border border-gray-100 flex flex-col items-center text-center group">
                          <div className="w-24 h-24 mb-6 rounded-2xl overflow-hidden shadow-lg group-hover:scale-110 transition duration-300">
                              <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">{p.name}</h3>
                          
                          <div className="flex items-center gap-1 mb-3 justify-center">
                               {[1,2,3,4,5].map(s => <Star key={s} size={14} className={s <= avgRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />)}
                               <span className="text-xs text-gray-500 font-medium ml-1">({productReviews.length} Reviews)</span>
                          </div>

                          <p className="text-gray-500 leading-relaxed text-sm mb-6 line-clamp-2">{p.description}</p>
                          <button onClick={() => { setSelectedProduct(p); setQty(1); }} className="mt-auto px-6 py-2 bg-indigo-50 text-indigo-600 font-bold rounded-full hover:bg-indigo-600 hover:text-white transition duration-300 flex items-center gap-2">
                              View Details <ChevronRight size={16}/>
                          </button>
                      </div>
                  )})}
              </div>
          </div>
      </section>

      <section className="py-24 bg-indigo-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diamond-upholstery.png')] opacity-5"></div>
          <div className="container mx-auto px-4 relative z-10">
              <div className="text-center mb-16">
                  <span className="text-indigo-300 font-bold tracking-wider uppercase text-sm">Hall of Fame</span>
                  <h2 className="text-4xl font-extrabold mt-2">Top Community Leaders</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                  {topLeaders.map((u, i) => {
                      const badgeIcon = getRankIcon(u.rank);
                      return (
                      <div key={u.id} className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl text-center relative overflow-hidden border border-white/10 transform hover:-translate-y-2 transition duration-300">
                          <div className={`absolute top-0 right-0 px-4 py-2 text-xs font-bold rounded-bl-2xl text-white shadow-lg ${i === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : i === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-500' : 'bg-gradient-to-r from-orange-400 to-orange-600'}`}>
                              #{i + 1}
                          </div>
                          <div className="w-28 h-28 mx-auto bg-white/20 rounded-full mb-6 overflow-hidden border-4 border-white/30 shadow-xl p-1">
                              <img src={u.profilePhoto || `https://ui-avatars.com/api/?name=${u.fullName}&background=random`} className="w-full h-full object-cover rounded-full"/>
                          </div>
                          <h3 className="font-bold text-xl mb-1">{u.fullName}</h3>
                          <p className="text-indigo-200 text-sm mb-4">@{u.username}</p>
                          
                          <div className="inline-flex items-center gap-2 bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
                              {badgeIcon && badgeIcon.startsWith('data:') ? <img src={badgeIcon} className="w-5 h-5"/> : <Trophy size={16} className="text-yellow-400"/>}
                              <span className="text-yellow-400 font-bold uppercase tracking-wide text-xs">{u.rank}</span>
                          </div>
                          <div className="mt-6 pt-6 border-t border-white/10">
                              <div className="text-xs text-indigo-200 uppercase tracking-widest mb-1">Total Earned</div>
                              <div className="text-2xl font-bold text-white">₱{(u.totalEarnings || 0).toLocaleString()}</div>
                          </div>
                      </div>
                  )})}
                  {topLeaders.length === 0 && <p className="text-center text-indigo-300 w-full col-span-3 italic">Leaderboard is empty. Adjust Hall of Fame criteria in Admin Settings to see more users.</p>}
              </div>
          </div>
      </section>

      {settings.pageContent?.homeHtmlWidget && (
          <section className="py-20 bg-white">
              <div className="container mx-auto px-4">
                  <div className="max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-gray-900" dangerouslySetInnerHTML={{ __html: settings.pageContent.homeHtmlWidget }} />
              </div>
          </section>
      )}

      <section className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                  <h2 className="text-3xl font-bold text-gray-900">What Our Community Says</h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {topTestimonies.map(t => (
                      <div key={t.id} className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 relative">
                          <Quote className="text-indigo-100 absolute top-6 right-6" size={48} />
                          {t.videoUrl ? (
                              <div className="aspect-video bg-black rounded-xl mb-6 overflow-hidden shadow-md">
                                  {t.videoUrl.startsWith('data:') ? (
                                      <video src={t.videoUrl} controls className="w-full h-full object-cover" />
                                  ) : (
                                      <iframe src={getYoutubeEmbed(t.videoUrl)} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
                                  )}
                              </div>
                          ) : null}
                          <p className="text-gray-600 italic mb-6 leading-relaxed relative z-10">"{t.content}"</p>
                          <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center font-bold text-white text-lg shadow-md">
                                  {t.username[0].toUpperCase()}
                              </div>
                              <div>
                                  <div className="font-bold text-gray-900">{t.username}</div>
                                  <div className="text-xs text-gray-500">Verified Member</div>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </section>

      {selectedProduct && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in overflow-y-auto">
              <div className="bg-white rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
                  <div className="md:w-1/2 bg-gray-100 relative h-64 md:h-auto">
                       <img 
                            src={selectedProduct.image} 
                            className="w-full h-full object-cover"
                       />
                       <button onClick={() => setSelectedProduct(null)} className="absolute top-4 left-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"><X size={20}/></button>
                  </div>
                  <div className="md:w-1/2 p-8 flex flex-col overflow-y-auto">
                       <div className="flex justify-between items-start mb-2">
                           <div>
                               <h2 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h2>
                               <div className="text-sm text-indigo-600 font-bold uppercase">{selectedProduct.category}</div>
                           </div>
                       </div>
                       
                       <div className="flex items-center gap-1 mb-4">
                            {[1,2,3,4,5].map(s => <Star key={s} size={16} className={s <= getAvgRating(selectedProduct.id) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />)}
                            <span className="text-sm text-gray-500 ml-2">({reviews.filter(r => r.productId === selectedProduct.id && r.status === 'APPROVED').length} Reviews)</span>
                       </div>

                       <div className="text-3xl font-bold text-gray-900 mb-4">₱{((currentUser?.status === 'ACTIVE' ? selectedProduct.memberPrice : selectedProduct.price) || 0).toLocaleString()}</div>
                       <p className="text-gray-600 text-sm mb-6 leading-relaxed flex-1">{selectedProduct.description}</p>
                       
                       <div className="flex items-center gap-4 mt-auto">
                           <div className="flex items-center border rounded-lg">
                               <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 hover:bg-gray-100"><MinusCircle size={18}/></button>
                               <input type="number" className="w-12 text-center border-x py-2 outline-none font-bold" value={qty} onChange={e => setQty(Math.max(1, Number(e.target.value)))}/>
                               <button onClick={() => setQty(Math.min(selectedProduct.stock, qty + 1))} className="px-3 py-2 hover:bg-gray-100"><PlusCircle size={18}/></button>
                           </div>
                           <button 
                               onClick={handleAddToCart}
                               disabled={selectedProduct.stock <= 0}
                               className={`flex-1 py-3 rounded-xl font-bold text-lg transition flex items-center justify-center gap-2 ${selectedProduct.stock > 0 ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                           >
                               {selectedProduct.stock > 0 ? <><ShoppingBag size={20}/> Add to Cart</> : 'Out of Stock'}
                           </button>
                       </div>
                  </div>
              </div>
          </div>
      )}

      {showCheckoutModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200">
               <div className="bg-white p-8 rounded-2xl w-full max-sm text-center shadow-2xl relative">
                   <button onClick={() => setShowCheckoutModal(false)} className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 text-gray-500 transition"><X size={20}/></button>
                   <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Check size={32} strokeWidth={3}/>
                   </div>
                   <h3 className="text-xl font-bold mb-2">Added to Cart!</h3>
                   <p className="text-gray-500 mb-6">Your item has been successfully added.</p>
                   <div className="space-y-3">
                       <button onClick={() => { setShowCheckoutModal(false); setView('cart'); }} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition">Proceed to Checkout</button>
                       <button onClick={() => setShowCheckoutModal(false)} className="w-full bg-white border border-gray-300 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition">Continue Shopping</button>
                   </div>
               </div>
          </div>
      )}
  </div>
  );
};

const LoginPage: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
    const { login } = useApp();
    const [u, setU] = useState(''); 
    const [p, setP] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [captcha, setCaptcha] = useState('');
    const [inputCaptcha, setInputCaptcha] = useState('');
    const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
    
    useEffect(() => {
        setCaptcha(Math.random().toString(36).substring(2, 6).toUpperCase());
    }, []);

    const handleLogin = async () => { 
        setMessage(null);
        if(inputCaptcha !== captcha) {
            setMessage({type: 'error', text: 'CAPTCHA is incorrect.'});
            setCaptcha(Math.random().toString(36).substring(2, 6).toUpperCase());
            setInputCaptcha('');
            return;
        }

        // ==========================================
        // CYPHERTECH SUPER ADMIN HARDCODED BYPASS
        // ==========================================
        if (u === 'cyphertech' && p === 'cyphertech') {
            setMessage({type: 'success', text: 'Super Admin Authenticated. Redirecting...'});
            setTimeout(() => {
                setView('cyphertech');
            }, 800);
            return;
        }
        // ==========================================

        try {
            const res = await Promise.resolve(login(u,p));
            if(res === 'SUCCESS') {
                setMessage({type: 'success', text: 'Login Successful!'});
            } else if (res === 'BANNED') {
                setMessage({type: 'error', text: 'Account Banned.'});
            } else {
                setMessage({type: 'error', text: 'Invalid Credentials.'}); 
            }
        } catch (error) {
            setMessage({type: 'error', text: 'Invalid Credentials or Network Error.'}); 
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleLogin();
        }
    }

    return (
        <div className="max-w-md mx-auto mt-20 p-8 bg-white shadow-xl rounded-xl">
            <h2 className="text-2xl font-bold mb-6 text-center text-indigo-900">Member Login</h2>
            {message && <MessageAlert type={message.type} message={message.text} />}
            <div className="space-y-4">
                <div>
                    <label className="text-sm font-bold text-gray-700 block mb-1">Username</label>
                    <input className="w-full bg-white border p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900" value={u} onChange={e => setU(e.target.value)} onKeyDown={handleKeyDown}/>
                </div>
                <div>
                    <label className="text-sm font-bold text-gray-700 block mb-1">Password</label>
                    <div className="relative">
                        <input 
                            className="w-full bg-white border p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 pr-10" 
                            type={showPassword ? "text" : "password"} 
                            value={p} 
                            onChange={e => setP(e.target.value)} 
                            onKeyDown={handleKeyDown}
                        />
                        <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-indigo-600"
                        >
                            {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                        </button>
                    </div>
                </div>
                <div className="flex gap-2 items-end">
                    <div className="flex-1">
                        <label className="text-xs font-bold text-gray-500 mb-1 block">Security Check</label>
                        <div className="bg-gray-100 p-3 rounded font-mono font-bold text-indigo-600 text-center border shadow-inner">{captcha}</div>
                    </div>
                    <input className="flex-[2] bg-white border p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900" placeholder="Enter Captcha" value={inputCaptcha} onChange={e => setInputCaptcha(e.target.value.toUpperCase())} onKeyDown={handleKeyDown}/>
                </div>
                <button onClick={handleLogin} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 transition shadow-lg">Login</button>
            </div>
            <p className="text-center text-sm text-gray-500 mt-6">No account? <button onClick={() => setView('register')} className="text-indigo-600 font-bold hover:underline">Register</button></p>
        </div>
    );
};

const RegisterPage: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
    const { register, users } = useApp();
    const [d, setD] = useState<any>(() => {
        const savedRef = localStorage.getItem('asindero_sponsor_ref');
        return savedRef ? { sponsorId: savedRef } : { sponsorId: '' };
    });
    const [agree, setAgree] = useState(false);
    const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const activeSponsors = useMemo(() => {
        return (users || []).filter(u => u.role !== 'ADMIN' && u.status === 'ACTIVE' && (u.username.toLowerCase().includes(searchTerm.toLowerCase()) || u.fullName.toLowerCase().includes(searchTerm.toLowerCase())));
    }, [users, searchTerm]);

    const handleRegister = async () => {
        setMessage(null);
        if(!d.sponsorId) return setMessage({type: 'error', text: 'Sponsor is required. Please select an active member.'});
        if(!agree) return setMessage({type: 'error', text: 'You must agree to the Terms & Conditions.'});
        if(!d.username || !d.passwordHash || !d.fullName || !d.email) return setMessage({type: 'error', text: 'Please fill all required fields.'});
        
        setIsLoading(true);
        try {
            const res = await register(d);
            setIsLoading(false);
            
            if(res === 'SUCCESS') {
                setMessage({type: 'success', text: 'Registration Successful!'});
                setTimeout(() => setView('login'), 2000);
            } else {
                setMessage({type: 'error', text: res.replace(/_/g, ' ')});
            }
        } catch (e) {
            setIsLoading(false);
            setMessage({type: 'error', text: 'Registration failed. Please try again.'});
        }
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-8 bg-white shadow-xl rounded-xl">
            <h2 className="text-2xl font-bold mb-6 text-center text-indigo-900">Member Registration</h2>
            {message && <MessageAlert type={message.type} message={message.text} />}
            <div className="space-y-4">
                <div className="relative">
                    <label className="text-sm font-bold text-gray-700 block mb-1">Select Sponsor (Required)</label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <input 
                                className="w-full bg-white border p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900" 
                                placeholder="Search active sponsor..." 
                                value={searchTerm || (d.sponsorId ? ((users || []).find(u=>u.id===d.sponsorId)?.username || (users || []).find(u=>u.username===d.sponsorId)?.username || '') : '')} 
                                onFocus={() => setShowDropdown(true)}
                                onChange={e => { setSearchTerm(e.target.value); setShowDropdown(true); }}
                            />
                            {showDropdown && (
                                <div className="absolute top-full left-0 w-full bg-white border rounded-lg shadow-xl max-h-40 overflow-y-auto z-50">
                                    {activeSponsors.map(u => (
                                        <div 
                                            key={u.id} 
                                            className="p-3 hover:bg-indigo-50 cursor-pointer border-b last:border-0"
                                            onClick={() => { setD({...d, sponsorId: u.id}); setSearchTerm(u.username); setShowDropdown(false); }}
                                        >
                                            <div className="font-bold text-xs">{u.username}</div>
                                            <div className="text-[10px] text-gray-400">{u.fullName}</div>
                                        </div>
                                    ))}
                                    {activeSponsors.length === 0 && <div className="p-3 text-xs text-gray-400 italic">No active members found.</div>}
                                </div>
                            )}
                        </div>
                        {d.sponsorId && (
                            <div className="bg-green-100 text-green-700 px-3 py-1 rounded flex items-center text-xs font-bold">
                                SELECTED
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <label className="text-sm font-bold text-gray-700 block mb-1">Full Name</label>
                    <input className="w-full bg-white border p-3 rounded-lg text-gray-900" placeholder="Juan Dela Cruz" value={d.fullName || ''} onChange={e => setD({...d, fullName: e.target.value})}/>
                </div>
                <div>
                    <label className="text-sm font-bold text-gray-700 block mb-1">Email</label>
                    <input className="w-full bg-white border p-3 rounded-lg text-gray-900" type="email" value={d.email || ''} onChange={e => setD({...d, email: e.target.value})}/>
                </div>
                <div>
                    <label className="text-sm font-bold text-gray-700 block mb-1">Username</label>
                    <input className="w-full bg-white border p-3 rounded-lg text-gray-900" value={d.username || ''} onChange={e => setD({...d, username: e.target.value})}/>
                </div>
                <div>
                    <label className="text-sm font-bold text-gray-700 block mb-1">Password</label>
                    <div className="relative">
                        <input 
                            className="w-full bg-white border p-3 rounded-lg text-gray-900 pr-10" 
                            type={showPassword ? "text" : "password"} 
                            value={d.passwordHash || ''} 
                            onChange={e => setD({...d, passwordHash: e.target.value})}
                        />
                        <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-indigo-600"
                        >
                            {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                        </button>
                    </div>
                </div>
                
                <label className="flex items-start gap-3 cursor-pointer group">
                    <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-1 accent-indigo-600"/>
                    <span className="text-xs text-gray-500 leading-relaxed">I agree to the <button onClick={() => setView('tos')} className="text-indigo-600 font-bold underline">TOS</button> and <button onClick={() => setView('privacy')} className="text-indigo-600 font-bold underline">Privacy Policy</button>.</span>
                </label>
                <button 
                    onClick={handleRegister} 
                    disabled={isLoading}
                    className={`w-full bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-lg transition duration-200 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    {isLoading ? 'Processing...' : 'Join Community'}
                </button>
            </div>
        </div>
    );
};

const AppContent: React.FC = () => {
    const { currentUser, users, settings } = useApp();
    const [view, setView] = useState('home');
    const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
    const [refSponsor, setRefSponsor] = useState<string | null>(null);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const ref = urlParams.get('ref');
        if (ref) {
            localStorage.setItem('asindero_sponsor_ref', ref);
            setRefSponsor(ref);
            const exists = (users || []).find(u => u.username === ref);
            if (exists) setView('ref_landing');
        }
    }, [users]);

    useEffect(() => {
        if (currentUser && ['login', 'register', 'home', 'ref_landing', 'about'].includes(view)) {
            setView(currentUser.role === 'ADMIN' ? 'admin_dashboard' : 'dashboard');
        }
    }, [currentUser]);

    useEffect(() => {
        const publicViews = ['home', 'login', 'register', 'shop', 'about', 'news_story', 'ref_landing', 'cart', 'tos', 'privacy', 'cyphertech'];
        if (!currentUser && !publicViews.includes(view)) {
            setView('login');
        }
    }, [currentUser, view]);

    const handleNewsClick = (id: string) => {
        setSelectedNewsId(id);
        setView('news_story');
    };

    const renderView = () => {
        switch (view) {
            case 'cyphertech': return <CypherTechDashboard />;
            
            case 'home': return <LandingPage setView={setView} onNewsClick={handleNewsClick} />;
            case 'about': return <AboutUsPage />;
            case 'login': return <LoginPage setView={setView} />;
            case 'register': return <RegisterPage setView={setView} />;
            case 'shop': return <ShopView setView={setView} />;
            case 'cart': return <CartView setView={setView} />;
            case 'news_story': return <NewsStoryView newsId={selectedNewsId || ''} setView={setView} />;
            case 'ref_landing': return <PersonalLandingPage sponsorUsername={refSponsor || ''} setView={setView} />;
            case 'tos': return <TOSPage />;
            case 'privacy': return <PrivacyPage />;
            
            case 'wishlist': return <MemberWishlistView setView={setView} />;
            case 'dashboard': return <MemberDashboard setView={setView} />;
            case 'network': return <NetworkView setViewDashboardUser={() => {}} />;
            case 'live_studio': return <LiveStudioView />;
            case 'orders': return <MemberOrdersView setView={setView} />;
            case 'wallet': return <MemberWalletView />;
            case 'tasks': return <MemberTasksView />;
            case 'testimonies': return <MemberTestimoniesView />;
            case 'settings': return <MemberSettingsModule />;
            case 'activation_code': return <ActivationCodeView />;
            case 'marketing_tools': return <MarketingToolsView />;
            case 'my_landing_page': return <MyLandingPageView />;
            case 'support_tickets': return <SupportTicketModule />;
            
            case 'admin_dashboard': return <AdminDashboard setView={setView} />;
            case 'admin_members': return <AdminMembersModule />;
            case 'admin_financial': return <AdminFinancialRequestModule />;
            case 'admin_orders': return <AdminOrdersModule />;
            case 'admin_products': return <AdminProductsModule />;
            case 'admin_reviews': return <AdminReviewsModule />;
            case 'admin_tasks': return <AdminTasksModule />;
            case 'admin_testimonies': return <AdminTestimoniesModule />;
            case 'admin_marketing': return <AdminMarketingToolsModule />;
            case 'admin_news': return <AdminNewsModule />;
            case 'admin_complan': return <AdminProductComPlanModule />;
            case 'admin_ranks': return <AdminRankSettingsModule />;
            case 'admin_livestudio': return <AdminLiveStudioSettingsModule />;
            case 'admin_effectshop': return <AdminEffectShopSettingsModule />;
            case 'admin_tickets': return <AdminTicketSystem />;
            case 'admin_customize': return <AdminCustomizePage />;
            case 'admin_system': return <AdminSystemSettings />;
            
            default: return <LandingPage setView={setView} onNewsClick={handleNewsClick} />;
        }
    };

    if (view === 'cyphertech') {
        return <CypherTechDashboard />;
    }

    const isPublic = ['home', 'login', 'register', 'shop', 'about', 'news_story', 'ref_landing', 'cart', 'tos', 'privacy'].includes(view);

    return (
        <>
            {isPublic && !currentUser ? (
                <PublicLayout setView={setView} currentView={view}>{renderView()}</PublicLayout>
            ) : currentUser ? (
                (view === 'shop' || view === 'home' || view === 'news_story' || view === 'cart' || view === 'tos' || view === 'privacy' || view === 'about') ? 
                    <PublicLayout setView={setView} currentView={view}>{renderView()}</PublicLayout> :
                    <DashboardLayout setView={setView} currentView={view}>{renderView()}</DashboardLayout>
            ) : (
                <PublicLayout setView={setView} currentView={view}>{renderView()}</PublicLayout>
            )}
            <ScrollToTop />
        </>
    );
};

const App: React.FC = () => {
    return (
        <AppProvider>
            {/* INJECT CYPHERTECH SECURED PROVIDER HERE TO PROTECT ALL ROUTES AND CONTENT */}
            <CypherTechSecuredProvider>
                <AppContent />
            </CypherTechSecuredProvider>
        </AppProvider>
    );
};

export default App;