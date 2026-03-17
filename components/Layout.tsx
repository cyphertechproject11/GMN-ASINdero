import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../services/AppContext';
import { 
  ShoppingBag, 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard, 
  Users, 
  Settings, 
  Package, 
  Menu,
  Wallet,
  Gift,
  Truck,
  ThumbsUp,
  CheckSquare,
  Key,
  Megaphone,
  Bell,
  X,
  Trash2,
  Layers,
  Award,
  HelpCircle,
  FileText,
  Newspaper,
  Phone,
  Mail,
  MapPin,
  Eye,
  Heart,
  MessageSquare,
  Facebook,
  Instagram,
  Edit,
  Info,
  BoxSelect,
  Globe,
  Home,
  CheckCircle,
  AlertCircle,
  Star,
  Video // Added Video icon for Live Studio
} from 'lucide-react';

// Custom Salt Crystal Icon component
export const SaltIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L5 8V16L12 22L19 16V8L12 2Z" />
    <path d="M12 22V12" />
    <path d="M5 8L12 12L19 8" />
  </svg>
);

interface LayoutProps {
  children: React.ReactNode;
  setView: (view: string) => void;
  currentView: string;
}

export const PublicLayout: React.FC<LayoutProps> = ({ children, setView, currentView }) => {
  const { currentUser, cart, settings } = useApp();
  
  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800">
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-40 border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div onClick={() => setView('home')} className="flex items-center gap-2 cursor-pointer group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition">
                <SaltIcon size={24} />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-gray-900 hidden sm:block">{settings.companyName}</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <button onClick={() => setView('home')} className={`text-sm font-bold transition ${currentView === 'home' ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>Home</button>
              <button onClick={() => setView('about')} className={`text-sm font-bold transition ${currentView === 'about' ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>About Us</button>
              <button onClick={() => setView('shop')} className={`text-sm font-bold transition ${currentView === 'shop' ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>Shop</button>
              <button onClick={() => { if(currentUser) setView('support_tickets'); else setView('login'); }} className="text-sm font-bold text-gray-500 hover:text-indigo-600 transition">Contact Us</button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {currentUser && (
              <button onClick={() => setView('wishlist')} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition group">
                <Heart size={22} className={currentUser.wishlist?.length > 0 ? "text-red-500 fill-red-500" : ""} />
                {currentUser.wishlist?.length > 0 && <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold border-2 border-white">{currentUser.wishlist.length}</span>}
              </button>
            )}
            <button onClick={() => setView('cart')} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition group">
              <ShoppingBag size={22} />
              {cart?.length > 0 && <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold border-2 border-white animate-bounce">{(cart || []).length}</span>}
            </button>
            {currentUser ? (
              <button onClick={() => setView(currentUser.role === 'ADMIN' ? 'admin_dashboard' : 'dashboard')} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-indigo-700 transition shadow-md shadow-indigo-100">
                <LayoutDashboard size={18} /> <span className="hidden sm:inline">My Dashboard</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={() => setView('login')} className="text-sm font-bold text-gray-600 px-4 py-2 hover:bg-gray-100 rounded-full transition">Login</button>
                <button onClick={() => setView('register')} className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-indigo-700 transition shadow-md shadow-indigo-100">Join</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-gray-900 text-white pt-20 pb-10">
        <div className="container mx-auto px-4 grid md:grid-cols-3 gap-12 mb-16">
          <div className="space-y-6">
             <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white"><SaltIcon size={18}/></div>
                <span className="font-extrabold text-xl">{settings.companyName}</span>
             </div>
             <p className="text-gray-400 text-sm leading-relaxed">{settings.pageContent?.shortAbout}</p>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li><button onClick={() => setView('home')} className="hover:text-white transition">Home</button></li>
              <li><button onClick={() => setView('about')} className="hover:text-white transition">About Us</button></li>
              <li><button onClick={() => setView('shop')} className="hover:text-white transition">Shop</button></li>
              <li><button onClick={() => setView('register')} className="hover:text-white transition">Become a Member</button></li>
              <li><button onClick={() => setView('tos')} className="hover:text-white transition">Terms of Service</button></li>
              <li><button onClick={() => setView('privacy')} className="hover:text-white transition">Privacy Policy</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-6">Contact Us</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li className="flex items-center gap-3"><Mail size={16} className="text-indigo-500"/> {settings.pageContent?.contactEmail}</li>
              <li className="flex items-center gap-3"><Phone size={16} className="text-indigo-500"/> {settings.pageContent?.contactPhone}</li>
              <li className="flex items-center gap-3"><MapPin size={16} className="text-indigo-500"/> {settings.pageContent?.contactAddress}</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 pt-8 border-t border-gray-800 text-center text-xs text-gray-500">
          © 2026 {settings.companyName}. All Rights Reserved. Built for health and wealth.
        </div>
      </footer>
    </div>
  );
};

export const DashboardLayout: React.FC<LayoutProps> = ({ children, setView, currentView }) => {
  const { currentUser, logout, settings, cart, notifications, markNotificationsAsRead } = useApp();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!currentUser) return null;

  const myNotifications = notifications.filter(n => 
      n.userId === currentUser.id || 
      n.userId === 'ALL' || 
      (currentUser.role === 'ADMIN' && n.userId === 'ADMIN')
  ).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  const unreadCount = myNotifications.filter(n => !n.read).length;

  const adminItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'admin_dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'admin_members', label: 'Members', icon: Users },
    { id: 'admin_financial', label: 'Finance', icon: Wallet },
    { id: 'admin_products', label: 'Inventory', icon: Package },
    { id: 'admin_orders', label: 'Orders', icon: ShoppingBag },
    { id: 'admin_complan', label: 'ComPlan', icon: Award },
    { id: 'admin_ranks', label: 'Rank Settings', icon: Award },
    { id: 'admin_livestudio', label: 'Live Studio Settings', icon: Video }, // NEW
    { id: 'admin_effectshop', label: 'Effect Shop Settings', icon: Star }, // NEW
    { id: 'admin_marketing', label: 'Marketing', icon: Layers },
    { id: 'admin_reviews', label: 'Feedback Review', icon: Star },
    { id: 'admin_tasks', label: 'Social Tasks', icon: CheckSquare },
    { id: 'admin_testimonies', label: 'Testimonies', icon: Megaphone },
    { id: 'admin_news', label: 'News Feed', icon: Newspaper },
    { id: 'admin_tickets', label: 'Support Ticket', icon: MessageSquare },
    { id: 'admin_customize', label: 'Customize UI', icon: Edit },
    { id: 'admin_system', label: 'System', icon: Settings },
  ];

  const memberItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'activation_code', label: 'Activation Codes', icon: Key },
    { id: 'wishlist', label: 'My Wishlist', icon: Heart },
    { id: 'shop', label: 'Product Shop', icon: ShoppingBag },
    { id: 'orders', label: 'My Orders', icon: Truck },
    { id: 'network', label: 'My Network', icon: Users },
    { id: 'live_studio', label: 'Live Studio', icon: Video }, // NEW
    { id: 'wallet', label: 'Wallet & Withdraw', icon: Wallet },
    { id: 'marketing_tools', label: 'Marketing Hub', icon: Layers },
    { id: 'my_landing_page', label: 'My Landing Page', icon: Globe },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'testimonies', label: 'My Testimonies', icon: Megaphone },
    { id: 'support_tickets', label: 'Support Helpdesk', icon: HelpCircle },
    { id: 'settings', label: 'My Settings', icon: Settings },
  ];

  let menuItems = [];

  if (currentUser.role === 'ADMIN') {
      menuItems = adminItems;
  } else {
      if (currentUser.status === 'ACTIVE') {
          menuItems = memberItems;
      } else {
          const allowedIds = ['home', 'dashboard', 'activation_code', 'wishlist', 'shop', 'orders', 'support_tickets', 'settings'];
          menuItems = memberItems.filter(item => allowedIds.includes(item.id));
      }
  }

  const handleLogout = () => {
    logout();
    setView('login');
  };

  const handleMarkAllRead = () => {
      markNotificationsAsRead(currentUser.role === 'ADMIN' ? 'ADMIN_ACTION' : currentUser.id);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300 z-50`}>
        <div className="p-4 flex items-center justify-between">
           <div onClick={() => setView('home')} className="flex items-center gap-2 cursor-pointer">
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <SaltIcon size={24} />
             </div>
             {isSidebarOpen && <span className="font-bold text-indigo-900 truncate">{settings.companyName}</span>}
           </div>
           <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-gray-100 rounded text-gray-400">
             {isSidebarOpen ? <Menu size={20}/> : <Menu size={20}/>}
           </button>
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition font-medium ${currentView === item.id ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              <item.icon size={20} className={currentView === item.id ? 'text-white' : 'text-gray-400'} />
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
           <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 transition font-bold">
             <LogOut size={20}/>
             {isSidebarOpen && <span>Logout</span>}
           </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-30">
           <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-800 capitalize">{currentView.replace(/_/g, ' ')}</h2>
              {currentUser.role === 'ADMIN' && <Badge color="indigo">ADMIN MODE</Badge>}
           </div>
           <div className="flex items-center gap-4">
              <button onClick={() => setView('cart')} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition group mr-2">
                <ShoppingBag size={22} />
                {cart?.length > 0 && <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold border-2 border-white animate-bounce">{(cart || []).length}</span>}
              </button>

              <div className="relative" ref={notifRef}>
                <button 
                    onClick={() => setShowNotifications(!showNotifications)} 
                    className={`relative p-2 rounded-full transition group mr-2 ${showNotifications ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Bell size={22} />
                  {unreadCount > 0 && <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold border-2 border-white animate-pulse">{unreadCount}</span>}
                </button>

                {showNotifications && (
                    <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-800">Notifications</h3>
                            {unreadCount > 0 && <button onClick={handleMarkAllRead} className="text-xs text-indigo-600 font-bold hover:underline">Mark all read</button>}
                        </div>
                        <div className="max-h-80 overflow-y-auto custom-scrollbar">
                            {myNotifications.length === 0 ? (
                                <div className="p-8 text-center text-gray-500 text-sm italic">No notifications yet.</div>
                            ) : (
                                myNotifications.map(n => {
                                    const isManagerBonus = n.message.includes("Manager Bonus") || n.title?.includes("Manager Bonus");
                                    return (
                                        <div key={n.id} className={`p-4 border-b last:border-0 hover:bg-gray-50 transition ${!n.read ? 'bg-blue-50/50' : ''} ${isManagerBonus ? 'bg-purple-50/80 border-purple-100' : ''}`}>
                                            <div className="flex gap-3">
                                                <div className={`mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                                    isManagerBonus ? 'bg-purple-100 text-purple-600' :
                                                    n.type === 'SUCCESS' ? 'bg-green-100 text-green-600' : 
                                                    n.type === 'ERROR' ? 'bg-red-100 text-red-600' : 
                                                    n.type === 'WARNING' ? 'bg-orange-100 text-orange-600' : 
                                                    'bg-blue-100 text-blue-600'
                                                }`}>
                                                    {isManagerBonus ? <Award size={16} /> :
                                                     n.type === 'SUCCESS' ? <CheckCircle size={16}/> : 
                                                     n.type === 'ERROR' ? <X size={16}/> : 
                                                     n.type === 'WARNING' ? <AlertCircle size={16}/> : 
                                                     <Info size={16}/>}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <h4 className={`text-sm font-bold ${isManagerBonus ? 'text-purple-900' : !n.read ? 'text-gray-900' : 'text-gray-600'}`}>{n.title}</h4>
                                                        <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">{new Date(n.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                    <p className={`text-xs mt-1 ${isManagerBonus ? 'text-purple-700 font-medium' : 'text-gray-500'}`}>{n.message}</p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
              </div>
              
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-bold text-gray-900 leading-none">{currentUser.fullName}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">{currentUser.rank}</span>
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-indigo-100 overflow-hidden shadow-sm bg-indigo-50 flex items-center justify-center cursor-pointer hover:border-indigo-600 transition" onClick={() => setView('settings')}>
                 <img src={currentUser.profilePhoto || `https://ui-avatars.com/api/?name=${currentUser.fullName}&background=random`} className="w-full h-full object-cover" />
              </div>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50/50 custom-scrollbar flex flex-col">
           <div className="flex-1">
            {children}
           </div>
           
           <footer className="mt-8 pt-8 pb-4 text-center text-xs text-gray-400 border-t border-gray-200">
              {currentUser.role === 'ADMIN' 
                ? "© 2026 GMN ASINdero. All Rights Reserved. Built for health and wealth. Develop By: CypherTech Project."
                : "© 2026 GMN ASINdero. All Rights Reserved. Built for health and wealth. CypherTech Project."}
           </footer>
        </div>
      </div>
    </div>
  );
};

const Badge: React.FC<{ children: React.ReactNode, color: string }> = ({ children, color }) => {
    const colorClasses: {[key: string]: string} = {
        green: 'bg-green-100 text-green-700',
        yellow: 'bg-yellow-100 text-yellow-700',
        red: 'bg-red-100 text-red-700',
        blue: 'bg-blue-100 text-blue-700',
        teal: 'bg-teal-100 text-teal-700',
        gray: 'bg-gray-100 text-gray-700',
        indigo: 'bg-indigo-100 text-indigo-700',
        purple: 'bg-purple-100 text-purple-700',
    };
    return (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-tight ${colorClasses[color] || colorClasses.gray}`}>
            {children}
        </span>
    );
};