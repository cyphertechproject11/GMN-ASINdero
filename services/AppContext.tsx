import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, doc, getDoc, setDoc, query, where } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { db, auth } from '../firebase';
import { initializeFirebaseData } from './firebaseService';
import * as firebaseBackend from './firebaseBackend';
import { 
    User, Product, Order, FinancialRequest, TransactionHistory, 
    SystemSettings, SocialTask, TaskSubmission, Testimony, ActivationCode, 
    CodeRequest, ChatMessage, MarketingTool, SupportTicket, NewsItem, ProductReview,
    InventoryLog, Notification, ChatEffectSetting
} from '../types';

const DEFAULT_EFFECTS: ChatEffectSetting[] = [
    { id: 'fx_1', name: 'Lightning', className: 'effect-lightning', style: { color: '#38bdf8' }, price: 10, durationDays: 30 },
    { id: 'fx_2', name: 'Smoke', className: 'effect-smoke', style: { color: '#9ca3af' }, price: 10, durationDays: 30 },
    { id: 'fx_3', name: 'Fire', className: 'effect-fire', style: { color: '#ef4444' }, price: 10, durationDays: 30 },
    { id: 'fx_4', name: 'Glitter', className: 'effect-glitter', style: { color: '#f472b6' }, price: 10, durationDays: 30 },
    { id: 'fx_5', name: 'Ash', className: 'effect-ash', style: { color: '#4b5563', letterSpacing: '2px' }, price: 10, durationDays: 30 },
    { id: 'fx_6', name: 'Gold', className: 'effect-gold', style: { color: '#fbbf24', fontWeight: '900' }, price: 10, durationDays: 30 },
    { id: 'fx_7', name: 'Neon', className: 'effect-neon', style: { color: '#2dd4bf' }, price: 10, durationDays: 30 },
    { id: 'fx_8', name: 'Marker', className: 'effect-marker', style: { backgroundColor: '#fef08a', color: '#111827', padding: '0 6px', borderRadius: '4px' }, price: 10, durationDays: 30 },
    { id: 'fx_9', name: 'Burning', className: 'effect-burning', style: { color: '#ea580c' }, price: 10, durationDays: 30 },
    { id: 'fx_10', name: 'Bounce', className: 'effect-bounce', style: { color: '#8b5cf6', display: 'inline-block' }, price: 10, durationDays: 30 }
];

const FALLBACK_SETTINGS: SystemSettings = {
    companyName: "GMN ASINdero",
    companyLogo: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
    companyIcon: "https://via.placeholder.com/32",
    monthlyPvRequirement: 500,
    activationCodePrice: 500,
    pointConversionRate: 1.0,
    testimonyRewardPoints: 50,
    maxDirectReferrals: 10,
    enableAutoSpillover: true,
    autoPaymentEnabled: false,
    withdrawalFeeType: 'FIXED',
    withdrawalFeeValue: 0,
    depositDetails: "Please contact admin for deposit details.",
    ranks: [],
    chatEffects: DEFAULT_EFFECTS,
    watchToEarnEnabled: false,
    watchToEarnPoints: 10,
    watchToEarnInterval: 5,
    watchToEarnIntervalType: 'MINUTES',
    pageContent: {
        heroTitle: "Build Your Health, Grow Your Wealth",
        heroSubtitle: "Premium organic products meets a powerful compensation plan.",
        heroBanner: "",
        aboutContent: "",
        shortAbout: "Empowering lives through premium organic products.",
        contactEmail: "support@asindero.com",
        contactPhone: "+63 912 345 6789",
        contactAddress: "Manila, Philippines",
        homeHtmlWidget: ""
    }
};

export const getGtrPayUrl = (productId: string, amount: number, paymentMethod: string = 'GCASH') => {
    // FIX: Map internal payment method to correct GTRPay API Bank Code
    const actualBankCode = paymentMethod === 'MAYA' ? 'PMP' : 'GCASH';
    
    return `http://mch.gtrpay.online/web/pay.php?merchant_id=MCH17734594221091&api_key=e7a33fbb79fedb6f28a342fc9d11a0472a2de15883f163e04119864189a3293a&product=${productId}&amount=${amount}&bank_code=${actualBankCode}`;
};

interface AppContextType {
    currentUser: User | null;
    users: User[];
    products: Product[];
    orders: Order[];
    deposits: FinancialRequest[];
    withdrawals: FinancialRequest[];
    pointTransactions: TransactionHistory[];
    walletHistory: TransactionHistory[];
    pvHistory: TransactionHistory[];
    socialTasks: SocialTask[];
    taskSubmissions: TaskSubmission[];
    testimonies: Testimony[];
    reviews: ProductReview[];
    activationCodes: ActivationCode[];
    codeRequests: CodeRequest[];
    chatMessages: ChatMessage[];
    marketingTools: MarketingTool[];
    tickets: SupportTicket[];
    news: NewsItem[];
    inventoryLogs: InventoryLog[];
    notifications: Notification[];
    settings: SystemSettings;
    cart: { product: Product, quantity: number }[];
    onlineTeamUsers: string[];
    onlineLiveUsers: string[];
    confirmState: { message: string, resolve: (val: boolean) => void } | null;

