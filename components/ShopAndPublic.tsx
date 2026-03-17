import React, { useState, useMemo, useEffect } from 'react';
import { useApp, getGtrPayUrl } from '../services/AppContext';
import { Product } from '../types';
import { ShoppingCart, CheckCircle, Truck, Info, CreditCard, RefreshCw, ShieldCheck, LogIn, ChevronRight, ChevronLeft, Share2, ThumbsUp, Shield, Award, TrendingUp, Heart, Star, Plus, MinusCircle, PlusCircle, X, Facebook, Instagram, Video, Link as LinkIcon, Check, Filter, Trash2, Brain, Activity, Bell, PlayCircle, Zap, ArrowRight } from 'lucide-react';

export const CartView: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
    const { cart, removeFromCart, checkout, currentUser, settings } = useApp();
    const [step, setStep] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState<'WALLET' | 'GCASH' | 'MAYA' | 'COD'>('COD');
    const [shippingFeeMethod, setShippingFeeMethod] = useState<'WALLET' | 'COD'>('COD');
    const [paymentAccount, setPaymentAccount] = useState(currentUser?.phoneNumber || '');
    const [proof, setProof] = useState({ sender: currentUser?.fullName || '', refNum: '' });
    const [loading, setLoading] = useState(false);

    const subtotal = cart.reduce((sum, item) => {
        const price = currentUser?.status === 'ACTIVE' ? item.product.memberPrice : item.product.price;
        return sum + (price * item.quantity);
    }, 0);

    useEffect(() => {
        if (currentUser) {
            setProof(prev => ({ ...prev, sender: currentUser.fullName }));
            const totalAvailable = (currentUser.balances?.wallet || 0) + (currentUser.balances?.activation || 0);
            if (totalAvailable >= subtotal && subtotal > 0) {
                setPaymentMethod('WALLET');
                setShippingFeeMethod('WALLET');
            }
        }
    }, [currentUser, subtotal]);

    const handleCheckout = async () => {
        if (!currentUser) { setView('login'); return; }
        
        if (!settings.autoPaymentEnabled && paymentMethod !== 'WALLET' && paymentMethod !== 'COD' && (!proof.sender || !proof.refNum)) {
             return alert("Please fill your sender name and reference number.");
        }

        setLoading(true);
        const pSender = settings.autoPaymentEnabled ? { sender: 'Auto', refNum: 'AUTO_GTRPAY' } : proof;
        const result = await checkout(paymentMethod, (paymentMethod === 'GCASH' || paymentMethod === 'MAYA') ? pSender : undefined, shippingFeeMethod, paymentAccount);
        setLoading(false);

        if (result === 'MISSING_PROFILE') {
            alert("Please update your Shipping Address and Contact Number before checkout.");
            setView('settings');
        } else if (result === 'INSUFFICIENT_FUNDS_BUFFER') {
            alert("Insufficient Funds! You need a buffer amount for potential Shipping Fees.");
            setView('wallet'); 
        } else if (result && result !== 'FAILED') {
            if (settings.autoPaymentEnabled && (paymentMethod === 'GCASH' || paymentMethod === 'MAYA')) {
                window.open(getGtrPayUrl(result, subtotal), '_blank');
                alert("Redirecting to GTRPay... Order placed as pending.");
            } else {
                alert("Order placed successfully!");
            }
            setView('orders');
        } else {
            alert("Checkout failed. Please try again.");
        }
    };

    if (cart.length === 0) return (
        <div className="flex flex-col items-center justify-center py-20 animate-in fade-in">
            <div className="bg-gray-100 p-8 rounded-full mb-6"><ShoppingCart size={64} className="text-gray-400"/></div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8">Add some products to your cart and they will appear here.</p>
            <button onClick={() => setView('shop')} className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition shadow-lg">Back to Shop</button>
        </div>
    );

    const availableWallet = currentUser ? (currentUser.balances.wallet + currentUser.balances.activation) : 0;

    return (
        <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom duration-500">
            <div className="flex items-center justify-between mb-8 relative">
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -z-10"></div>
                {[1, 2, 3].map(s => (
                    <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition ${step >= s ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-400 border-gray-200'}`}>
                        {step > s ? <Check size={20}/> : s}
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2"><ShoppingCart className="text-indigo-600"/> Review Items</h2>
                    <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                        {cart.map(item => (
                            <div key={item.product.id} className="p-4 border-b last:border-0 flex gap-4 items-center">
                                <img src={item.product.image} className="w-20 h-20 object-cover rounded-lg"/>
                                <div className="flex-1">
                                    <h3 className="font-bold text-gray-800">{item.product.name}</h3>
                                    <div className="text-sm text-gray-500">Qty: {item.quantity} × ₱{((currentUser?.status === 'ACTIVE' ? item.product.memberPrice : item.product.price) || 0).toLocaleString()}</div>
                                    <div className="text-[10px] text-purple-600 font-bold mt-1">Earn PV: {item.product.pv * item.quantity} | Pts: {item.product.rewardPoints * item.quantity}</div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-indigo-600">₱{(((currentUser?.status === 'ACTIVE' ? item.product.memberPrice : item.product.price) || 0) * item.quantity).toLocaleString()}</div>
                                    <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 hover:text-red-700 mt-1"><Trash2 size={16}/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 flex justify-between items-center">
                        <div>
                            <div className="text-sm text-indigo-600 font-bold uppercase">Estimated Total</div>
                            <div className="text-3xl font-bold text-gray-900">₱{(subtotal || 0).toLocaleString()}</div>
                        </div>
                        <button onClick={() => setStep(2)} className="bg-indigo-600 text-white px-10 py-4 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg flex items-center gap-2">Proceed to Payment <ChevronRight size={20}/></button>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2"><CreditCard className="text-indigo-600"/> Payment Preferences</h2>
                    
                    <div className="bg-white p-6 rounded-2xl border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><CreditCard size={20}/> Payment Method</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { id: 'COD', label: 'Cash on Delivery', icon: Truck, desc: 'Pay when items arrive.' },
                                { id: 'WALLET', label: 'E-Wallet / Credits', icon: CreditCard, desc: `Available: ₱${(availableWallet || 0).toLocaleString()}` },
                                { id: 'GCASH', label: 'GCash', icon: CreditCard, desc: 'Pay via GCash app.' },
                                { id: 'MAYA', label: 'Maya', icon: CreditCard, desc: 'Pay via Maya app.' }
                            ].map(m => (
                                <div 
                                    key={m.id} 
                                    onClick={() => setPaymentMethod(m.id as any)}
                                    className={`p-6 rounded-2xl border-2 cursor-pointer transition flex gap-4 items-center ${paymentMethod === m.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100 bg-white hover:border-indigo-200'}`}
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${paymentMethod === m.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                        <m.icon size={24}/>
                                    </div>
                                    <div>
                                        <div className="font-bold">{m.label}</div>
                                        <div className="text-xs text-gray-500">{m.desc}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 mt-4">
                        <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2"><Truck size={20}/> Shipping Fee Payment Option</h3>
                        <div className="flex flex-col md:flex-row gap-4">
                             <label className={`flex-1 border p-4 rounded-xl cursor-pointer flex items-center gap-2 ${shippingFeeMethod === 'COD' ? 'border-indigo-600 bg-indigo-50' : 'bg-white'}`}>
                                <input type="radio" name="sf_method" checked={shippingFeeMethod === 'COD'} onChange={() => setShippingFeeMethod('COD')} className="accent-indigo-600"/>
                                <div>
                                    <div className="font-bold">COD (Cash on Delivery)</div>
                                    <div className="text-xs text-gray-500">Pay shipping fee when item arrives</div>
                                </div>
                             </label>
                             <label className={`flex-1 border p-4 rounded-xl cursor-pointer flex items-center gap-2 ${shippingFeeMethod === 'WALLET' ? 'border-indigo-600 bg-indigo-50' : 'bg-white'}`}>
                                <input type="radio" name="sf_method" checked={shippingFeeMethod === 'WALLET'} onChange={() => setShippingFeeMethod('WALLET')} className="accent-indigo-600"/>
                                <div>
                                    <div className="font-bold">Wallet Balance</div>
                                    <div className="text-xs text-gray-500">Auto-deduct from wallet (requires buffer)</div>
                                </div>
                             </label>
                        </div>
                    </div>

                    {(paymentMethod === 'GCASH' || paymentMethod === 'MAYA') && !settings.autoPaymentEnabled && (
                        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 space-y-4 flex flex-col md:flex-row items-center gap-4 animate-in fade-in">
                            <div className="flex-1">
                                <div className="font-bold text-blue-800 flex items-center gap-2 mb-2"><Info size={18}/> Payment Instructions</div>
                                <p className="text-sm text-blue-700 mb-2">Please send exactly <strong>₱{(subtotal || 0).toLocaleString()}</strong> to the details below:</p>
                                <div className="bg-white p-4 rounded-xl border border-blue-200 font-mono text-sm whitespace-pre-wrap mb-4">{settings.depositDetails}</div>
                                <input className="w-full border p-3 rounded-lg" placeholder={`Sender ${paymentMethod} Name`} value={proof.sender} onChange={e => setProof({...proof, sender: e.target.value})}/>
                                <input className="w-full border p-3 rounded-lg mt-3" placeholder="Reference Number" value={proof.refNum} onChange={e => setProof({...proof, refNum: e.target.value})}/>
                                <input className="w-full border p-3 rounded-lg mt-3" placeholder={`Your ${paymentMethod} Contact #`} value={paymentAccount} onChange={e => setPaymentAccount(e.target.value)}/>
                            </div>
                            {paymentMethod === 'GCASH' && settings.manualPaymentQrCodeGcash && <img src={settings.manualPaymentQrCodeGcash} className="w-32 h-32 object-contain border rounded-lg bg-white shadow-sm" alt="GCash QR Code"/>}
                            {paymentMethod === 'MAYA' && settings.manualPaymentQrCodeMaya && <img src={settings.manualPaymentQrCodeMaya} className="w-32 h-32 object-contain border rounded-lg bg-white shadow-sm" alt="Maya QR Code"/>}
                        </div>
                    )}

                    {(paymentMethod === 'GCASH' || paymentMethod === 'MAYA') && settings.autoPaymentEnabled && (
                        <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-sm text-green-800 mt-4">
                            <div className="font-bold mb-1 flex items-center gap-2"><ShieldCheck size={16}/> Auto Payment Enabled</div>
                            <p>You will be securely redirected to GTRPay to complete your payment of ₱{(subtotal || 0).toLocaleString()} upon checkout.</p>
                        </div>
                    )}

                    <div className="flex gap-4 mt-6">
                        <button onClick={() => setStep(1)} className="flex-1 bg-white border border-gray-300 py-4 rounded-xl font-bold hover:bg-gray-50 transition">Back</button>
                        <button onClick={() => setStep(3)} className="flex-[2] bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg">Review Order</button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2"><CheckCircle className="text-indigo-600"/> Confirm Checkout</h2>
                    <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-gray-500 uppercase text-xs mb-1">Shipping Details</h3>
                                <p className="text-gray-900 font-bold">{currentUser?.fullName}</p>
                                <p className="text-gray-800 font-medium">{currentUser?.address || <span className="text-red-500">Missing Address</span>}</p>
                                <p className="text-gray-600 text-sm">{currentUser?.phoneNumber || <span className="text-red-500">Missing Contact #</span>}</p>
                            </div>
                            <div className="text-right space-y-2">
                                <div>
                                    <h3 className="font-bold text-gray-500 uppercase text-xs mb-1">Payment Method</h3>
                                    <p className="text-indigo-600 font-bold">{paymentMethod}</p>
                                    {(paymentMethod === 'GCASH' || paymentMethod === 'MAYA') && paymentAccount && !settings.autoPaymentEnabled && <p className="text-xs text-gray-500">Acct: {paymentAccount}</p>}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-500 uppercase text-xs mb-1">Shipping Fee</h3>
                                    <p className="text-orange-600 font-bold">{shippingFeeMethod}</p>
                                </div>
                            </div>
                        </div>
                        <hr />
                        <div className="space-y-2">
                             {cart.map(i => (
                                 <div key={i.product.id} className="flex justify-between text-sm">
                                     <span className="text-gray-600">{i.product.name} (x{i.quantity})</span>
                                     <span className="font-bold">₱{(((currentUser?.status === 'ACTIVE' ? i.product.memberPrice : i.product.price) || 0) * i.quantity).toLocaleString()}</span>
                                 </div>
                             ))}
                        </div>
                        <hr />
                        <div className="flex justify-between items-center pt-2">
                             <div className="flex flex-col">
                                 <span className="text-xl font-bold text-gray-900">Total</span>
                                 <span className="text-xs text-gray-400">+ Shipping Fee (To be calculated)</span>
                             </div>
                             <span className="text-3xl font-extrabold text-indigo-600">₱{(subtotal || 0).toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button onClick={() => setStep(2)} className="flex-1 bg-white border border-gray-300 py-4 rounded-xl font-bold hover:bg-gray-50 transition">Back</button>
                        
                        {!currentUser ? (
                            <button 
                                onClick={() => setView('login')} 
                                className="flex-[2] bg-orange-600 text-white py-4 rounded-xl font-bold hover:bg-orange-700 transition shadow-lg flex items-center justify-center gap-2"
                            >
                                <LogIn size={20}/> Login to Complete Checkout
                            </button>
                        ) : (
                            <button 
                                onClick={handleCheckout} 
                                disabled={loading}
                                className={`flex-[2] py-4 rounded-xl font-bold text-white transition shadow-lg flex items-center justify-center gap-2 ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                            >
                                {loading ? <><RefreshCw className="animate-spin" size={20}/> Processing...</> : <><ShieldCheck size={20}/> {settings.autoPaymentEnabled && (paymentMethod === 'GCASH' || paymentMethod === 'MAYA') ? 'Proceed to GTRPay Secure Checkout' : 'Place Secure Order'}</>}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export const NewsStoryView: React.FC<{ newsId: string, setView: (v: string) => void }> = ({ newsId, setView }) => {
    const { news } = useApp();
    const story = news.find(n => n.id === newsId);

    if (!story) return <div className="text-center py-20 text-gray-500">News story not found.</div>;

    return (
        <div className="max-w-4xl mx-auto animate-in fade-in">
            <button onClick={() => setView('home')} className="flex items-center gap-2 text-indigo-600 font-bold mb-6 hover:underline"><ChevronLeft size={18}/> Back to Home</button>
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                {story.imageUrl && <img src={story.imageUrl} className="w-full h-[400px] object-cover"/>}
                <div className="p-8 md:p-12">
                    <div className="text-sm text-indigo-500 font-bold mb-4 uppercase tracking-widest">{new Date(story.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-8 leading-tight">{story.title}</h1>
                    <div className="prose prose-indigo max-w-none text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">
                        {story.content}
                    </div>
                    <div className="mt-12 pt-8 border-t flex justify-between items-center text-gray-400 text-sm">
                        <span>Posted by GMN Admin</span>
                        <div className="flex gap-4">
                            <button className="hover:text-indigo-600 transition"><Share2 size={18}/></button>
                            <button className="hover:text-indigo-600 transition"><ThumbsUp size={18}/></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const PersonalLandingPage: React.FC<{ sponsorUsername: string, setView: (v: string) => void }> = ({ sponsorUsername, setView }) => {
    const { users, products, reviews, orders, pointTransactions, withdrawals, walletHistory } = useApp();
    const sponsor = users.find(u => u.username === sponsorUsername);

    const timeline = useMemo(() => {
        const events: {text: string, time: number, priority: number}[] = [];
        const regularUsers = users.filter(u => u.role !== 'ADMIN' && u.username.toLowerCase() !== 'admin');
        
        regularUsers.forEach(u => { events.push({ text: `👋 New member @${u.username} joined the community!`, time: new Date(u.joinedAt).getTime(), priority: 10 }); });
        
        orders.forEach(o => {
            const user = regularUsers.find(x => x.id === o.userId);
            if (user) {
                events.push({ text: `🛍️ @${user.username} successfully purchased products!`, time: new Date(o.createdAt).getTime(), priority: 20 });
                if (o.status === 'DELIVERED') { events.push({ text: `📦 @${user.username}'s order has been successfully delivered!`, time: new Date(o.createdAt).getTime() + 1000, priority: 20 }); }
            }
        });

        // PRIORITY: Withdrawals, Bonuses, Points
        withdrawals.filter(w => w.status === 'APPROVED').forEach(w => {
            const user = regularUsers.find(x => x.id === w.userId);
            if (user) events.push({ text: `💸 @${user.username} successfully withdrew ₱${(w.amount || 0).toLocaleString()}!`, time: new Date(w.createdAt).getTime(), priority: 100 });
        });

        pointTransactions.forEach(p => {
            const user = regularUsers.find(x => x.id === p.userId);
            if (user) {
                if (p.type === 'EARNED') events.push({ text: `⭐ @${user.username} earned ${Math.abs(p.amount)} points!`, time: new Date(p.createdAt).getTime(), priority: 80 });
                if (p.type === 'CONVERTED') events.push({ text: `🔄 @${user.username} successfully converted points to cash!`, time: new Date(p.createdAt).getTime(), priority: 90 });
            }
        });

        walletHistory.forEach(w => {
             const user = regularUsers.find(x => x.id === w.userId);
             if (user) {
                 if (w.type.includes('BONUS') || w.type.includes('COMMISSION')) {
                     events.push({ text: `💰 @${user.username} received a ${w.type.replace(/_/g, ' ')}!`, time: new Date(w.createdAt).getTime(), priority: 100 });
                 }
             }
        });
        
        // Prioritize highest priority first, then most recent
        const sorted = events.sort((a, b) => {
            if (a.priority !== b.priority) return b.priority - a.priority;
            return b.time - a.time;
        });
        
        return sorted.length > 0 ? sorted.slice(0, 50) : [{text: "🚀 Welcome to the fastest growing MLM community!", time: Date.now(), priority: 100}];
    }, [users, orders, withdrawals, pointTransactions, walletHistory]);

    const [notifIndex, setNotifIndex] = useState(0);
    const [isNotifVisible, setIsNotifVisible] = useState(true);

    useEffect(() => {
        if (timeline.length <= 1) return;
        const interval = setInterval(() => {
            setIsNotifVisible(false); 
            setTimeout(() => {
                setNotifIndex(prev => (prev + 1) % timeline.length);
                setIsNotifVisible(true); 
            }, 500); 
        }, 5000); 
        
        return () => clearInterval(interval);
    }, [timeline.length]);

    const currentNotif = timeline[notifIndex]?.text || "🚀 Welcome!";

    const getYoutubeEmbed = (url: string) => {
        if (!url) return '';
        try { 
            const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/);
            return (match && match[1]) ? `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1&autoplay=1` : url; 
        } catch (e) { return url; }
    };

    if (!sponsor) return <div className="text-center py-20 text-gray-500">Community leader not found.</div>;

    const top3Products = products.slice(0, 3);
    const getAvgRating = (pid: string) => {
        const productReviews = reviews.filter(r => r.productId === p.id && r.status === 'APPROVED');
        if (productReviews.length === 0) return 5; 
        return productReviews.reduce((a, b) => a + b.rating, 0) / productReviews.length;
    };

    return (
        <div className="min-h-screen bg-slate-50 relative pb-10 font-sans selection:bg-indigo-500 selection:text-white">
            {/* FLOATING LIVE NOTIFICATION TOAST - Bottom Left Priority */}
            <div className={`fixed bottom-6 left-4 md:left-6 bg-white/90 backdrop-blur-xl border border-white/50 shadow-[0_10px_40px_rgba(0,0,0,0.1)] py-3 px-5 rounded-2xl z-50 flex items-center gap-3 max-w-sm transition-all duration-500 transform ${isNotifVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-600 text-white rounded-full flex items-center justify-center shrink-0 shadow-inner shadow-white/20">
                    <Bell size={18} className="animate-bounce" />
                </div>
                <div className="text-sm font-bold text-slate-800 leading-tight drop-shadow-sm">{currentNotif}</div>
            </div>

            {/* TOP ALERT BAR */}
            <div className="bg-gradient-to-r from-rose-600 via-red-600 to-rose-600 text-white text-center py-2 text-[10px] md:text-sm font-bold tracking-widest uppercase shadow-md relative z-10 animate-pulse">
                🔥 ATTENTION: Exclusive VIP Invitation from {sponsor.fullName} 🔥
            </div>

            {/* NEW SPONSOR VIP TOP BAR (GLASSMORPHISM) */}
            <div className="sticky top-0 z-40 w-full transition-all duration-300 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
                 <div className="container mx-auto px-4 py-3 md:py-4 max-w-6xl flex justify-between items-center">
                     <div className="flex items-center gap-3 md:gap-5">
                         <div className="relative">
                             <img src={sponsor.profilePhoto || `https://ui-avatars.com/api/?name=${sponsor.fullName}`} className="w-12 h-12 md:w-16 md:h-16 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)] border-2 border-indigo-400 object-cover" alt="Sponsor Profile"/>
                             <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 md:w-5 md:h-5 rounded-full border-2 border-slate-900 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]" title="Online Now"></div>
                         </div>
                         <div className="text-left">
                             <div className="text-[10px] md:text-xs text-indigo-300 uppercase font-black tracking-widest mb-0.5 drop-shadow">Your Executive Sponsor</div>
                             <div className="font-bold text-sm md:text-xl text-white flex flex-wrap items-center gap-2 drop-shadow-md">
                                 {sponsor.fullName}
                                 <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[9px] md:text-[11px] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-[0_0_10px_rgba(99,102,241,0.5)] border border-indigo-400/50">
                                     <Shield size={12}/> {sponsor.rank}
                                 </span>
                             </div>
                         </div>
                     </div>
                     <button onClick={() => { localStorage.setItem('asindero_sponsor_ref', sponsor.username); setView('register'); }} className="hidden sm:flex bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white text-xs md:text-sm font-black px-6 md:px-8 py-2.5 md:py-3 rounded-full shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] transition-all items-center gap-2 transform hover:scale-105 border border-white/20">
                         Join Team <ChevronRight size={18} strokeWidth={3}/>
                     </button>
                 </div>
            </div>

            {/* CINEMATIC HERO SECTION (Dark Mode VSL Style) */}
            <section className="relative pt-16 pb-24 md:pt-24 md:pb-32 overflow-hidden bg-slate-950 border-b-8 border-indigo-600">
                {/* Ambient glowing blobs */}
                <div className="absolute top-0 left-1/4 w-[30rem] h-[30rem] bg-indigo-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-purple-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 pointer-events-none"></div>
                
                <div className="container mx-auto px-4 relative z-10 max-w-5xl text-center">
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-purple-200 mb-6 tracking-tight px-2 drop-shadow-sm">
                        {sponsor.landingPageHeadline || `Discover The Ultimate System With ${sponsor.fullName}`}
                    </h1>
                    <p className="text-lg md:text-2xl text-yellow-400 mb-12 max-w-3xl mx-auto leading-relaxed font-bold px-4 drop-shadow-md">
                        {sponsor.landingPageDescription || "Discover the perfect blend of health and wealth. Join my team at GMN ASINdero today!"}
                    </p>

                    {/* VIDEO CONTAINER WITH GLOW */}
                    {sponsor.landingPageVideo ? (
                        <div className="relative mx-auto max-w-4xl mb-14 px-2 group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-30 group-hover:opacity-70 transition duration-1000 group-hover:duration-300"></div>
                            <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                                <iframe src={getYoutubeEmbed(sponsor.landingPageVideo)} className="w-full h-full absolute inset-0 z-10" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                            </div>
                        </div>
                    ) : (
                        <div className="relative mx-auto max-w-4xl mb-14 px-2 group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-slate-700 to-slate-800 rounded-2xl blur opacity-30"></div>
                            <div className="relative aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-white/5 flex flex-col items-center justify-center text-slate-500">
                                <PlayCircle size={72} className="mb-4 opacity-50"/>
                                <p className="font-bold tracking-widest uppercase">Video Presentation Coming Soon</p>
                            </div>
                        </div>
                    )}

                    {/* MASSIVE "GOD-TIER" CALL TO ACTION */}
                    <div className="flex flex-col items-center justify-center relative z-20">
                        <button 
                            onClick={() => { localStorage.setItem('asindero_sponsor_ref', sponsor.username); setView('register'); }}
                            className="relative group inline-flex items-center justify-center px-8 py-5 md:px-14 md:py-6 text-xl md:text-3xl font-black text-white transition-all duration-300 ease-in-out bg-gradient-to-r from-green-500 to-emerald-600 rounded-full shadow-[0_0_40px_rgba(34,197,94,0.5)] hover:shadow-[0_0_70px_rgba(34,197,94,0.7)] hover:scale-105 overflow-hidden border border-white/20 w-11/12 md:w-auto"
                        >
                            <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-white rounded-full group-hover:w-full group-hover:h-full opacity-10"></span>
                            <span className="relative flex items-center gap-3">YES! I WANT TO START NOW <ChevronRight size={32} strokeWidth={4} className="hidden md:block animate-pulse"/></span>
                        </button>
                        <p className="mt-6 text-sm md:text-base text-slate-400 font-bold flex items-center gap-2 tracking-wide uppercase">
                            <Zap size={16} className="text-yellow-400"/> Secure your VIP spot in {sponsor.fullName}'s team today!
                        </p>
                    </div>
                </div>
            </section>

            {/* INSIGHTS SECTION */}
            <section className="py-24 bg-slate-50 relative">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="flex flex-col items-center gap-3 mb-16 text-center">
                        <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-2 shadow-inner"><Brain size={32}/></div>
                        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Why Choose Our System?</h2>
                        <div className="w-24 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full mt-2"></div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-10">
                        <div className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative group hover:-translate-y-2 transition-all duration-500 overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10 group-hover:bg-indigo-100 transition-colors"></div>
                            <div className="absolute -top-6 -left-4 text-8xl text-indigo-50 font-serif opacity-80 group-hover:text-indigo-100 transition duration-300">"</div>
                            <h3 className="text-2xl font-bold text-slate-800 mb-4 relative z-10">The Wealth of Health</h3>
                            <p className="text-slate-600 font-medium leading-relaxed relative z-10 text-lg">Health is the greatest wealth you can accumulate. Invest in your body today with our premium organic products, and it will pay true dividends tomorrow.</p>
                        </div>
                        <div className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative group hover:-translate-y-2 transition-all duration-500 overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-[100px] -z-10 group-hover:bg-purple-100 transition-colors"></div>
                            <div className="absolute -top-6 -left-4 text-8xl text-purple-50 font-serif opacity-80 group-hover:text-purple-100 transition duration-300">"</div>
                            <h3 className="text-2xl font-bold text-slate-800 mb-4 relative z-10">Exponential Growth</h3>
                            <p className="text-slate-600 font-medium leading-relaxed relative z-10 text-lg">Success in business is about consistency. Our structured duplication model empowers you to grow your network exponentially and completely sustainably.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURED PRODUCTS */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="text-center mb-16 flex flex-col items-center">
                        <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">Premium Featured Products</h3>
                        <p className="text-slate-500 mt-4 text-lg max-w-2xl">Highly rated, results-driven items chosen by our top community leaders.</p>
                        <div className="w-24 h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full mt-6"></div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {top3Products.map(p => {
                            const rating = getAvgRating(p.id);
                            const revCount = reviews.filter(r => r.productId === p.id && r.status === 'APPROVED').length || (Math.floor(Math.random() * 50) + 10); 
                            
                            return (
                            <div key={p.id} className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-lg hover:shadow-2xl shadow-slate-200/50 transition-all duration-500 transform hover:-translate-y-2 flex flex-col group">
                                <div className="h-56 relative bg-slate-50 overflow-hidden">
                                    <img src={p.image} className="w-full h-full object-cover transform group-hover:scale-110 transition duration-700 ease-in-out" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold text-indigo-700 shadow-md flex items-center gap-1.5">
                                        <Star size={14} className="fill-yellow-400 text-yellow-400"/> {rating.toFixed(1)} ({revCount})
                                    </div>
                                </div>
                                <div className="p-8 flex-1 flex flex-col">
                                    <div className="text-xs text-indigo-500 font-black uppercase tracking-widest mb-2">{p.category}</div>
                                    <h4 className="font-bold text-slate-900 text-xl mb-3 line-clamp-1">{p.name}</h4>
                                    <p className="text-sm text-slate-500 line-clamp-2 mb-6 leading-relaxed flex-1">{p.description}</p>
                                    
                                    <div className="flex justify-between items-end mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Retail Price</div>
                                            <div className="font-black text-2xl text-slate-900">₱{(p.price || 0).toLocaleString()}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Member Value</div>
                                            <div className="text-xs font-bold text-purple-700 bg-purple-100 px-2.5 py-1 rounded-md border border-purple-200 shadow-sm">PV: {p.pv}</div>
                                        </div>
                                    </div>
                                    
                                    <button 
                                        onClick={() => { localStorage.setItem('asindero_sponsor_ref', sponsor.username); setView('register'); }}
                                        className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-sm hover:bg-indigo-600 transition-colors duration-300 flex items-center justify-center gap-2 shadow-lg"
                                    >
                                        <ShoppingCart size={18}/> Get This & Join Team
                                    </button>
                                </div>
                            </div>
                        )})}
                    </div>
                </div>
            </section>

            {/* ABOUT / FOOTER SECTION */}
            <section className="py-24 bg-slate-950 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-50"></div>
                <div className="container mx-auto px-4 relative z-10">
                     <div className="max-w-5xl mx-auto space-y-16">
                        <div className="text-center">
                            <h2 className="text-4xl font-black mb-6 tracking-tight">About GMN ASINdero</h2>
                            <p className="text-slate-400 leading-relaxed text-lg max-w-3xl mx-auto">GMN ASINdero is a purpose-driven health and wealth community built on uncompromising quality, profound trust, and highly sustainable growth. We focus on true community building, immense product value, and long-term ethical scaling.</p>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-8 text-center">
                             {[
                                 { icon: Shield, title: 'Premium Products', desc: 'Natural products like Rock Salt, Herbal Coffee, and Salt Soap designed for daily wellness.' },
                                 { icon: Award, title: 'Sustainable Growth', desc: 'A structured system that values consistency and ethical team building.' },
                                 { icon: TrendingUp, title: 'Real Earning', desc: 'Create real opportunities through genuine product consumption and network bonuses.' }
                             ].map((item, i) => (
                                 <div key={i} className="p-8 rounded-[2rem] border border-white/5 bg-white/[0.02] backdrop-blur-sm flex flex-col items-center hover:bg-white/[0.05] transition duration-300">
                                     <div className="w-20 h-20 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(99,102,241,0.2)] border border-indigo-500/30"><item.icon size={32}/></div>
                                     <h3 className="font-bold text-2xl mb-4 text-white tracking-tight">{item.title}</h3>
                                     <p className="text-slate-400 text-base leading-relaxed">{item.desc}</p>
                                 </div>
                             ))}
                        </div>

                        <div className="pt-16 mt-16 border-t border-white/10 text-center flex flex-col items-center">
                            <p className="text-slate-500 font-medium mb-6">Ready to change your life?</p>
                            <button 
                                onClick={() => { localStorage.setItem('asindero_sponsor_ref', sponsor.username); setView('register'); }}
                                className="bg-white text-slate-900 px-10 py-4 rounded-full font-black hover:bg-indigo-50 hover:scale-105 transition-all duration-300 flex items-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                            >
                                Create Free Account <ArrowRight size={20}/>
                            </button>
                        </div>
                     </div>
                </div>
            </section>
        </div>
    );
};

export const ShopView: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
  const { products, addToCart, currentUser, toggleWishlist, submitReview, reviews } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [shareModal, setShareModal] = useState<Product | null>(null);

  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [minPv, setMinPv] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'PRICE_ASC' | 'PRICE_DESC' | 'NAME' | 'POPULAR'>('POPULAR');
  const [showFilters, setShowFilters] = useState(false);

  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const categories = ['ALL', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = useMemo(() => {
      let result = products.filter(p => {
          if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
          const price = currentUser?.status === 'ACTIVE' ? p.memberPrice : p.price;
          if (price < priceRange[0] || price > priceRange[1]) return false;
          if (p.pv < minPv) return false;
          if (inStockOnly && p.stock <= 0) return false;
          return true;
      });

      if (sortBy === 'PRICE_ASC') result.sort((a, b) => (currentUser?.status === 'ACTIVE' ? a.memberPrice : a.price) - (currentUser?.status === 'ACTIVE' ? b.memberPrice : b.price));
      else if (sortBy === 'PRICE_DESC') result.sort((a, b) => (currentUser?.status === 'ACTIVE' ? b.memberPrice : b.price) - (currentUser?.status === 'ACTIVE' ? a.memberPrice : a.price));
      else if (sortBy === 'NAME') result.sort((a, b) => a.name.localeCompare(b.name));
      else if (sortBy === 'POPULAR') result.sort((a, b) => a.stock - b.stock); 

      return result;
  }, [products, selectedCategory, priceRange, minPv, inStockOnly, sortBy, currentUser]);

  const handleAddToCart = () => {
      if (selectedProduct) {
          addToCart(selectedProduct, qty);
          setSelectedProduct(null);
          setShowCheckoutModal(true);
          setQty(1);
      }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - left) / width) * 100;
      const y = ((e.clientY - top) / height) * 100;
      setZoomPos({ x, y });
  };

  const getProductReviews = (pid: string) => reviews.filter(r => r.productId === pid && r.status === 'APPROVED');
  const getAvgRating = (pid: string) => {
      const revs = getProductReviews(pid);
      if (revs.length === 0) return 0;
      return revs.reduce((a, b) => a + b.rating, 0) / revs.length;
  };

  const copyShareLink = (p: Product) => {
      const url = `${window.location.origin}/shop?product=${p.id}`;
      navigator.clipboard.writeText(url);
      alert("Product link copied to clipboard!");
      setShareModal(null);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      <div className={`md:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-24 space-y-6">
              <div>
                  <h3 className="font-bold text-lg mb-4 text-gray-800">Categories</h3>
                  <div className="space-y-2">
                      {categories.map(cat => (
                          <button 
                            key={cat} 
                            onClick={() => setSelectedCategory(cat)} 
                            className={`w-full text-left px-4 py-2 rounded-lg transition font-medium ${selectedCategory === cat ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-gray-100 text-gray-600'}`}
                          >
                              {cat}
                          </button>
                      ))}
                  </div>
              </div>
              <hr />
              <div>
                  <h3 className="font-bold text-sm mb-2 text-gray-700">Filters</h3>
                  <div className="space-y-3">
                      <div>
                          <label className="text-xs text-gray-500 block mb-1">Price Max: ₱{priceRange[1]}</label>
                          <input type="range" min="0" max="5000" step="100" value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])} className="w-full accent-indigo-600"/>
                      </div>
                      <div>
                          <label className="text-xs text-gray-500 block mb-1">Min PV: {minPv}</label>
                          <input type="range" min="0" max="100" step="5" value={minPv} onChange={e => setMinPv(Number(e.target.value))} className="w-full accent-indigo-600"/>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={inStockOnly} onChange={e => setInStockOnly(e.target.checked)} className="accent-indigo-600"/>
                          <span className="text-sm">In Stock Only</span>
                      </label>
                  </div>
              </div>
          </div>
      </div>

      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
             <button onClick={() => setShowFilters(!showFilters)} className="md:hidden flex items-center gap-2 bg-white border px-4 py-2 rounded shadow-sm text-sm font-bold"><Filter size={16}/> Filters</button>
             <div className="flex items-center gap-2 ml-auto">
                 <span className="text-sm text-gray-500 hidden sm:inline">Sort By:</span>
                 <select className="border p-2 rounded text-sm bg-white" value={sortBy} onChange={e => setSortBy(e.target.value as any)}>
                     <option value="POPULAR">Popularity</option>
                     <option value="PRICE_ASC">Price: Low to High</option>
                     <option value="PRICE_DESC">Price: High to Low</option>
                     <option value="NAME">Name</option>
                 </select>
             </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => {
                const avgRating = getAvgRating(product.id);
                const isWishlisted = currentUser?.wishlist?.includes(product.id);
                return (
                <div key={product.id} className="bg-white rounded-xl shadow-sm hover:shadow-xl transition duration-300 border border-gray-100 overflow-hidden flex flex-col group relative">
                    <div className="h-48 bg-gray-100 relative overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(product)}>
                        <img src={product.image} className="w-full h-full object-cover transform group-hover:scale-110 transition duration-500" />
                        {product.stock <= 0 && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold backdrop-blur-sm">OUT OF STOCK</div>}
                    </div>
                    
                    <button 
                        onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                        className={`absolute top-2 right-2 p-2 rounded-full shadow-md z-10 transition ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-gray-400 hover:text-red-500'}`}
                    >
                        <Heart size={18} fill={isWishlisted ? "currentColor" : "none"}/>
                    </button>

                    <div className="p-4 flex-1 flex flex-col">
                        <div className="text-xs text-indigo-500 font-bold uppercase mb-1">{product.category}</div>
                        <h3 className="font-bold text-gray-800 mb-1 cursor-pointer hover:text-indigo-600" onClick={() => setSelectedProduct(product)}>{product.name}</h3>
                        
                        <div className="flex items-center gap-1 mb-2">
                            {[1,2,3,4,5].map(s => <Star key={s} size={12} className={s <= avgRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />)}
                            <span className="text-xs text-gray-400">({getProductReviews(product.id).length})</span>
                        </div>

                        <p className="text-xs text-gray-500 mb-3 flex-1 line-clamp-2">{product.description}</p>
                        
                        <div className="flex justify-between items-end mt-auto">
                            <div>
                                <div className="font-bold text-lg text-gray-900">₱{((currentUser?.status === 'ACTIVE' ? product.memberPrice : product.price) || 0).toLocaleString()}</div>
                                <div className="text-xs text-purple-600 font-bold">PV: {product.pv} | Pts: {product.rewardPoints}</div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setShareModal(product)} className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition">
                                    <Share2 size={18}/>
                                </button>
                                <button onClick={() => { setSelectedProduct(product); }} className={`p-2 rounded-full text-white transition ${product.stock > 0 ? 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200' : 'bg-gray-300 cursor-not-allowed'}`}>
                                    <Plus size={20}/>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )})}
        </div>
      </div>

      {selectedProduct && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in overflow-y-auto">
              <div className="bg-white rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
                  <div className="md:w-1/2 bg-gray-100 relative group overflow-hidden h-96 md:h-auto"
                       onMouseMove={handleMouseMove}
                       onMouseEnter={() => setIsZoomed(true)}
                       onMouseLeave={() => setIsZoomed(false)}
                  >
                       <img 
                            src={selectedProduct.image} 
                            className={`w-full h-full object-cover transition-transform duration-200 origin-center ${isZoomed ? 'scale-150' : 'scale-100'}`}
                            style={isZoomed ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : {}}
                       />
                       <button onClick={() => setSelectedProduct(null)} className="absolute top-4 left-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition md:hidden"><X size={20}/></button>
                  </div>
                  <div className="md:w-1/2 p-6 flex flex-col overflow-y-auto">
                       <div className="flex justify-between items-start mb-2">
                           <div>
                               <h2 className="text-2xl font-bold text-gray-900">{selectedProduct.name}</h2>
                               <div className="text-sm text-indigo-600 font-bold uppercase">{selectedProduct.category}</div>
                           </div>
                           <button onClick={() => setSelectedProduct(null)} className="text-gray-400 hover:text-gray-600 hidden md:block"><X size={24}/></button>
                       </div>
                       
                       <div className="flex items-center gap-1 mb-4">
                            {[1,2,3,4,5].map(s => <Star key={s} size={16} className={s <= getAvgRating(selectedProduct.id) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />)}
                            <span className="text-sm text-gray-500 ml-2">{getProductReviews(selectedProduct.id).length} Reviews</span>
                       </div>

                       <div className="text-3xl font-bold text-gray-900 mb-2">₱{((currentUser?.status === 'ACTIVE' ? selectedProduct.memberPrice : selectedProduct.price) || 0).toLocaleString()}</div>
                       <p className="text-gray-600 text-sm mb-6 leading-relaxed">{selectedProduct.description}</p>
                       
                       <div className="flex items-center gap-4 mb-6">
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
                               {selectedProduct.stock > 0 ? <><ShoppingCart size={20}/> Add to Cart</> : 'Out of Stock'}
                           </button>
                       </div>

                       <div className="border-t pt-6 mt-auto">
                           <h3 className="font-bold mb-4">Reviews</h3>
                           <div className="space-y-4 mb-4 max-h-40 overflow-y-auto custom-scrollbar">
                               {getProductReviews(selectedProduct.id).map(r => (
                                   <div key={r.id} className="bg-gray-50 p-3 rounded-lg text-sm">
                                       <div className="flex justify-between items-center mb-1">
                                           <span className="font-bold">{r.username}</span>
                                           <div className="flex">{[1,2,3,4,5].map(s => <Star key={s} size={10} className={s <= r.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}/>)}</div>
                                       </div>
                                       <p className="text-gray-600">{r.comment}</p>
                                   </div>
                               ))}
                               {getProductReviews(selectedProduct.id).length === 0 && <p className="text-gray-400 italic text-sm">No reviews yet.</p>}
                           </div>
                           
                           {currentUser ? (
                               <div className="bg-gray-50 p-3 rounded-lg">
                                   <div className="flex gap-1 mb-2">
                                       {[1,2,3,4,5].map(s => <Star key={s} size={18} className={`cursor-pointer ${s <= reviewRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} onClick={() => setReviewRating(s)}/>)}
                                   </div>
                                   <div className="flex gap-2">
                                       <input className="flex-1 border p-2 rounded text-sm" placeholder="Write a review..." value={reviewComment} onChange={e => setReviewComment(e.target.value)}/>
                                       <button onClick={() => { submitReview(selectedProduct.id, reviewRating, reviewComment); setReviewComment(''); }} className="bg-indigo-600 text-white px-3 py-1 rounded text-xs font-bold">Post</button>
                                   </div>
                               </div>
                           ) : <div className="text-center text-xs text-gray-500">Login to write a review.</div>}
                       </div>
                  </div>
              </div>
          </div>
      )}

      {shareModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200">
               <div className="bg-white p-6 rounded-2xl w-full max-w-sm text-center shadow-2xl relative">
                   <button onClick={() => setShareModal(null)} className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 text-gray-500 transition"><X size={20}/></button>
                   <h3 className="text-xl font-bold mb-4">Share {shareModal.name}</h3>
                   <div className="grid grid-cols-2 gap-4">
                       <button onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${window.location.origin}/shop?product=${shareModal.id}`)} className="bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 flex flex-col items-center gap-1 transition">
                           <Facebook size={24}/> <span className="text-xs">Facebook</span>
                       </button>
                       <button onClick={() => { copyShareLink(shareModal); alert("Link copied! Paste in Instagram."); }} className="bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 text-white py-3 rounded-xl font-bold hover:opacity-90 flex flex-col items-center gap-1 transition">
                           <Instagram size={24}/> <span className="text-xs">Instagram</span>
                       </button>
                       <button onClick={() => { copyShareLink(shareModal); alert("Link copied! Paste in TikTok."); }} className="bg-black text-white py-3 rounded-xl font-bold hover:opacity-80 flex flex-col items-center gap-1 transition">
                           <Video size={24}/> <span className="text-xs">TikTok</span>
                       </button>
                       <button onClick={() => copyShareLink(shareModal)} className="bg-gray-200 text-gray-800 py-3 rounded-xl font-bold hover:bg-gray-300 flex flex-col items-center gap-1 transition">
                           <LinkIcon size={24}/> <span className="text-xs">Copy Link</span>
                       </button>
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