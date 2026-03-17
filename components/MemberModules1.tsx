import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../services/AppContext';
import { User, ChatEffectSetting } from '../types';
import { Badge } from './SharedUI';
import { ManagerDashboardPreview } from './MemberModules0'; 
import { 
    Search, Users, ChevronRight, ChevronDown, Eye, CheckCircle, Clock,
    MessageSquare, Radio, ChevronLeft, Sparkles, Smile, Send, 
    Zap, Star, Award, Wallet, RefreshCw, ShoppingCart, X, 
    MonitorPlay, Pin, Maximize, Minimize, Coins, Paperclip 
} from 'lucide-react';

const EMOJIS = ['😀','😂','😍','👍','🔥','🎉','❤️','😎','😭','🤔','🤝','💪','👋','✨','💯','🎁','💰','🚀','💎','🧂','👻','👽','🤖','💩','🤡','👾'];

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

const GenealogyNode: React.FC<{ userId: string, users: User[], level?: number }> = ({ userId, users, level = 0 }) => {
    const user = users.find(u => u.id === userId);
    const directs = users.filter(u => u.sponsorId === userId);
    const [expanded, setExpanded] = useState(level < 1);

    if (!user) return null;

    return (
        <div className="flex flex-col items-center">
             <div 
                onClick={() => setExpanded(!expanded)} 
                className={`flex flex-col items-center p-3 rounded-xl border shadow-sm cursor-pointer transition transform hover:scale-105 ${level === 0 ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-800 border-gray-200 hover:border-indigo-300'}`}
             >
                 <div className="font-bold text-sm whitespace-nowrap">{user.username}</div>
                 <div className="text-[10px] opacity-80">{user.rank}</div>
                 {expanded ? <ChevronDown size={14} className="mt-1 opacity-50"/> : <ChevronRight size={14} className="mt-1 opacity-50"/>}
             </div>
             {expanded && directs.length > 0 && (
                 <div className="flex flex-col items-center animate-in fade-in slide-in-from-top-2 duration-300">
                     <div className="h-4 w-px bg-gray-300"></div>
                     <div className="flex gap-4 relative">
                         {directs.length > 1 && <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px bg-gray-300 w-[calc(100%-2rem)]"></div>}
                         {directs.map(d => (
                             <div key={d.id} className="flex flex-col items-center pt-4 relative">
                                  <div className="absolute top-0 h-4 w-px bg-gray-300"></div>
                                  <GenealogyNode userId={d.id} users={users} level={level + 1} />
                             </div>
                         ))}
                     </div>
                 </div>
             )}
        </div>
    );
};

export const NetworkView: React.FC<{ setViewDashboardUser?: (user: User | null) => void }> = ({ setViewDashboardUser }) => {
    const { users, currentUser, redeemActivationCode, chatMessages, sendChatMessage, buyChatEffect, updateUser, connectTeamChat, onlineTeamUsers, settings, confirmAction } = useApp();
    const [view, setView] = useState<'TREE'|'DIRECT'|'INDIRECT'|'SEARCH'|'CHAT'>('TREE');
    const [search, setSearch] = useState('');
    
    // Internal state to guarantee the dashboard modal renders locally
    const [previewUser, setPreviewUser] = useState<User | null>(null);

    const [activateUser, setActivateUser] = useState<User | null>(null);
    const [activationCodeInput, setActivationCodeInput] = useState('');

    const [message, setMessage] = useState('');
    const [chatAttachment, setChatAttachment] = useState<string | null>(null);
    const [chatRecipient, setChatRecipient] = useState<User | null>(null); 
    const [showEmoji, setShowEmoji] = useState(false);
    const [showShop, setShowShop] = useState(false);
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);
    const [selectedEffect, setSelectedEffect] = useState<ChatEffectSetting | null>(null); 
    
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const activeEffectsList = (settings.chatEffects && settings.chatEffects.length > 0) ? settings.chatEffects : DEFAULT_EFFECTS;

    const upline = users.find(u => u.id === currentUser?.sponsorId);
    
    const getAllDownlines = (uid: string): User[] => {
        const directs = users.filter(u => u.sponsorId === uid);
        let all = [...directs];
        directs.forEach(d => { all = [...all, ...getAllDownlines(d.id)]; });
        return all;
    };

    const allDownlines = useMemo(() => currentUser ? getAllDownlines(currentUser.id) : [], [users, currentUser]);
    const directs = users.filter(u => u.sponsorId === currentUser?.id);
    const indirects = allDownlines.filter(u => u.sponsorId !== currentUser?.id);
    const searchResults = search ? allDownlines.filter(u => u.username.toLowerCase().includes(search.toLowerCase()) || u.fullName.toLowerCase().includes(search.toLowerCase())) : [];

    const isConnected = currentUser && onlineTeamUsers.includes(currentUser.id);

    const teamUsers = useMemo(() => {
        if (!currentUser) return [];
        let team = [currentUser, ...allDownlines];
        if (upline) team.push(upline);
        team = team.filter((u, index, self) => index === self.findIndex((t) => t.id === u.id)); 
        return team.filter(u => onlineTeamUsers.includes(u.id));
    }, [currentUser, allDownlines, upline, onlineTeamUsers]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatMessages, view]);

    const handleViewDashboard = (u: User) => {
        setPreviewUser(u);
        if (setViewDashboardUser) {
            setViewDashboardUser(u);
        }
    };

    const handleActivate = () => {
        if (!activateUser) return;
        if (!activationCodeInput) return alert("Please enter an activation code.");
        const result = redeemActivationCode(activationCodeInput, activateUser.id);
        if (result === 'SUCCESS') {
            alert(`Successfully activated ${activateUser.username}!`);
            setActivateUser(null);
            setActivationCodeInput('');
        } else {
            alert(`Activation Failed: ${result}`);
        }
    };

    const handleImageAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 500; 
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height = height * (MAX_WIDTH / width);
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                setChatAttachment(canvas.toDataURL('image/jpeg', 0.6));
            }
        }
    };

    const handleSend = () => {
        if (!message.trim() && !chatAttachment) return;
        sendChatMessage(message, chatRecipient ? 'PRIVATE' : 'PUBLIC', chatRecipient?.id, chatAttachment || undefined);
        setMessage('');
        setChatAttachment(null);
        setShowEmoji(false);
    };

    const renderMessageContent = (text: string) => {
        if (!text) return null;
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const parts = text.split(urlRegex);
        return parts.map((part, i) => {
            if (part.match(urlRegex)) {
                return <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline font-bold opacity-90 hover:opacity-100 text-blue-300">{part}</a>;
            }
            return <span key={i}>{part}</span>;
        });
    };

    const handleBuyEffect = async (effectId: string, price: number) => {
        if (!currentUser) return;
        const confirmed = await confirmAction(`Buy this effect for ${price} points?`);
        if (!confirmed) return;

        if (currentUser.balances.points < price) {
            alert("Insufficient Points to buy this effect.");
            return;
        }

        buyChatEffect(effectId, price);
    };

    const handleSetAsActive = (effectId: string) => {
        if (!currentUser || !currentUser.activeChatEffects) return;
        let currentList = [...currentUser.activeChatEffects];
        const targetIndex = currentList.findIndex(e => e.effectId === effectId && new Date(e.expiresAt) > new Date());
        
        if (targetIndex !== -1) {
            const item = currentList[targetIndex];
            currentList.splice(targetIndex, 1);
            currentList.push(item); 
            updateUser(currentUser.id, { activeChatEffects: currentList });
        }
    };

    const handleDeactivate = () => {
        if (!currentUser) return;
        const currentList = [...(currentUser.activeChatEffects || [])];
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);
        currentList.push({ effectId: 'OFF', expiresAt: expiry.toISOString() });
        updateUser(currentUser.id, { activeChatEffects: currentList });
    };

    const filteredMessages = chatMessages.filter(m => {
        if (m.type === 'LIVE_STUDIO') return false;

        if (chatRecipient) {
            return (m.userId === currentUser?.id && m.recipientId === chatRecipient.id) || 
                   (m.userId === chatRecipient.id && m.recipientId === currentUser?.id);
        } else {
            let fullTeam = [currentUser, ...allDownlines];
            if (upline) fullTeam.push(upline);
            const senderInTeam = fullTeam.some(u => u?.id === m.userId);
            return m.type === 'PUBLIC' && senderInTeam;
        }
    });

    const getRankIcon = (rank: string) => {
        const iconData = settings.ranks?.find(r => r.name === rank)?.badgeIcon;
        if (iconData && iconData.startsWith('data:')) {
            return <img src={iconData} className="w-4 h-4 object-contain" alt={rank}/>;
        }
        if (rank === 'Diamond') return <Zap size={14} className="text-blue-400 fill-blue-400"/>;
        if (rank === 'Gold') return <Star size={14} className="text-yellow-400 fill-yellow-400"/>;
        if (rank === 'Manager') return <Award size={14} className="text-purple-500"/>;
        return <Users size={14} className="text-gray-400"/>;
    };

    const getUserActiveEffect = (u: User) => {
        if (!u.activeChatEffects) return null;
        const valid = u.activeChatEffects.filter(e => new Date(e.expiresAt) > new Date());
        if (valid.length === 0) return null;
        const lastApplied = valid[valid.length - 1];
        if (lastApplied.effectId === 'OFF') return null;
        return activeEffectsList.find(e => e.id === lastApplied.effectId);
    };

    return (
        <div className="space-y-6 relative">
            {/* CSS EFFECT STYLES */}
            <style>{`
                @keyframes rainbow { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
                .effect-rainbow { animation: rainbow 3s linear infinite; }
                @keyframes fire { 0% { text-shadow: 0 0 4px #ff0000; } 50% { text-shadow: 0 -2px 10px #ffaa00; } 100% { text-shadow: 0 0 4px #ff0000; } }
                .effect-fire { animation: fire 1.5s ease-in-out infinite; }
                @keyframes neon { 0%, 100% { text-shadow: 0 0 5px #fff, 0 0 10px #2dd4bf; } 50% { text-shadow: 0 0 2px #fff, 0 0 5px #2dd4bf; } }
                .effect-neon { animation: neon 2s infinite alternate; }
                @keyframes lightning { 0%, 100% { opacity: 1; text-shadow: 0 0 10px #38bdf8; } 50% { opacity: 0.8; text-shadow: 0 0 20px #7dd3fc; } }
                .effect-lightning { animation: lightning 0.2s infinite; }
                @keyframes smoke { 0%, 100% { filter: blur(0px); transform: translateY(0); opacity: 1; } 50% { filter: blur(1px); transform: translateY(-1px); opacity: 0.8; } }
                .effect-smoke { animation: smoke 3s infinite; }
                @keyframes glitter { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.7; transform: scale(1.02); text-shadow: 0px 0px 8px #f472b6; } }
                .effect-glitter { animation: glitter 1s infinite; }
                @keyframes burning { 0%, 100% { border-bottom-color: #ea580c; text-shadow: 0px 1px 2px #ea580c; } 50% { border-bottom-color: #f97316; text-shadow: 0px 3px 5px #f97316; } }
                .effect-burning { animation: burning 0.5s infinite alternate; }
                @keyframes bounceFx { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
                .effect-bounce { animation: bounceFx 1s infinite; }
            `}</style>

            <div className="flex gap-4 border-b overflow-x-auto">
                {['TREE', 'DIRECT', 'INDIRECT', 'SEARCH', 'CHAT'].map((v: any) => (
                    <button key={v} onClick={() => setView(v)} className={`pb-2 font-bold px-4 whitespace-nowrap ${view===v ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400'}`}>
                        {v === 'TREE' ? 'Genealogy Tree' : v === 'SEARCH' ? 'Search Downline' : v === 'CHAT' ? 'Team Chat' : `${v} List`}
                    </button>
                ))}
            </div>

            {view === 'TREE' && currentUser && (
                <div className="bg-gray-50 p-8 rounded-xl border border-gray-200 overflow-x-auto min-h-[400px] flex flex-col items-center justify-start">
                    {upline && (
                        <div className="mb-8 flex flex-col items-center opacity-70">
                            <div className="text-xs font-bold text-gray-500 uppercase mb-2">Upline Sponsor</div>
                            <div className="bg-gray-200 text-gray-600 p-3 rounded-xl border border-gray-300 flex flex-col items-center">
                                <span className="font-bold">{upline.username}</span>
                                <span className="text-xs">{upline.rank}</span>
                            </div>
                            <div className="h-8 w-px bg-gray-300"></div>
                        </div>
                    )}
                    <GenealogyNode userId={currentUser.id} users={users} />
                </div>
            )}

            {(view === 'DIRECT' || view === 'INDIRECT') && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-xs">
                            <tr>
                                <th className="p-4">User</th>
                                <th className="p-4">Rank</th>
                                <th className="p-4">Joined</th>
                                <th className="p-4">Sponsor</th>
                                {currentUser?.role === 'MANAGER' && <th className="p-4 text-center">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {(view === 'DIRECT' ? directs : indirects).map(u => (
                                <tr key={u.id} className="hover:bg-gray-50">
                                    <td className="p-4"><div className="font-bold">{u.fullName}</div><div className="text-xs text-gray-500">@{u.username} <Badge color={u.status === 'ACTIVE' ? 'green' : 'yellow'}>{u.status}</Badge></div></td>
                                    <td className="p-4"><Badge color="purple">{u.rank}</Badge></td>
                                    <td className="p-4 text-gray-500">{new Date(u.joinedAt).toLocaleDateString()}</td>
                                    <td className="p-4 text-xs text-gray-500">{users.find(s=>s.id===u.sponsorId)?.username || 'N/A'}</td>
                                    {currentUser?.role === 'MANAGER' && (
                                        <td className="p-4 text-center flex justify-center gap-2">
                                            {u.status === 'PENDING' && (
                                                <button onClick={() => setActivateUser(u)} className="bg-green-50 text-green-600 px-3 py-1 rounded text-xs font-bold hover:bg-green-100 flex items-center gap-1">
                                                    <CheckCircle size={12}/> Activate
                                                </button>
                                            )}
                                            <button onClick={() => handleViewDashboard(u)} className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded text-xs font-bold hover:bg-indigo-100 flex items-center gap-1">
                                                <Eye size={12}/> View Dashboard
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {(view === 'DIRECT' ? directs : indirects).length === 0 && <tr><td colSpan={currentUser?.role === 'MANAGER' ? 5 : 4} className="p-6 text-center text-gray-500 italic">No {view.toLowerCase()} referrals found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {view === 'SEARCH' && (
                <div className="space-y-4">
                    <div className="relative"><Search className="absolute left-3 top-3 text-gray-400" size={18}/><input className="w-full border p-3 pl-10 rounded-xl" placeholder="Search downline..." value={search} onChange={e => setSearch(e.target.value)}/></div>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                         {searchResults.map(u => (
                             <div key={u.id} className="flex justify-between items-center p-4 border-b hover:bg-gray-50">
                                 <div><div className="font-bold">{u.fullName} (@{u.username})</div><div className="text-xs text-gray-500">Rank: {u.rank} | Status: <Badge color={u.status === 'ACTIVE' ? 'green' : 'yellow'}>{u.status}</Badge></div></div>
                                 <div className="flex items-center gap-4">
                                     <div className="text-right text-xs text-gray-400">Joined: {new Date(u.joinedAt).toLocaleDateString()}</div>
                                     {currentUser?.role === 'MANAGER' && (
                                         <div className="flex gap-2">
                                             {u.status === 'PENDING' && (
                                                 <button onClick={() => setActivateUser(u)} className="bg-green-50 text-green-600 px-3 py-1 rounded text-xs font-bold hover:bg-green-100 flex items-center gap-1">
                                                     <CheckCircle size={12}/> Activate
                                                 </button>
                                             )}
                                             <button onClick={() => handleViewDashboard(u)} className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded text-xs font-bold hover:bg-indigo-100 flex items-center gap-1">
                                                 <Eye size={12}/> View Dashboard
                                             </button>
                                         </div>
                                     )}
                                 </div>
                             </div>
                         ))}
                         {search && searchResults.length === 0 && <p className="p-6 text-center text-gray-500 italic">No results found.</p>}
                    </div>
                </div>
            )}

            {/* ACTIVATION MODAL FOR DOWNLINES */}
            {activateUser && (
                <div className="fixed inset-0 bg-black/60 z-[999999] flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200">
                    <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden border border-gray-100">
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Activate Downline</h3>
                            <p className="text-sm text-gray-500 mb-6">Enter an activation code to activate <strong>{activateUser.fullName}</strong> (@{activateUser.username}).</p>
                            
                            <input 
                                className="w-full border p-3 rounded-lg text-center font-mono uppercase tracking-widest text-lg mb-6 bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none transition" 
                                placeholder="ACT-XXXXXX" 
                                value={activationCodeInput} 
                                onChange={e => setActivationCodeInput(e.target.value)}
                            />

                            <div className="flex gap-3">
                                <button 
                                    onClick={() => { setActivateUser(null); setActivationCodeInput(''); }} 
                                    className="flex-1 py-3 font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition border border-gray-200"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleActivate} 
                                    className="flex-1 py-3 font-bold text-white bg-green-600 hover:bg-green-700 rounded-xl transition shadow-md"
                                >
                                    Activate Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {view === 'CHAT' && currentUser && (
                <div className="h-[600px] animate-in fade-in">
                    {!isConnected ? (
                        <div className="h-full flex flex-col items-center justify-center bg-gray-50 border rounded-xl shadow-sm text-center p-8">
                            <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-6 animate-bounce"><MessageSquare size={40}/></div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Community Team Chat</h2>
                            <p className="text-gray-500 max-w-md mb-8">Connect with your upline and downline. Your status will appear as online!</p>
                            <button onClick={connectTeamChat} className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-indigo-700 hover:scale-105 transition flex items-center gap-2">
                                <Radio size={18}/> Login to Team Chat
                            </button>
                        </div>
                    ) : (
                        <div className="h-full flex gap-4">
                            <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-xl border border-indigo-100 overflow-hidden relative">
                                <div className="p-4 border-b bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex justify-between items-center shadow-md z-10">
                                    <div className="font-bold flex items-center gap-2">
                                        <MessageSquare size={20} className="text-white"/> 
                                        {chatRecipient ? (
                                            <div className="flex flex-col">
                                                <span className="flex items-center gap-2">Private: {chatRecipient.fullName}</span>
                                                <button onClick={() => setChatRecipient(null)} className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full hover:bg-white/30 self-start flex items-center gap-1 transition mt-0.5"><ChevronLeft size={10}/> Back to Public</button>
                                            </div>
                                        ) : <span>Community Team Chat</span>}
                                    </div>
                                    <button onClick={() => setShowShop(true)} className="bg-yellow-400 border border-yellow-500 text-yellow-900 px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 hover:bg-yellow-500 hover:scale-105 transition-all shadow-lg animate-pulse"><Sparkles size={14} className="text-yellow-900"/> Effects Shop</button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 custom-scrollbar" ref={chatContainerRef} style={{ backgroundImage: 'radial-gradient(#e0e7ff 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                                    {filteredMessages.map(m => {
                                        const isMe = m.userId === currentUser.id;
                                        const effect = activeEffectsList.find(e => e.id === m.nameEffect);
                                        const NameStyle = effect ? effect.style : { color: '#475569' };
                                        const msgUser = users.find(u => u.id === m.userId);
                                        const avatarUrl = msgUser?.profilePhoto || `https://ui-avatars.com/api/?name=${msgUser?.fullName || m.username}`;

                                        return (
                                        <div key={m.id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                                            <div className={`flex gap-2 max-w-[85%] md:max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end`}>
                                                <img src={avatarUrl} className="w-8 h-8 rounded-full border shadow-sm object-cover shrink-0 mb-1" alt="avatar" />
                                                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                                    <div className={`flex items-center gap-1.5 mb-1 px-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                        {!isMe && getRankIcon(m.userRank)}
                                                        <span className={`text-[12px] font-bold ${effect?.className || ''}`} style={NameStyle}>
                                                            {m.username} <span className="text-[10px] opacity-60 font-normal">({m.userRank})</span>
                                                        </span>
                                                        <span className="text-[9px] text-gray-400">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                    </div>
                                                    <div className={`px-4 py-2.5 rounded-2xl text-[14px] shadow-sm leading-relaxed relative ${isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white border border-gray-100 text-gray-700 rounded-bl-none'}`}>
                                                        <p className="whitespace-pre-wrap break-words">{renderMessageContent(m.content)}</p>
                                                        {m.imageUrl && (
                                                            <div className="mt-2">
                                                                <img src={m.imageUrl} alt="attachment" className={`max-w-full rounded-lg border cursor-pointer hover:opacity-90 max-h-48 object-cover ${isMe ? 'border-white/20' : 'border-gray-200'}`} onClick={() => setZoomedImage(m.imageUrl!)}/>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )})}
                                    {filteredMessages.length === 0 && <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-60"><MessageSquare size={48} className="mb-2"/><p className="italic text-sm">No messages yet. Say hello!</p></div>}
                                </div>

                                <div className="p-3 bg-white border-t border-sky-100 relative z-20 shrink-0 shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
                                    {showEmoji && <div className="absolute bottom-16 left-2 bg-white shadow-2xl border rounded-2xl p-3 grid grid-cols-6 gap-2 w-64 z-50 animate-in zoom-in-95 origin-bottom-left">{EMOJIS.map(em => <button key={em} onClick={() => setMessage(prev => prev + em)} className="text-xl hover:bg-indigo-50 p-1.5 rounded-lg transition transform hover:scale-110">{em}</button>)}<button onClick={() => setShowEmoji(false)} className="col-span-6 text-[10px] text-gray-500 bg-gray-100 mt-1 py-1.5 rounded-lg hover:bg-gray-200">Close</button></div>}
                                    
                                    {chatAttachment && (
                                        <div className="absolute bottom-full left-4 mb-2 p-2 bg-white rounded-xl shadow-lg border border-gray-100 flex flex-col">
                                            <button onClick={() => setChatAttachment(null)} className="self-end text-red-500 mb-1 hover:bg-red-50 p-1 rounded"><X size={14}/></button>
                                            <img src={chatAttachment} className="h-20 w-auto rounded object-cover border" />
                                        </div>
                                    )}

                                    <div className="flex gap-2 items-center">
                                        <button onClick={() => setShowEmoji(!showEmoji)} className="text-gray-400 hover:text-indigo-500 transition transform hover:scale-110 p-1"><Smile size={22}/></button>
                                        <div className="relative overflow-hidden flex items-center justify-center p-2 text-gray-400 hover:text-indigo-500 transition">
                                            <input type="file" accept="image/*" onChange={handleImageAttach} className="absolute inset-0 opacity-0 cursor-pointer" />
                                            <Paperclip size={22}/>
                                        </div>
                                        <div className="flex-1 relative"><input className="w-full bg-gray-50 border-0 p-3 pl-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-400 transition text-gray-700 text-sm" placeholder={chatRecipient ? `Message ${chatRecipient.fullName}...` : "Type a message to the team..."} value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()}/></div>
                                        <button onClick={handleSend} className="bg-indigo-500 text-white p-3 rounded-xl font-bold hover:bg-indigo-600 shadow-md hover:shadow-indigo-500/30 transition transform hover:scale-105 active:scale-95"><Send size={18}/></button>
                                    </div>
                                </div>
                            </div>

                            <div className="w-72 bg-white rounded-2xl shadow-xl border border-indigo-50 flex flex-col hidden md:flex overflow-hidden">
                                <div className="p-4 border-b bg-gray-50 font-bold text-gray-700 text-sm flex items-center gap-2"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> Team Online ({teamUsers.length})</div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar bg-slate-50">
                                    {teamUsers.map(u => {
                                        const userEffect = getUserActiveEffect(u);
                                        const NameStyle = userEffect ? userEffect.style : { color: '#1e293b' };
                                        
                                        return (
                                        <div key={u.id} className={`flex items-center gap-3 p-3 bg-white hover:bg-indigo-50 rounded-xl cursor-pointer group border border-transparent hover:border-indigo-100 transition shadow-sm ${u.id === currentUser.id ? 'bg-indigo-50/50' : ''}`} onClick={() => { if(u.id !== currentUser.id) setChatRecipient(u); }}>
                                            <div className="relative">
                                                <img src={u.profilePhoto || `https://ui-avatars.com/api/?name=${u.fullName}`} className="w-10 h-10 rounded-full border-2 border-white shadow-sm group-hover:scale-105 transition"/>
                                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                                            </div>
                                            <div className="overflow-hidden flex-1">
                                                <div className={`text-sm font-bold truncate ${userEffect?.className || ''}`} style={NameStyle}>
                                                    {u.fullName} {u.id === currentUser.id && <span className="text-gray-400 font-normal text-xs">(You)</span>}
                                                </div>
                                                <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">{getRankIcon(u.rank)} {u.rank} <span className="text-gray-300">|</span> <span className="text-gray-400">@{u.username}</span></div>
                                            </div>
                                            {u.id !== currentUser.id && <MessageSquare size={14} className="text-indigo-300 opacity-0 group-hover:opacity-100 transition"/>}
                                        </div>
                                    )})}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* EFFECT SHOP MODAL */}
            {showShop && (
                <div className="fixed inset-0 bg-black/70 z-[999999] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-white/20">
                        <div className="p-6 border-b flex justify-between items-center bg-gradient-to-r from-indigo-500 to-purple-600 text-white relative overflow-hidden">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
                            <h3 className="font-bold text-2xl flex items-center gap-3 relative z-10"><Sparkles className="animate-spin-slow"/> Name Effects Shop</h3>
                            <button onClick={() => setShowShop(false)} className="hover:bg-white/20 p-2 rounded-full transition relative z-10"><X size={24}/></button>
                        </div>
                        <div className="p-4 bg-indigo-50 text-indigo-900 text-sm font-bold flex justify-between items-center shadow-inner border-b border-indigo-100">
                            <div className="flex items-center gap-2"><Wallet size={18} className="text-indigo-600"/><span>Your Points: <span className="text-lg text-indigo-700">{(currentUser?.balances.points || 0).toLocaleString()}</span></span></div>
                            <div className="bg-white px-3 py-1 rounded-full text-xs border border-indigo-200 text-gray-500 shadow-sm hidden sm:block">Click an effect to manage</div>
                        </div>
                        <div className="p-6 overflow-y-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 bg-gray-50 custom-scrollbar">
                            {activeEffectsList.map(effect => {
                                const currentEffects = currentUser?.activeChatEffects || [];
                                const ownedEntry = currentEffects.find(e => e.effectId === effect.id && new Date(e.expiresAt) > new Date());
                                const isOwned = !!ownedEntry;
                                
                                const currentActive = getUserActiveEffect(currentUser!);
                                const isActive = currentActive?.id === effect.id;
                                const daysRemaining = ownedEntry ? Math.ceil((new Date(ownedEntry.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;
                                
                                return (
                                <div 
                                    key={effect.id} 
                                    onClick={() => setSelectedEffect(effect)}
                                    className={`border-2 p-4 rounded-2xl flex flex-col items-center gap-3 transition duration-300 relative group overflow-hidden cursor-pointer ${isActive ? 'border-green-400 bg-green-50 shadow-md ring-2 ring-green-200' : isOwned ? 'border-blue-200 bg-blue-50' : 'border-white bg-white hover:border-indigo-300 hover:shadow-lg'}`}
                                >
                                    {isActive && <div className="absolute top-2 right-2 text-green-600 bg-white rounded-full p-0.5 shadow-sm z-10"><CheckCircle size={16}/></div>}
                                    
                                    <div className="h-16 w-full flex items-center justify-center bg-gray-100 rounded-xl group-hover:bg-white transition shadow-inner">
                                        <span className={`text-lg font-bold ${effect.className || ''}`} style={effect.style}>{effect.name}</span>
                                    </div>
                                    
                                    <div className="w-full mt-auto flex flex-col">
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-gray-500 font-medium">{effect.price} Points</span>
                                            {isOwned && <span className="text-indigo-600 font-bold text-[10px]">{daysRemaining} days left</span>}
                                        </div>
                                    </div>
                                </div>
                            )})}
                            {activeEffectsList.length === 0 && <p className="col-span-full text-center text-gray-500 italic py-4">No chat effects available.</p>}
                        </div>
                    </div>

                    {/* SELECTED EFFECT POP-UP */}
                    {selectedEffect && (
                        <div className="fixed inset-0 bg-black/60 z-[1000000] flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200">
                            <div className="bg-white rounded-2xl w-full max-w-sm text-center shadow-2xl relative overflow-hidden">
                                <div className="p-6">
                                    <button onClick={() => setSelectedEffect(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition bg-gray-100 rounded-full p-1"><X size={20}/></button>
                                    
                                    <div className="h-24 w-full flex items-center justify-center bg-gray-50 border border-gray-100 rounded-xl mb-6 shadow-inner">
                                        <span className={`text-3xl font-bold ${selectedEffect.className || ''}`} style={selectedEffect.style}>{selectedEffect.name}</span>
                                    </div>
                                    
                                    <h3 className="text-2xl font-bold text-gray-900 mb-1">{selectedEffect.name} Effect</h3>
                                    
                                    {(() => {
                                        const currentEffects = currentUser?.activeChatEffects || [];
                                        const ownedEntry = currentEffects.find(e => e.effectId === selectedEffect.id && new Date(e.expiresAt) > new Date());
                                        const isOwned = !!ownedEntry;
                                        const currentActive = getUserActiveEffect(currentUser!);
                                        const isActive = currentActive?.id === selectedEffect.id;
                                        const daysRemaining = ownedEntry ? Math.ceil((new Date(ownedEntry.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

                                        return (
                                            <>
                                                {isOwned ? (
                                                    <p className="text-indigo-600 font-bold mb-6 text-sm flex items-center justify-center gap-1.5"><CheckCircle size={16}/> Owned ({daysRemaining} days remaining)</p>
                                                ) : (
                                                    <p className="text-gray-500 mb-6 text-sm">{selectedEffect.price} Points for {selectedEffect.durationDays} Days</p>
                                                )}

                                                <div className="space-y-3">
                                                    {isOwned ? (
                                                        isActive ? (
                                                            <button onClick={() => { handleDeactivate(); setSelectedEffect(null); }} className="w-full py-3 rounded-xl font-bold bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition shadow-sm flex items-center justify-center gap-2"><X size={18}/> Deactivate Effect</button>
                                                        ) : (
                                                            <button onClick={() => { handleSetAsActive(selectedEffect.id); setSelectedEffect(null); }} className="w-full py-3 rounded-xl font-bold bg-indigo-600 text-white shadow-md hover:bg-indigo-700 hover:scale-105 transition flex items-center justify-center gap-2"><RefreshCw size={18}/> Activate Effect</button>
                                                        )
                                                    ) : (
                                                        <button onClick={() => { handleBuyEffect(selectedEffect.id, selectedEffect.price); setSelectedEffect(null); }} className="w-full py-3 rounded-xl font-bold bg-green-600 text-white shadow-md hover:bg-green-700 hover:scale-105 transition flex items-center justify-center gap-2"><ShoppingCart size={18}/> Buy Now for {selectedEffect.price} Pts</button>
                                                    )}
                                                    <button onClick={() => setSelectedEffect(null)} className="w-full py-3 rounded-xl font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition">Cancel</button>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* FULLSCREEN IMAGE ZOOM MODAL */}
            {zoomedImage && (
                <div 
                    className="fixed inset-0 bg-black/90 z-[999999] flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200 cursor-zoom-out" 
                    onClick={() => setZoomedImage(null)}
                >
                    <button 
                        onClick={() => setZoomedImage(null)} 
                        className="absolute top-6 right-6 text-white hover:text-gray-300 z-50 p-2 bg-black/50 rounded-full transition hover:bg-black/70"
                    >
                        <X size={24}/>
                    </button>
                    <img 
                        src={zoomedImage} 
                        className="max-w-full max-h-full object-contain shadow-2xl rounded-lg cursor-default" 
                        onClick={e => e.stopPropagation()} 
                        alt="Zoomed View"
                    />
                </div>
            )}

            {/* DASHBOARD PREVIEW MODAL */}
            {previewUser && (
                <ManagerDashboardPreview targetUser={previewUser} onClose={() => setPreviewUser(null)} />
            )}
        </div>
    );
};

// ============================================
// LIVE STUDIO VIEW (SIDE-BY-SIDE FULLSCREEN)
// ============================================
export const LiveStudioView: React.FC = () => {
    const { currentUser, settings, chatMessages, sendChatMessage, connectLiveChat, onlineLiveUsers, users, buyChatEffect, confirmAction, updateUser, earnWatchPoints } = useApp();
    
    const [message, setMessage] = useState('');
    const [chatAttachment, setChatAttachment] = useState<string | null>(null);
    const [chatRecipient, setChatRecipient] = useState<User | null>(null); 
    const [showEmoji, setShowEmoji] = useState(false);
    const [showShop, setShowShop] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false); 
    const [chatTab, setChatTab] = useState<'CHAT' | 'VIEWERS'>('CHAT'); 
    const [rewardNotice, setRewardNotice] = useState<string | null>(null);
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);
    const [selectedEffect, setSelectedEffect] = useState<ChatEffectSetting | null>(null);
    const [previewUser, setPreviewUser] = useState<User | null>(null);

    const [isVideoPlaying, setIsVideoPlaying] = useState(false);

    const chatContainerRef = useRef<HTMLDivElement>(null);

    const activeEffectsList = (settings.chatEffects && settings.chatEffects.length > 0) ? settings.chatEffects : DEFAULT_EFFECTS;

    const isConnected = currentUser && onlineLiveUsers.includes(currentUser.id);
    const onlineUsersFull = useMemo(() => users.filter(u => onlineLiveUsers.includes(u.id)), [users, onlineLiveUsers]);
    const hasLiveVideo = !!settings.liveStudioVideoUrl;

    useEffect(() => {
        setIsVideoPlaying(false);
    }, [settings.liveStudioVideoUrl]);

    const getRequiredSeconds = useCallback(() => {
        if (!settings.watchToEarnEnabled) return 0;
        const val = settings.watchToEarnInterval || 5;
        const type = settings.watchToEarnIntervalType || 'MINUTES';
        if (type === 'SECONDS') return val;
        if (type === 'MINUTES') return val * 60;
        if (type === 'HOURS') return val * 3600;
        return val * 60;
    }, [settings]);

    const [watchSecondsLeft, setWatchSecondsLeft] = useState(getRequiredSeconds());
    const [canClaimPoints, setCanClaimPoints] = useState(false);

    useEffect(() => {
        if (!isConnected || !settings.watchToEarnEnabled || canClaimPoints || !hasLiveVideo || !isVideoPlaying) return;
        const reqSecs = getRequiredSeconds();
        if (reqSecs <= 0) return;

        const timer = setInterval(() => {
            setWatchSecondsLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setCanClaimPoints(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isConnected, settings.watchToEarnEnabled, canClaimPoints, getRequiredSeconds, hasLiveVideo, isVideoPlaying]);

    useEffect(() => {
        if (chatContainerRef.current && chatTab === 'CHAT') {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatMessages, chatTab]);

    const handleImageAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 500; 
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height = height * (MAX_WIDTH / width);
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                setChatAttachment(canvas.toDataURL('image/jpeg', 0.6));
            }
        }
    };

    const handleSend = () => {
        if (!message.trim() && !chatAttachment) return;
        if (chatRecipient && chatRecipient.id === currentUser?.id) {
            alert("You cannot private message yourself.");
            return;
        }
        sendChatMessage(message, 'LIVE_STUDIO', chatRecipient?.id, chatAttachment || undefined);
        setMessage('');
        setChatAttachment(null);
        setShowEmoji(false);
    };

    const renderMessageContent = (text: string) => {
        if (!text) return null;
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const parts = text.split(urlRegex);
        return parts.map((part, i) => {
            if (part.match(urlRegex)) {
                return <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline font-bold opacity-90 hover:opacity-100 text-blue-300">{part}</a>;
            }
            return <span key={i}>{part}</span>;
        });
    };

    const getYoutubeEmbed = (url: string) => {
        if (!url) return '';
        try { 
            const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/); 
            return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?rel=0&modestbranding=1&autoplay=1` : url; 
        } catch (e) { return url; }
    };

    const filteredMessages = chatMessages.filter(m => {
        if (m.type !== 'LIVE_STUDIO') return false;
        if (chatRecipient) {
            return (m.userId === currentUser?.id && m.recipientId === chatRecipient.id) || 
                   (m.userId === chatRecipient.id && m.recipientId === currentUser?.id);
        }
        return !m.recipientId; 
    });

    const getRankIcon = (rank: string) => {
        const iconData = settings.ranks?.find(r => r.name === rank)?.badgeIcon;
        if (iconData && iconData.startsWith('data:')) {
            return <img src={iconData} className="w-4 h-4 object-contain" alt={rank}/>;
        }
        return <Award size={14} className="text-gray-400"/>;
    };

    const getUserActiveEffect = (u: User) => {
        if (!u.activeChatEffects) return null;
        const valid = u.activeChatEffects.filter(e => new Date(e.expiresAt) > new Date());
        if (valid.length === 0) return null;
        const lastApplied = valid[valid.length - 1];
        if (lastApplied.effectId === 'OFF') return null;
        return activeEffectsList.find(e => e.id === lastApplied.effectId);
    };

    const handleBuyEffect = async (effectId: string, price: number) => {
        if (!currentUser) return;
        const confirmed = await confirmAction(`Buy this effect for ${price} points?`);
        if (!confirmed) return;

        if (currentUser.balances.points < price) {
            alert("Insufficient Points to buy this effect.");
            return;
        }

        buyChatEffect(effectId, price);
    };

    const handleSetAsActive = (effectId: string) => {
        if (!currentUser || !currentUser.activeChatEffects) return;
        let currentList = [...currentUser.activeChatEffects];
        const targetIndex = currentList.findIndex(e => e.effectId === effectId && new Date(e.expiresAt) > new Date());
        if (targetIndex !== -1) {
            const item = currentList[targetIndex];
            currentList.splice(targetIndex, 1);
            currentList.push(item); 
            updateUser(currentUser.id, { activeChatEffects: currentList });
        }
    };

    const handleDeactivate = () => {
        if (!currentUser) return;
        const currentList = [...(currentUser.activeChatEffects || [])];
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);
        currentList.push({ effectId: 'OFF', expiresAt: expiry.toISOString() });
        updateUser(currentUser.id, { activeChatEffects: currentList });
    };

    return (
        <div className="flex flex-col gap-4 animate-in fade-in w-full h-full">
            {/* CSS EFFECT STYLES */}
            <style>{`
                @keyframes rainbow { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
                .effect-rainbow { animation: rainbow 3s linear infinite; }
                @keyframes fire { 0% { text-shadow: 0 0 4px #ff0000; } 50% { text-shadow: 0 -2px 10px #ffaa00; } 100% { text-shadow: 0 0 4px #ff0000; } }
                .effect-fire { animation: fire 1.5s ease-in-out infinite; }
                @keyframes neon { 0%, 100% { text-shadow: 0 0 5px #fff, 0 0 10px #2dd4bf; } 50% { text-shadow: 0 0 2px #fff, 0 0 5px #2dd4bf; } }
                .effect-neon { animation: neon 2s infinite alternate; }
                @keyframes lightning { 0%, 100% { opacity: 1; text-shadow: 0 0 10px #38bdf8; } 50% { opacity: 0.8; text-shadow: 0 0 20px #7dd3fc; } }
                .effect-lightning { animation: lightning 0.2s infinite; }
                @keyframes smoke { 0%, 100% { filter: blur(0px); transform: translateY(0); opacity: 1; } 50% { filter: blur(1px); transform: translateY(-1px); opacity: 0.8; } }
                .effect-smoke { animation: smoke 3s infinite; }
                @keyframes glitter { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.7; transform: scale(1.02); text-shadow: 0px 0px 8px #f472b6; } }
                .effect-glitter { animation: glitter 1s infinite; }
                @keyframes burning { 0%, 100% { border-bottom-color: #ea580c; text-shadow: 0px 1px 2px #ea580c; } 50% { border-bottom-color: #f97316; text-shadow: 0px 3px 5px #f97316; } }
                .effect-burning { animation: burning 0.5s infinite alternate; }
                @keyframes bounceFx { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
                .effect-bounce { animation: bounceFx 1s infinite; }
            `}</style>

            {/* WATCH-TO-EARN TOP BANNER */}
            {settings.watchToEarnEnabled && (
                <div className="w-full bg-gradient-to-r from-cyan-600 to-blue-700 border-2 border-cyan-400 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center shadow-[0_0_15px_rgba(6,182,212,0.3)] text-white relative overflow-hidden z-20">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
                    <div className="flex items-center gap-4 mb-3 sm:mb-0 relative z-10">
                        <div className="bg-white/20 p-2.5 rounded-full animate-pulse shadow-inner"><Clock size={28}/></div>
                        <div>
                            <div className="font-black text-xl tracking-wide">Watch & Earn Points!</div>
                            <div className="text-sm text-cyan-100 font-medium">Stay active in the Live Studio to earn free points.</div>
                        </div>
                    </div>
                    
                    <div className="relative z-10 shrink-0">
                        {!isConnected ? (
                             <div className="bg-black/30 px-4 py-2.5 rounded-xl border border-white/20 shadow-inner text-sm font-bold text-cyan-100 flex items-center gap-2">
                                 <Radio size={16} className="animate-pulse text-cyan-400"/> Login to Chat to Earn
                             </div>
                        ) : !hasLiveVideo || !isVideoPlaying ? (
                             <div className="bg-black/30 px-4 py-2.5 rounded-xl border border-white/20 shadow-inner text-sm font-bold text-yellow-300 flex items-center gap-2">
                                 <MonitorPlay size={16} className="animate-pulse"/> Waiting for Video...
                             </div>
                        ) : canClaimPoints ? (
                            <button 
                                onClick={() => {
                                    earnWatchPoints(settings.watchToEarnPoints);
                                    setRewardNotice(`+${settings.watchToEarnPoints} Points Claimed!`);
                                    setTimeout(() => setRewardNotice(null), 4000);
                                    setCanClaimPoints(false);
                                    setWatchSecondsLeft(getRequiredSeconds());
                                }}
                                className="bg-yellow-400 text-yellow-900 px-6 py-2.5 rounded-xl font-black text-lg animate-bounce shadow-[0_0_20px_rgba(250,204,21,0.8)] border-2 border-white hover:bg-yellow-300 hover:scale-110 transition flex items-center gap-2"
                            >
                                <Sparkles size={20}/> CLAIM {settings.watchToEarnPoints} POINTS!
                            </button>
                        ) : (
                            <div className="flex items-center gap-3 bg-black/30 p-2 rounded-xl border border-white/20 shadow-inner">
                                <span className="text-sm font-bold text-cyan-200 uppercase tracking-widest pl-2">Reward In:</span>
                                <div className="text-2xl font-black bg-black/40 text-white px-4 py-1.5 rounded-lg font-mono tracking-widest shadow-md">
                                    {Math.floor(watchSecondsLeft / 60).toString().padStart(2, '0')}:{(watchSecondsLeft % 60).toString().padStart(2, '0')}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* MAIN VIDEO & CHATBOX LAYOUT */}
            <div className={isFullscreen ? "fixed inset-0 z-[9999] bg-gray-900 flex flex-col lg:flex-row animate-in fade-in" : "flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] min-h-[600px] w-full"}>
                
                {/* VIDEO SECTION */}
                <div className={`relative bg-black flex-1 flex flex-col ${isFullscreen ? '' : 'rounded-2xl overflow-hidden shadow-2xl border border-gray-200'}`}>
                    {hasLiveVideo ? (
                        <iframe 
                            src={getYoutubeEmbed(settings.liveStudioVideoUrl!)} 
                            className="w-full h-full flex-1" 
                            frameBorder="0" 
                            allow="autoplay; encrypted-media" 
                            allowFullScreen
                            onLoad={() => setIsVideoPlaying(true)}
                        ></iframe>
                    ) : (
                        <div className="flex flex-col items-center justify-center w-full h-full text-gray-500 bg-gray-100">
                            <MonitorPlay size={64} className="mb-4 opacity-50"/>
                            <p>No Live Broadcast currently running.</p>
                        </div>
                    )}
                    
                    {/* Floating Reward Notice */}
                    {rewardNotice && (
                        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 px-8 py-4 rounded-full font-black text-xl shadow-[0_0_30px_rgba(250,204,21,0.8)] flex items-center gap-3 animate-in zoom-in slide-in-from-bottom-10 z-20 border-4 border-white">
                            <Coins className="animate-spin-slow" size={32}/> {rewardNotice}
                        </div>
                    )}

                    {/* Overlay Badges */}
                    <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-10">
                        <div className="bg-red-600 text-white px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 shadow-lg animate-pulse border border-red-500">
                            <div className="w-2 h-2 bg-white rounded-full"></div> LIVE
                        </div>
                        <div className="bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 shadow-lg border border-white/10">
                            <Users size={14} className="text-cyan-400"/> {onlineUsersFull.length} Viewers
                        </div>
                    </div>
                    
                    {/* Maximize Button */}
                    <button onClick={() => setIsFullscreen(!isFullscreen)} className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white p-2.5 rounded-lg hover:bg-black/80 z-10 transition border border-white/10 shadow-lg">
                        {isFullscreen ? <Minimize size={20}/> : <Maximize size={20}/>}
                    </button>
                </div>

                {/* CHAT SECTION */}
                <div className={`flex flex-col ${isFullscreen ? 'w-full lg:w-[400px] xl:w-[450px] bg-white border-l border-gray-200' : 'w-full lg:w-[350px] xl:w-[450px] bg-white rounded-2xl shadow-xl border border-sky-100'} overflow-hidden relative`}>
                    {!isConnected ? (
                        <div className="h-full flex flex-col items-center justify-center bg-sky-50 text-center p-8">
                            <div className="w-20 h-20 bg-cyan-100 text-cyan-600 rounded-full flex items-center justify-center mb-6 animate-bounce"><MonitorPlay size={32}/></div>
                            <h2 className="text-xl font-bold text-sky-900 mb-2">Live Chatbox</h2>
                            <p className="text-sky-600/70 text-sm max-w-md mb-8">Login to interact with all online members during the broadcast!</p>
                            <button onClick={connectLiveChat} className="bg-cyan-500 text-white w-full py-3 rounded-xl font-bold shadow-lg hover:bg-cyan-600 hover:scale-105 transition flex items-center justify-center gap-2">
                                <Radio size={18}/> Login to Chat
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white flex flex-col shadow-md z-10" style={{ backgroundImage: 'linear-gradient(to right, #0ea5e9, #06b6d4), url("https://www.transparenttextures.com/patterns/cubes.png")' }}>
                                <div className="flex justify-between items-center p-3 border-b border-white/10">
                                    <div className="font-bold flex items-center gap-2 text-sm">
                                        <MonitorPlay size={18} className="text-white"/> 
                                        {chatRecipient ? (
                                            <div className="flex flex-col">
                                                <span className="flex items-center gap-2">Private: {chatRecipient.fullName}</span>
                                                <button onClick={() => setChatRecipient(null)} className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full hover:bg-white/30 self-start flex items-center gap-1 transition mt-0.5"><ChevronLeft size={10}/> Back to Public</button>
                                            </div>
                                        ) : <span>Community Chat</span>}
                                    </div>
                                    <button onClick={() => setShowShop(true)} className="bg-yellow-400 border border-yellow-500 text-yellow-900 px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 hover:bg-yellow-500 hover:scale-105 transition-all shadow-lg animate-pulse"><Sparkles size={14} className="text-yellow-900"/> Effects Shop</button>
                                </div>
                                
                                {/* Chat / Viewers Tabs */}
                                <div className="flex bg-black/10">
                                    <button onClick={() => setChatTab('CHAT')} className={`flex-1 py-2 text-xs font-bold border-b-2 transition ${chatTab === 'CHAT' ? 'border-white text-white' : 'border-transparent text-white/60 hover:bg-white/10'}`}>Live Chat</button>
                                    <button onClick={() => setChatTab('VIEWERS')} className={`flex-1 py-2 text-xs font-bold border-b-2 transition ${chatTab === 'VIEWERS' ? 'border-white text-white' : 'border-transparent text-white/60 hover:bg-white/10'}`}>Online ({onlineUsersFull.length})</button>
                                </div>
                            </div>

                            {/* Scrolling Pinned Announcement */}
                            {!chatRecipient && chatTab === 'CHAT' && settings.liveStudioAnnouncement && (
                                <div className="bg-sky-50 border-b border-sky-100 p-3 text-sky-800 flex items-center gap-3 shadow-inner z-10 overflow-hidden">
                                    <Pin size={20} className="shrink-0 text-cyan-600"/>
                                    <marquee className="font-bold text-lg whitespace-nowrap tracking-wide flex-1" scrollamount="5">{settings.liveStudioAnnouncement}</marquee>
                                </div>
                            )}

                            {/* View Area */}
                            <div className="flex-1 overflow-y-auto bg-slate-50 custom-scrollbar relative" ref={chatContainerRef} style={{ backgroundImage: 'radial-gradient(#e0f2fe 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                                {chatTab === 'CHAT' ? (
                                    <div className="p-4 space-y-4">
                                        {filteredMessages.map(m => {
                                            const isMe = m.userId === currentUser.id;
                                            const effect = activeEffectsList.find(e => e.id === m.nameEffect);
                                            const msgUser = users.find(u => u.id === m.userId);
                                            const isHost = msgUser?.isHost;
                                            const NameStyle = effect ? effect.style : { color: isHost ? '#0284c7' : '#475569' };
                                            const avatarUrl = msgUser?.profilePhoto || `https://ui-avatars.com/api/?name=${msgUser?.fullName || m.username}`;

                                            return (
                                            <div key={m.id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                                                <div className={`flex gap-2 max-w-[85%] md:max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end`}>
                                                    <img src={avatarUrl} className="w-8 h-8 rounded-full border shadow-sm object-cover shrink-0 mb-1" alt="avatar" />
                                                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                                        <div className={`flex items-center gap-1.5 mb-1 px-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                            {!isMe && getRankIcon(m.userRank)}
                                                            {isHost && <Badge color="blue">HOST</Badge>}
                                                            <span className={`text-[12px] font-bold ${effect?.className || ''}`} style={NameStyle}>
                                                                {m.username} <span className="text-[10px] opacity-60 font-normal">({msgUser?.fullName || m.username})</span>
                                                            </span>
                                                            <span className="text-[9px] text-gray-400">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                        </div>
                                                        <div className={`px-4 py-2.5 rounded-2xl text-[14px] shadow-sm leading-relaxed relative ${isMe ? 'bg-cyan-500 text-white rounded-br-none' : isHost ? 'bg-sky-50 border border-sky-200 text-sky-900 rounded-bl-none font-medium' : 'bg-white border border-gray-100 text-gray-700 rounded-bl-none'}`}>
                                                            <p className="whitespace-pre-wrap break-words">{renderMessageContent(m.content)}</p>
                                                            {m.imageUrl && (
                                                                <div className="mt-2">
                                                                    <img src={m.imageUrl} alt="attachment" className={`max-w-full rounded-lg border cursor-pointer hover:opacity-90 max-h-48 object-cover ${isMe ? 'border-white/20' : 'border-gray-200'}`} onClick={() => setZoomedImage(m.imageUrl!)}/>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )})}
                                        {filteredMessages.length === 0 && <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-60 mt-10"><MessageSquare size={40} className="mb-2"/><p className="italic text-sm">No messages yet. Be the first!</p></div>}
                                    </div>
                                ) : (
                                    <div className="p-2 space-y-2">
                                        <div className="text-xs font-bold text-sky-600 uppercase px-2 pt-2 pb-1 border-b border-sky-100">All Online Viewers ({onlineUsersFull.length})</div>
                                        {onlineUsersFull.map(u => {
                                            const userEffect = getUserActiveEffect(u);
                                            const NameStyle = userEffect ? userEffect.style : { color: u.isHost ? '#0284c7' : '#1e293b' };
                                            
                                            return (
                                            <div key={u.id} className={`flex items-center gap-3 p-3 bg-white hover:bg-sky-50 rounded-xl cursor-pointer group border border-transparent hover:border-sky-100 transition shadow-sm ${u.id === currentUser.id ? 'bg-sky-50/50' : ''}`} 
                                                 onClick={() => { 
                                                     if(u.id !== currentUser.id) {
                                                         setChatRecipient(u); 
                                                         setChatTab('CHAT');
                                                     } else {
                                                         alert("Cannot private message yourself."); 
                                                     }
                                                 }}>
                                                <div className="relative">
                                                    <img src={u.profilePhoto || `https://ui-avatars.com/api/?name=${u.fullName}`} className="w-10 h-10 rounded-full border-2 border-white shadow-sm group-hover:scale-105 transition"/>
                                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-cyan-500 rounded-full border-2 border-white"></div>
                                                </div>
                                                <div className="overflow-hidden flex-1">
                                                    <div className={`text-sm font-bold truncate flex items-center gap-1 ${userEffect?.className || ''}`} style={NameStyle}>
                                                        {u.isHost && <Badge color="blue">Host</Badge>}
                                                        {u.fullName} {u.id === currentUser.id && <span className="text-gray-400 font-normal text-xs">(You)</span>}
                                                    </div>
                                                    <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">{getRankIcon(u.rank)} {u.rank} <span className="text-gray-300">|</span> <span className="text-gray-400">@{u.username}</span></div>
                                                </div>
                                                {u.id !== currentUser.id && <MessageSquare size={14} className="text-cyan-400 opacity-0 group-hover:opacity-100 transition"/>}
                                            </div>
                                        )})}
                                    </div>
                                )}
                            </div>

                            {/* Message Input Box */}
                            {chatTab === 'CHAT' && (
                                <div className="p-3 bg-white border-t border-sky-100 relative z-20 shrink-0 shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
                                    {showEmoji && <div className="absolute bottom-16 left-2 bg-white shadow-2xl border rounded-2xl p-3 grid grid-cols-6 gap-2 w-64 z-50 animate-in zoom-in-95 origin-bottom-left">{EMOJIS.map(em => <button key={em} onClick={() => setMessage(prev => prev + em)} className="text-xl hover:bg-sky-50 p-1.5 rounded-lg transition transform hover:scale-110">{em}</button>)}<button onClick={() => setShowEmoji(false)} className="col-span-6 text-[10px] text-gray-500 bg-gray-100 mt-1 py-1.5 rounded-lg hover:bg-gray-200">Close</button></div>}
                                    
                                    {chatAttachment && (
                                        <div className="absolute bottom-full left-4 mb-2 p-2 bg-white rounded-xl shadow-lg border border-gray-100 flex flex-col">
                                            <button onClick={() => setChatAttachment(null)} className="self-end text-red-500 mb-1 hover:bg-red-50 p-1 rounded"><X size={14}/></button>
                                            <img src={chatAttachment} className="h-20 w-auto rounded object-cover border" />
                                        </div>
                                    )}

                                    <div className="flex gap-2 items-center">
                                        <button onClick={() => setShowEmoji(!showEmoji)} className="text-gray-400 hover:text-cyan-500 transition transform hover:scale-110 p-1"><Smile size={22}/></button>
                                        <div className="relative overflow-hidden flex items-center justify-center p-2 text-gray-400 hover:text-cyan-500 transition">
                                            <input type="file" accept="image/*" onChange={handleImageAttach} className="absolute inset-0 opacity-0 cursor-pointer" />
                                            <Paperclip size={22}/>
                                        </div>
                                        <div className="flex-1 relative"><input className="w-full bg-gray-50 border-0 p-3 pl-3 rounded-xl outline-none focus:ring-2 focus:ring-cyan-400 transition text-gray-700 text-sm" placeholder={chatRecipient ? `Message ${chatRecipient.fullName}...` : "Send message..."} value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()}/></div>
                                        <button onClick={handleSend} className="bg-cyan-500 text-white p-3 rounded-xl font-bold hover:bg-cyan-600 shadow-md hover:shadow-cyan-500/30 transition transform hover:scale-105 active:scale-95"><Send size={18}/></button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* EFFECT SHOP MODAL */}
                {showShop && (
                    <div className="fixed inset-0 bg-black/70 z-[999999] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                        <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-white/20">
                            <div className="p-6 border-b flex justify-between items-center bg-gradient-to-r from-cyan-500 to-blue-600 text-white relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
                                <h3 className="font-bold text-2xl flex items-center gap-3 relative z-10"><Sparkles className="animate-spin-slow"/> Name Effects Shop</h3>
                                <button onClick={() => setShowShop(false)} className="hover:bg-white/20 p-2 rounded-full transition relative z-10"><X size={24}/></button>
                            </div>
                            <div className="p-4 bg-sky-50 text-sky-900 text-sm font-bold flex justify-between items-center shadow-inner border-b border-sky-100">
                                <div className="flex items-center gap-2"><Wallet size={18} className="text-cyan-600"/><span>Your Points: <span className="text-lg text-cyan-700">{(currentUser?.balances.points || 0).toLocaleString()}</span></span></div>
                                <div className="bg-white px-3 py-1 rounded-full text-xs border border-sky-200 text-gray-500 shadow-sm hidden sm:block">Click an effect to manage</div>
                            </div>
                            <div className="p-6 overflow-y-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 bg-gray-50 custom-scrollbar">
                                {activeEffectsList.map(effect => {
                                    const currentEffects = currentUser?.activeChatEffects || [];
                                    const ownedEntry = currentEffects.find(e => e.effectId === effect.id && new Date(e.expiresAt) > new Date());
                                    const isOwned = !!ownedEntry;
                                    
                                    const currentActive = getUserActiveEffect(currentUser!);
                                    const isActive = currentActive?.id === effect.id;
                                    const daysRemaining = ownedEntry ? Math.ceil((new Date(ownedEntry.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;
                                    
                                    return (
                                    <div 
                                        key={effect.id} 
                                        onClick={() => setSelectedEffect(effect)}
                                        className={`border-2 p-4 rounded-2xl flex flex-col items-center gap-3 transition duration-300 relative group overflow-hidden cursor-pointer ${isActive ? 'border-cyan-400 bg-cyan-50 shadow-md ring-2 ring-cyan-200' : isOwned ? 'border-sky-200 bg-sky-50' : 'border-white bg-white hover:border-cyan-300 hover:shadow-lg'}`}
                                    >
                                        {isActive && <div className="absolute top-2 right-2 text-cyan-600 bg-white rounded-full p-0.5 shadow-sm z-10"><CheckCircle size={16}/></div>}
                                        
                                        <div className="h-16 w-full flex items-center justify-center bg-gray-100 rounded-xl group-hover:bg-white transition shadow-inner">
                                            <span className={`text-lg font-bold ${effect.className || ''}`} style={effect.style}>{effect.name}</span>
                                        </div>
                                        
                                        <div className="w-full mt-auto flex flex-col">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-gray-500 font-medium">{effect.price} Points</span>
                                                {isOwned && <span className="text-cyan-600 font-bold text-[10px]">{daysRemaining} days left</span>}
                                            </div>
                                        </div>
                                    </div>
                                )})}
                                {activeEffectsList.length === 0 && <p className="col-span-full text-center text-gray-500 italic py-4">No chat effects available.</p>}
                            </div>
                        </div>

                        {/* SELECTED EFFECT POP-UP */}
                        {selectedEffect && (
                            <div className="fixed inset-0 bg-black/60 z-[1000000] flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200">
                                <div className="bg-white rounded-2xl w-full max-w-sm text-center shadow-2xl relative overflow-hidden">
                                    <div className="p-6">
                                        <button onClick={() => setSelectedEffect(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition bg-gray-100 rounded-full p-1"><X size={20}/></button>
                                        
                                        <div className="h-24 w-full flex items-center justify-center bg-gray-50 border border-gray-100 rounded-xl mb-6 shadow-inner">
                                            <span className={`text-3xl font-bold ${selectedEffect.className || ''}`} style={selectedEffect.style}>{selectedEffect.name}</span>
                                        </div>
                                        
                                        <h3 className="text-2xl font-bold text-gray-900 mb-1">{selectedEffect.name} Effect</h3>
                                        
                                        {(() => {
                                            const currentEffects = currentUser?.activeChatEffects || [];
                                            const ownedEntry = currentEffects.find(e => e.effectId === selectedEffect.id && new Date(e.expiresAt) > new Date());
                                            const isOwned = !!ownedEntry;
                                            const currentActive = getUserActiveEffect(currentUser!);
                                            const isActive = currentActive?.id === selectedEffect.id;
                                            const daysRemaining = ownedEntry ? Math.ceil((new Date(ownedEntry.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

                                            return (
                                                <>
                                                    {isOwned ? (
                                                        <p className="text-cyan-600 font-bold mb-6 text-sm flex items-center justify-center gap-1.5"><CheckCircle size={16}/> Owned ({daysRemaining} days remaining)</p>
                                                    ) : (
                                                        <p className="text-gray-500 mb-6 text-sm">{selectedEffect.price} Points for {selectedEffect.durationDays} Days</p>
                                                    )}

                                                    <div className="space-y-3">
                                                        {isOwned ? (
                                                            isActive ? (
                                                                <button onClick={() => { handleDeactivate(); setSelectedEffect(null); }} className="w-full py-3 rounded-xl font-bold bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 transition shadow-sm flex items-center justify-center gap-2"><X size={18}/> Deactivate Effect</button>
                                                            ) : (
                                                                <button onClick={() => { handleSetAsActive(selectedEffect.id); setSelectedEffect(null); }} className="w-full py-3 rounded-xl font-bold bg-cyan-600 text-white shadow-md hover:bg-cyan-700 hover:scale-105 transition flex items-center justify-center gap-2"><RefreshCw size={18}/> Activate Effect</button>
                                                            )
                                                        ) : (
                                                            <button onClick={() => { handleBuyEffect(selectedEffect.id, selectedEffect.price); setSelectedEffect(null); }} className="w-full py-3 rounded-xl font-bold bg-green-600 text-white shadow-md hover:bg-green-700 hover:scale-105 transition flex items-center justify-center gap-2"><ShoppingCart size={18}/> Buy Now for {selectedEffect.price} Pts</button>
                                                        )}
                                                        <button onClick={() => setSelectedEffect(null)} className="w-full py-3 rounded-xl font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition">Cancel</button>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* FULLSCREEN IMAGE ZOOM MODAL */}
            {zoomedImage && (
                <div 
                    className="fixed inset-0 bg-black/90 z-[999999] flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200 cursor-zoom-out" 
                    onClick={() => setZoomedImage(null)}
                >
                    <button 
                        onClick={() => setZoomedImage(null)} 
                        className="absolute top-6 right-6 text-white hover:text-gray-300 z-50 p-2 bg-black/50 rounded-full transition hover:bg-black/70"
                    >
                        <X size={24}/>
                    </button>
                    <img 
                        src={zoomedImage} 
                        className="max-w-full max-h-full object-contain shadow-2xl rounded-lg cursor-default" 
                        onClick={e => e.stopPropagation()} 
                        alt="Zoomed View"
                    />
                </div>
            )}

            {/* DASHBOARD PREVIEW MODAL */}
            {previewUser && (
                <ManagerDashboardPreview targetUser={previewUser} onClose={() => setPreviewUser(null)} />
            )}
        </div>
    );
};