    login: (u: string, p: string) => string;
    logout: () => void;
    register: (data: Partial<User>) => Promise<string>;
    updateUser: (id: string, data: Partial<User>) => void;
    adminUpdateUser: (id: string, data: Partial<User>) => void;
    setPin: (pin: string) => void;
    changePassword: (oldP: string, newP: string) => boolean;
    updateProfilePhoto: (file: File) => Promise<void>;
    sendBonus: (userId: string, amount: number, description: string, lockIn: boolean) => void;
    claimManagerBonus: (bonusId: string, lockId: string, amount: number, description: string) => void;
    triggerManagerBonusCheck: (userId: string) => void;

    addProduct: (data: Partial<Product>) => void;
    updateProduct: (id: string, data: Partial<Product>) => void;
    deleteProduct: (id: string) => void;
    adjustStock: (productId: string, quantity: number, type: 'STOCK_IN' | 'STOCK_OUT', reason: string) => void;

    addToCart: (product: Product, quantity: number) => void;
    removeFromCart: (productId: string) => void;
    checkout: (paymentMethod: any, paymentProof?: any, shippingFeeMethod?: any, paymentAccount?: string) => Promise<string>;
    updateOrderStatus: (id: string, status: any, trackingNumber?: string, courier?: string, shippingFee?: number, shippingFeeMethod?: string) => void;
    approveOrderPayment: (id: string) => void;

    requestWithdrawal: (amount: number, method: string, accountName: string, accountNumber: string, pin: string) => string;
    processWithdrawal: (id: string, approve: boolean, reason?: string) => void;
    
    // FIX: Updated Type Definitions for await usage
    requestDeposit: (amount: number, method: string, senderName: string, refNum: string) => Promise<string | null>;
    processDeposit: (id: string, approve: boolean, reason?: string) => void;
    convertPoints: (points: number) => boolean;

    addSocialTask: (data: SocialTask) => void;
    deleteSocialTask: (id: string) => void;
    submitTask: (taskId: string, proofUrl: string) => void;
    processTaskSubmission: (id: string, approve: boolean, reason?: string) => void;

    submitTestimony: (content: string, videoUrl?: string) => void;
    processTestimony: (id: string, approve: boolean, reason?: string) => void;

    submitReview: (productId: string, rating: number, comment: string) => void;
    processReview: (id: string, approve: boolean) => void;
    deleteReview: (id: string) => void;

    // FIX: Updated Type Definition for await usage
    requestActivationCode: (qty: number, method: string, senderName: string, refNum: string, senderAccount: string) => Promise<string>;
    processCodeRequest: (id: string, approve: boolean, reason?: string) => void;
    redeemActivationCode: (code: string, targetUserId?: string) => string;
    adminGenerateCodes: (qty: number) => void;

    sendChatMessage: (content: string, type: 'PUBLIC' | 'PRIVATE' | 'LIVE_STUDIO', recipientId?: string, imageUrl?: string) => void;
    buyChatEffect: (effectId: string, price: number) => Promise<string | {success: boolean, message: string}>;
    
    addMarketingTool: (data: MarketingTool) => void;
    deleteMarketingTool: (id: string) => void;

    createTicket: (subject: string, message: string, imageUrl?: string) => void;
    replyTicket: (id: string, message: string, isAdmin: boolean, imageUrl?: string) => void;
    closeTicket: (id: string) => void;

    addNews: (data: NewsItem) => void;
    deleteNews: (id: string) => void;

    addRank: (data: any) => void;
    deleteRank: (id: string) => void;

    toggleWishlist: (productId: string) => void;
    updateSettings: (newSettings: Partial<SystemSettings>) => void;
    resetTransactions: () => void;
    resetSystem: () => void;

    markNotificationsAsRead: (userId: string) => void;
    createNotification: (userId: string, title: string, message: string, type?: 'INFO'|'SUCCESS'|'WARNING'|'ERROR') => void;

    confirmAction: (message?: string) => Promise<boolean>;
    cancelConfirm: () => void;
    resolveConfirm: () => void;

    connectLiveChat: () => void;
    connectTeamChat: () => void;
    earnWatchPoints: (amount?: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [deposits, setDeposits] = useState<FinancialRequest[]>([]);
    const [withdrawals, setWithdrawals] = useState<FinancialRequest[]>([]);
    const [pointTransactions, setPointTransactions] = useState<TransactionHistory[]>([]);
    const [walletHistory, setWalletHistory] = useState<TransactionHistory[]>([]);
    const [pvHistory, setPvHistory] = useState<TransactionHistory[]>([]);
    const [socialTasks, setSocialTasks] = useState<SocialTask[]>([]);
    const [taskSubmissions, setTaskSubmissions] = useState<TaskSubmission[]>([]);
    const [testimonies, setTestimonies] = useState<Testimony[]>([]);
    const [reviews, setReviews] = useState<ProductReview[]>([]);
    const [activationCodes, setActivationCodes] = useState<ActivationCode[]>([]);
    const [codeRequests, setCodeRequests] = useState<CodeRequest[]>([]);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [marketingTools, setMarketingTools] = useState<MarketingTool[]>([]);
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [news, setNews] = useState<NewsItem[]>([]);
    const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    
    const [settings, setSettings] = useState<SystemSettings>(() => {
        const local = localStorage.getItem('asindero_settings');
        if (local) {
            const parsed = JSON.parse(local);
            if (!parsed.chatEffects || parsed.chatEffects.length === 0) parsed.chatEffects = DEFAULT_EFFECTS;
            return parsed;
        }
        return FALLBACK_SETTINGS;
    });
    
    const [cart, setCart] = useState<{ product: Product, quantity: number }[]>([]);

    const [onlineTeamUsers, setOnlineTeamUsers] = useState<string[]>([]);
    const [onlineLiveUsers, setOnlineLiveUsers] = useState<string[]>([]);

    const [confirmState, setConfirmState] = useState<{ message: string, resolve: (val: boolean) => void } | null>(null);

    const refreshData = () => {
        // No-op for Firebase, onSnapshot handles updates
    };

    useEffect(() => {
        initializeFirebaseData();

        const unsubs: (() => void)[] = [];

        unsubs.push(onSnapshot(collection(db, 'users'), (snap) => setUsers(snap.docs.map(d => d.data() as User))));
        unsubs.push(onSnapshot(collection(db, 'products'), (snap) => setProducts(snap.docs.map(d => d.data() as Product))));
        unsubs.push(onSnapshot(collection(db, 'orders'), (snap) => setOrders(snap.docs.map(d => d.data() as Order))));
        unsubs.push(onSnapshot(collection(db, 'deposits'), (snap) => setDeposits(snap.docs.map(d => d.data() as FinancialRequest))));
        unsubs.push(onSnapshot(collection(db, 'withdrawals'), (snap) => setWithdrawals(snap.docs.map(d => d.data() as FinancialRequest))));
        unsubs.push(onSnapshot(collection(db, 'pointTransactions'), (snap) => setPointTransactions(snap.docs.map(d => d.data() as TransactionHistory))));
        unsubs.push(onSnapshot(collection(db, 'walletHistory'), (snap) => setWalletHistory(snap.docs.map(d => d.data() as TransactionHistory))));
        unsubs.push(onSnapshot(collection(db, 'pvHistory'), (snap) => setPvHistory(snap.docs.map(d => d.data() as TransactionHistory))));
        unsubs.push(onSnapshot(collection(db, 'socialTasks'), (snap) => setSocialTasks(snap.docs.map(d => d.data() as SocialTask))));
        unsubs.push(onSnapshot(collection(db, 'taskSubmissions'), (snap) => setTaskSubmissions(snap.docs.map(d => d.data() as TaskSubmission))));
        unsubs.push(onSnapshot(collection(db, 'testimonies'), (snap) => setTestimonies(snap.docs.map(d => d.data() as Testimony))));
        unsubs.push(onSnapshot(collection(db, 'reviews'), (snap) => setReviews(snap.docs.map(d => d.data() as ProductReview))));
        unsubs.push(onSnapshot(collection(db, 'activationCodes'), (snap) => setActivationCodes(snap.docs.map(d => d.data() as ActivationCode))));
        unsubs.push(onSnapshot(collection(db, 'codeRequests'), (snap) => setCodeRequests(snap.docs.map(d => d.data() as CodeRequest))));
        unsubs.push(onSnapshot(collection(db, 'chatMessages'), (snap) => setChatMessages(snap.docs.map(d => d.data() as ChatMessage))));
        unsubs.push(onSnapshot(collection(db, 'marketingTools'), (snap) => setMarketingTools(snap.docs.map(d => d.data() as MarketingTool))));
        unsubs.push(onSnapshot(collection(db, 'tickets'), (snap) => setTickets(snap.docs.map(d => d.data() as SupportTicket))));
        unsubs.push(onSnapshot(collection(db, 'news'), (snap) => setNews(snap.docs.map(d => d.data() as NewsItem))));
        unsubs.push(onSnapshot(collection(db, 'inventoryLogs'), (snap) => setInventoryLogs(snap.docs.map(d => d.data() as InventoryLog))));
        unsubs.push(onSnapshot(collection(db, 'notifications'), (snap) => setNotifications(snap.docs.map(d => d.data() as Notification))));
        
        unsubs.push(onSnapshot(doc(db, 'settings', 'system'), (snap) => {
            if (snap.exists()) {
                const data = snap.data() as SystemSettings;
                if(!data.chatEffects || data.chatEffects.length === 0) data.chatEffects = DEFAULT_EFFECTS;
                setSettings(data);
            }
        }));

        const storedUser = localStorage.getItem('asindero_currentUser');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            getDoc(doc(db, 'users', parsedUser.id)).then(snap => {
                if (snap.exists()) setCurrentUser(snap.data() as User);
            });
        }

        return () => unsubs.forEach(unsub => unsub());
    }, []);

    const updateContextUser = useCallback((user: User) => {
        setCurrentUser(user);
        localStorage.setItem('asindero_currentUser', JSON.stringify(user));
        refreshData();
    }, []);

    useEffect(() => {
        if (!currentUser) return;
        
        const intervalId = setInterval(() => {
            const now = new Date().getTime();
            if (currentUser.activeChatEffects && currentUser.activeChatEffects.length > 0) {
                const expiredCount = currentUser.activeChatEffects.filter(e => new Date(e.expiresAt).getTime() <= now && e.effectId !== 'OFF').length;
                
                if (expiredCount > 0) {
                    const validEffects = currentUser.activeChatEffects.filter((e: any) => new Date(e.expiresAt).getTime() > now || e.effectId === 'OFF');
                    firebaseBackend.updateUser(currentUser.id, { activeChatEffects: validEffects }).then(() => {
                        firebaseBackend.createNotification(
                            currentUser.id,
                            "Chat Effect Expired",
                            `One or more of your chat effects have expired. Check the Effects Shop.`,
                            'WARNING'
                        );
                        updateContextUser({ ...currentUser, activeChatEffects: validEffects });
                    });
                }
            }
        }, 3000); 

        return () => clearInterval(intervalId);
    }, [currentUser, updateContextUser]);

    const claimManagerBonus = async (bonusId: string, lockId: string, amount: number, description: string) => {
        if (!currentUser) return;
        await firebaseBackend.claimManagerBonusBackend(currentUser.id, bonusId, lockId, amount, description);
    };

    const triggerManagerBonusCheck = async (userId: string) => {
        await firebaseBackend.triggerManagerBonusCheck(userId);
    };

    const confirmAction = (message: string = "Are you sure to delete? Click Yes to Confirm and Click No to cancel."): Promise<boolean> => {
        return new Promise((resolve) => {
            setConfirmState({ message, resolve });
        });
    };

    const cancelConfirm = () => {
        if (confirmState) confirmState.resolve(false);
        setConfirmState(null);
    };

    const resolveConfirm = () => {
        if (confirmState) confirmState.resolve(true);
        setConfirmState(null);
    };

    const connectLiveChat = () => {
        if (currentUser) {
            setOnlineLiveUsers(prev => prev.includes(currentUser.id) ? prev : [...prev, currentUser.id]);
        }
    };

    const connectTeamChat = () => {
        if (currentUser) {
            setOnlineTeamUsers(prev => prev.includes(currentUser.id) ? prev : [...prev, currentUser.id]);
        }
    };

    const earnWatchPoints = useCallback(async (amount?: number) => {
        if (!currentUser) return;
        const pts = amount !== undefined ? amount : (settings.watchToEarnPoints || 0);
        if (pts <= 0) return;

        await firebaseBackend.earnWatchPoints(currentUser.id, pts);
    }, [currentUser, settings.watchToEarnPoints]);

    const createNotification = async (userId: string, title: string, message: string, type: 'INFO'|'SUCCESS'|'WARNING'|'ERROR' = 'INFO') => {
        await firebaseBackend.createNotification(userId, title, message, type);
    };

    const evaluateRanks = () => {
        const currentUsers = users || [];
        const currentOrders = orders || [];
        
        currentUsers.forEach(async (u: User) => {
            if (!u || u.role === 'ADMIN') return;
            
            let newRank = u.rank;
            let newRole = u.role;
            const directCount = currentUsers.filter((x: User) => x && x.sponsorId === u.id && x.status === 'ACTIVE').length;
            const indirectCount = currentUsers.filter((x: User) => {
                const sponsor = currentUsers.find((s: User) => s && s.id === x?.sponsorId);
                return sponsor && sponsor.sponsorId === u.id && x?.status === 'ACTIVE';
            }).length;

            const selfPurchase = currentOrders.filter((o: Order) => o && o.userId === u.id && o.status !== 'PENDING' && o.status !== 'REJECTED').reduce((a: number,b: Order)=>a+b.totalAmount, 0);
            
            const groupPurchaseIds = currentUsers.filter((x: User) => x && (x.id === u.id || x.sponsorId === u.id || currentUsers.find((s: User)=>s && s.id===x.sponsorId)?.sponsorId === u.id)).map((x: User)=>x.id);
            const totalGroupPurchase = currentOrders.filter((o: Order) => o && groupPurchaseIds.includes(o.userId) && o.status !== 'PENDING' && o.status !== 'REJECTED').reduce((a: number,b: Order)=>a+b.totalAmount, 0);

            settings.ranks.forEach(r => {
                if (directCount >= r.requiredDirects && 
                    indirectCount >= (r.requiredIndirects || 0) &&
                    selfPurchase >= (r.requiredPersonalSales || 0) &&
                    totalGroupPurchase >= (r.requiredTotalGroupPurchase || 0)
                ) {
                    newRank = r.name;
                    if (r.upgradeToManager && u.role === 'MEMBER') {
                        newRole = 'MANAGER';
                    }
                }
            });

            if (newRank !== u.rank || newRole !== u.role) {
                await firebaseBackend.updateUser(u.id, { rank: newRank, role: newRole });
                await createNotification(u.id, "Rank Upgraded!", `Congratulations! You have been upgraded to ${newRank}${newRole === 'MANAGER' ? ' and promoted to MANAGER' : ''}.`, 'SUCCESS');
            }
        });
    };

    const login = (u: string, p: string) => {
        if (!u || !p) return 'FAILED';
        
        const searchU = u.trim().toLowerCase();
        
        const user = users.find((x: User) => 
            x && 
            x.username && 
            typeof x.username === 'string' && 
            x.username.trim().toLowerCase() === searchU && 
            (x.passwordHash === p || (x as any).password === p)
        );
        
        if (user) {
            if (user.status === 'BANNED') return 'BANNED';
            updateContextUser(user);
            return 'SUCCESS';
        }
        return 'FAILED';
    };

    const logout = () => {
        if(currentUser) {
            setOnlineTeamUsers(prev => prev.filter(id => id !== currentUser.id));
            setOnlineLiveUsers(prev => prev.filter(id => id !== currentUser.id));
        }
        setCurrentUser(null);
        localStorage.removeItem('asindero_currentUser');
        setCart([]);
    };

    const register = async (data: any) => {
        try {
            await firebaseBackend.register(data);
            return 'SUCCESS';
        } catch (e: any) { 
            console.error("Registration FAILED:", e.message);
            return e.message || 'FAILED'; 
        }
    };

    const updateUser = async (id: string, data: Partial<User>) => {
        await firebaseBackend.updateUser(id, data);
        if (currentUser && currentUser.id === id) {
            updateContextUser({ ...currentUser, ...data });
        }
    };

    const adminUpdateUser = async (id: string, data: Partial<User>) => {
        await firebaseBackend.updateUser(id, data);
    };

    const setPin = (pin: string) => { if(currentUser) updateUser(currentUser.id, { securityPin: pin }); };
    
    const changePassword = (oldP: string, newP: string) => {
        if (currentUser && currentUser.securityPin === oldP) {
            updateUser(currentUser.id, { passwordHash: newP });
            return true;
        }
        return false;
    };

    const updateProfilePhoto = async (file: File) => {
        if (!currentUser) return;
        const reader = new FileReader();
        reader.onloadend = () => { updateUser(currentUser.id, { profilePhoto: reader.result as string }); };
        reader.readAsDataURL(file);
    };

    const sendBonus = async (userId: string, amount: number, description: string, lockIn: boolean) => {
        await firebaseBackend.addWalletTransaction(userId, amount, 'BONUS', description);
        await createNotification(userId, "Bonus Received", `You received a bonus of ₱${(amount || 0).toLocaleString()}! Reason: ${description}`, 'SUCCESS');
    };

    const addProduct = async (data: Partial<Product>) => { await firebaseBackend.addProduct(data); };
    const updateProduct = async (id: string, data: Partial<Product>) => { await firebaseBackend.updateProduct(id, data); };
    const deleteProduct = async (id: string) => { await firebaseBackend.deleteProduct(id); };
    const adjustStock = async (productId: string, quantity: number, type: 'STOCK_IN' | 'STOCK_OUT', reason: string) => { await firebaseBackend.adjustStock(productId, quantity, type, reason, currentUser?.username || 'SYSTEM'); };

    const addToCart = (product: Product, quantity: number) => {
        const existing = cart.find(c => c && c.product.id === product.id);
        if (existing) {
            setCart(cart.map(c => c && c.product.id === product.id ? { ...c, quantity: c.quantity + quantity } : c));
        } else {
            setCart([...cart, { product, quantity }]);
        }
    };
    const removeFromCart = (productId: string) => setCart(cart.filter(c => c && c.product.id !== productId));
    
    const checkout = async (paymentMethod: any, paymentProof?: any, shippingFeeMethod?: any, paymentAccount?: string) => {
        if (!currentUser) return 'FAILED';
        if (!currentUser.address || !currentUser.phoneNumber) return 'MISSING_PROFILE';

        const subtotal = cart.reduce((sum, item) => sum + ((currentUser.status === 'ACTIVE' ? item.product.memberPrice : item.product.price) * item.quantity), 0);
        
        if (paymentMethod === 'WALLET') {
            const available = (currentUser.balances.wallet || 0) + (currentUser.balances.activation || 0);
            let requiredBuffer = subtotal;
            if (shippingFeeMethod === 'WALLET') requiredBuffer += 500; 
            
            if (available < requiredBuffer) return 'INSUFFICIENT_FUNDS_BUFFER';
            
            await firebaseBackend.processPurchaseDeduction(currentUser.id, subtotal, `Product Purchase`);
        }

        const orderId = `ord_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

        const orderData: Partial<Order> = {
            id: orderId,
            userId: currentUser.id,
            items: cart.map(c => ({ 
                productId: c.product.id, 
                name: c.product.name, 
                price: currentUser.status === 'ACTIVE' ? c.product.memberPrice : c.product.price, 
                quantity: c.quantity, 
                image: c.product.image,
                pv: (c.product.pv || 0) * c.quantity,
                rewardPoints: (c.product.rewardPoints || 0) * c.quantity
            })),
            totalAmount: subtotal,
            status: paymentMethod === 'COD' ? 'PENDING' : (paymentMethod === 'WALLET' ? 'PAID' : 'PENDING'),
            shippingAddress: currentUser.address,
            shippingContact: currentUser.phoneNumber,
            paymentMethod,
            paymentProof,
            shippingFeeMethod,
            paymentAccountNumber: paymentAccount
        };

        await firebaseBackend.addOrder(orderData);
        setCart([]);
        await createNotification(currentUser.id, "Order Placed", `Your order for ₱${(subtotal || 0).toLocaleString()} has been placed.`, 'SUCCESS');
        evaluateRanks();
        return orderId;
    };

    const updateOrderStatus = async (id: string, status: any, trackingNumber?: string, courier?: string, shippingFee?: number, shippingFeeMethod?: string) => {
        const order = orders.find(o => o && o.id === id);
        if(order && status === 'SHIPPED' && shippingFee && shippingFeeMethod === 'WALLET') {
             const u = users.find(user => user && user.id === order.userId);
             if(u) {
                 const available = (u.balances.wallet || 0) + (u.balances.activation || 0);
                 if(available >= shippingFee) {
                     await firebaseBackend.processPurchaseDeduction(u.id, shippingFee, `Shipping Fee for Order #${order.id.slice(-6).toUpperCase()}`);
                 } else {
                     alert("User has insufficient wallet/credits balance for shipping fee. Changing method to COD.");
                     shippingFeeMethod = 'COD';
                 }
             }
        }
        await firebaseBackend.updateOrderStatus(id, status, trackingNumber, courier, shippingFee, shippingFeeMethod);
    };

    const approveOrderPayment = async (id: string) => { await firebaseBackend.updateOrderStatus(id, 'PAID'); };

    const requestWithdrawal = async (amount: number, method: string, accountName: string, accountNumber: string, pin: string) => {
        if (!currentUser) return 'FAILED';
        if (currentUser.securityPin !== pin) return 'INVALID_PIN';
        if (currentUser.balances.wallet < amount) return 'INSUFFICIENT_FUNDS';
        if (currentUser.currentMonthPv < settings.monthlyPvRequirement) return 'PV_NOT_MET';

        await firebaseBackend.requestWithdrawal(currentUser.id, currentUser.username, amount, method, accountName, accountNumber);
        return 'SUCCESS';
    };

    const processWithdrawal = async (id: string, approve: boolean, reason?: string) => { await firebaseBackend.processWithdrawal(id, approve, reason); };
    
    const requestDeposit = async (amount: number, method: string, senderName: string, refNum: string) => { 
        if(currentUser) { 
            return await firebaseBackend.requestDeposit(currentUser.id, currentUser.username, amount, method, senderName, refNum); 
        }
        return null;
    };
    
    const processDeposit = async (id: string, approve: boolean, reason?: string) => { await firebaseBackend.processDeposit(id, approve, reason); };
    
    const convertPoints = async (points: number) => {
        if (!currentUser || currentUser.balances.points < points || points <= 0) return false;
        const cashValue = points * settings.pointConversionRate;
        await firebaseBackend.convertPoints(currentUser.id, points, cashValue);
        
        updateContextUser({
            ...currentUser,
            balances: {
                ...currentUser.balances,
                points: currentUser.balances.points - points,
                wallet: currentUser.balances.wallet + cashValue
            }
        });

        await createNotification(currentUser.id, "Points Converted", `Successfully converted ${points} points to ₱${cashValue}.`, 'SUCCESS');
        return true;
    };

    const addSocialTask = async (data: SocialTask) => { await firebaseBackend.addSocialTask(data); };
    const deleteSocialTask = async (id: string) => { await firebaseBackend.deleteSocialTask(id); };
    
    const submitTask = async (taskId: string, proofUrl: string) => {
        if (!currentUser) return;
        const task = socialTasks.find(t => t && t.id === taskId);
        if (task) {
            await firebaseBackend.submitTask(currentUser.id, currentUser.username, taskId, task.platform, task.description, proofUrl, task.rewardPoints);
        }
    };
    const processTaskSubmission = async (id: string, approve: boolean, reason?: string) => { await firebaseBackend.processTaskSubmission(id, approve, reason); };

    const submitTestimony = async (content: string, videoUrl?: string) => { if(currentUser) { await firebaseBackend.addTestimony(currentUser.id, currentUser.username, content, videoUrl); }};
    const processTestimony = async (id: string, approve: boolean, reason?: string) => { await firebaseBackend.processTestimony(id, approve, reason); };
    
    const submitReview = async (productId: string, rating: number, comment: string) => { if(currentUser) { await firebaseBackend.addReview(productId, currentUser.id, currentUser.username, rating, comment); }};
    const processReview = async (id: string, approve: boolean) => { await firebaseBackend.processReview(id, approve); };
    const deleteReview = async (id: string) => { await firebaseBackend.deleteReview(id); };

    const adminGenerateCodes = async (qty: number) => {
        for(let i=0; i<qty; i++) {
            await firebaseBackend.generateActivationCode('SYSTEM', '', '');
        }
    };

    const requestActivationCode = async (qty: number, method: string, senderName: string, refNum: string, senderAccount: string) => {
        if (!currentUser) return 'FAILED';
        
        // FIX: Strict validation to completely block '₱0' values if settings are missing or corrupted
        const price = (settings.activationCodePrice && Number(settings.activationCodePrice) > 0) 
            ? Number(settings.activationCodePrice) 
            : 500;
            
        const total = qty * price;
        
        if (method === 'WALLET') {
            if (currentUser.balances.wallet < total) return 'INSUFFICIENT_FUNDS';
            await firebaseBackend.addWalletTransaction(currentUser.id, -total, 'BUY_CODE', `Bought ${qty} Activation Codes`);
            
            // FIX: Supply current user id so they appear in 'My Codes Inventory'
            for(let i=0; i<qty; i++) {
                await firebaseBackend.generateActivationCode('SYSTEM', '', currentUser.id);
            }
            
            updateContextUser({
                ...currentUser,
                balances: {
                    ...currentUser.balances,
                    wallet: currentUser.balances.wallet - total
                }
            });
            return 'SUCCESS';
        } else {
            return await firebaseBackend.requestCode(currentUser.id, currentUser.username, qty, total, method, senderName, senderAccount, refNum);
        }
    };
    
    const processCodeRequest = async (id: string, approve: boolean, reason?: string) => { await firebaseBackend.processCodeRequest(id, approve, reason); };
    
    const redeemActivationCode = async (code: string, targetUserId?: string) => {
        const targetId = targetUserId || currentUser?.id;
        if (!targetId) return 'FAILED';
        const res = await firebaseBackend.redeemCode(code, targetId);
        if(res === 'SUCCESS') {
            await createNotification(targetId, "Account Activated", `Your account has been activated!`, 'SUCCESS');
            evaluateRanks();
        }
        return res;
    };

    const sendChatMessage = async (content: string, type: 'PUBLIC' | 'PRIVATE' | 'LIVE_STUDIO', recipientId?: string, imageUrl?: string) => {
        if (!currentUser) return;
        
        let activeEffect = undefined;
        if (currentUser.activeChatEffects) {
             const valid = currentUser.activeChatEffects.filter(e => e && new Date(e.expiresAt) > new Date());
             if (valid.length > 0 && valid[valid.length-1].effectId !== 'OFF') {
                 activeEffect = valid[valid.length-1].effectId;
             }
        }

        await firebaseBackend.sendChatMessage(currentUser.id, currentUser.username, content, type as any, activeEffect);
    };

    const buyChatEffect = async (effectId: string, price: number) => {
        if (!currentUser) return { success: false, message: 'Not logged in' };
        if (currentUser.balances.points < price) return { success: false, message: 'Insufficient Points' };
        
        const effectSetting = settings.chatEffects?.find(e => e && e.id === effectId);
        
        const currentEffects = currentUser.activeChatEffects || [];
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + (effectSetting?.durationDays || 30));
        const newEffects = [...currentEffects.filter(e => e && e.effectId !== effectId), { effectId, expiresAt: expiry.toISOString() }];
        
        const success = await firebaseBackend.buyChatEffect(currentUser.id, effectId, price);
        if (success) {
            await firebaseBackend.updateUser(currentUser.id, { activeChatEffects: newEffects });
            await firebaseBackend.createNotification(
                currentUser.id, 
                "Chat Effect Purchased!", 
                `You successfully bought the ${effectSetting?.name} effect for ${price} Pts. Activate it in the Effects Shop.`, 
                'SUCCESS'
            );
            return 'SUCCESS';
        }
        return 'FAILED';
    };

    const addMarketingTool = async (data: MarketingTool) => { await firebaseBackend.addMarketingTool(data); };
    const deleteMarketingTool = async (id: string) => { await firebaseBackend.deleteMarketingTool(id); };
    
    const createTicket = async (subject: string, message: string, imageUrl?: string) => { if(currentUser) { await firebaseBackend.createTicket(currentUser.id, currentUser.username, subject, message, imageUrl); }};
    const replyTicket = async (id: string, message: string, isAdmin: boolean, imageUrl?: string) => { await firebaseBackend.replyTicket(id, message, isAdmin ? 'ADMIN' : 'USER', imageUrl); };
    const closeTicket = async (id: string) => { await firebaseBackend.closeTicket(id); };

    const addNews = async (data: NewsItem) => { await firebaseBackend.addNews(data); };
    const deleteNews = async (id: string) => { await firebaseBackend.deleteNews(id); };

    const addRank = async (data: any) => { 
        const updated = [...settings.ranks, { ...data, id: `rank_${Date.now()}` }];
        await updateSettings({ ranks: updated });
    };
    const deleteRank = async (id: string) => { 
        await updateSettings({ ranks: settings.ranks.filter(r => r && r.id !== id) });
    };

    const toggleWishlist = async (productId: string) => {
        if (!currentUser) return;
        const list = currentUser.wishlist || [];
        const updated = list.includes(productId) ? list.filter(id => id !== productId) : [...list, productId];
        await updateUser(currentUser.id, { wishlist: updated });
    };

    const updateSettings = async (newSettings: Partial<SystemSettings>) => {
        const merged = { ...settings, ...newSettings };
        
        if (newSettings.liveStudioVideoUrl && newSettings.liveStudioVideoUrl !== settings.liveStudioVideoUrl) {
            users.forEach(async u => {
                if (u && u.role !== 'ADMIN') {
                    await firebaseBackend.createNotification(u.id, "🔴 Live Studio is Online!", "The admin has started a new live broadcast. Join the Live Studio now!", 'INFO');
                }
            });
        }
        
        await firebaseBackend.updateSettings(merged);
    };

    const resetTransactions = async () => { await firebaseBackend.resetTransactions(); };
    const resetSystem = async () => { await firebaseBackend.resetSystem(); logout(); };

    const markNotificationsAsRead = async (userId: string) => { await firebaseBackend.markNotificationsAsRead(userId); };

    return (
        <AppContext.Provider value={{
            currentUser, users, products, orders, deposits, withdrawals, pointTransactions, walletHistory, pvHistory,
            socialTasks, taskSubmissions, testimonies, reviews, activationCodes, codeRequests, chatMessages, marketingTools,
            tickets, news, inventoryLogs, notifications, settings, cart,
            onlineTeamUsers, onlineLiveUsers, confirmState,
            login, logout, register, updateUser, adminUpdateUser, setPin, changePassword, updateProfilePhoto, sendBonus,
            claimManagerBonus, triggerManagerBonusCheck, addProduct, updateProduct, deleteProduct, adjustStock,
            addToCart, removeFromCart, checkout, updateOrderStatus, approveOrderPayment,
            requestWithdrawal, processWithdrawal, requestDeposit, processDeposit, convertPoints,
            addSocialTask, deleteSocialTask, submitTask, processTaskSubmission,
            submitTestimony, processTestimony, submitReview, processReview, deleteReview,
            requestActivationCode, processCodeRequest, redeemActivationCode, adminGenerateCodes,
            sendChatMessage, buyChatEffect,
            addMarketingTool, deleteMarketingTool, createTicket, replyTicket, closeTicket, addNews, deleteNews,
            addRank, deleteRank, toggleWishlist, updateSettings, resetTransactions, resetSystem,
            markNotificationsAsRead, createNotification,
            confirmAction, cancelConfirm, resolveConfirm, connectLiveChat, connectTeamChat, earnWatchPoints
        }}>
            {children}
            {confirmState && (
                <div className="fixed inset-0 bg-black/60 z-[999999] flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200">
                    <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden border border-gray-100">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Action</h3>
                            <p className="text-gray-500 font-medium">{confirmState.message}</p>
                        </div>
                        <div className="flex border-t bg-gray-50">
                            <button onClick={cancelConfirm} className="flex-1 py-4 font-bold text-gray-600 hover:bg-gray-200 transition border-r">No, Cancel</button>
                            <button onClick={resolveConfirm} className="flex-1 py-4 font-bold text-red-600 hover:bg-red-100 transition">Yes, Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error("useApp must be used within an AppProvider");
    return context;
};