import React, { useState, useEffect } from 'react';
import { useApp } from '../services/AppContext';
import { Badge } from './SharedUI';
import { ExternalLink, MessageSquare, Plus, X, Clock, CheckCircle, Paperclip, Send, ArrowLeft, AlertCircle, Bell } from 'lucide-react';

export const MyLandingPageView: React.FC = () => {
    const { currentUser, updateUser } = useApp();
    const [headline, setHeadline] = useState(currentUser?.landingPageHeadline || '');
    const [description, setDescription] = useState(currentUser?.landingPageDescription || 'Discover the perfect blend of health and wealth. Join my team at GMN ASINdero today!');
    const [video, setVideo] = useState(currentUser?.landingPageVideo || '');

    // FIX: Ensure the fields are always synced with the latest database/currentUser changes.
    useEffect(() => {
        if (currentUser) {
            setHeadline(currentUser.landingPageHeadline || '');
            setDescription(currentUser.landingPageDescription || 'Discover the perfect blend of health and wealth. Join my team at GMN ASINdero today!');
            setVideo(currentUser.landingPageVideo || '');
        }
    }, [currentUser]);

    if (!currentUser) return null;

    const myUrl = `${window.location.origin}/?ref=${currentUser.username}`;

    const handleSave = () => {
        updateUser(currentUser.id, { 
            landingPageHeadline: headline, 
            landingPageDescription: description, 
            landingPageVideo: video 
        });
        alert("Landing Page Settings Saved Successfully!");
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-lg mb-4">My Personal Landing Page</h3>
                <p className="text-sm text-gray-500 mb-6">Customize the page your referrals will see when they use your link.</p>
                
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500">Your Referral Link</label>
                        <div className="flex gap-2">
                            <input className="w-full border p-2 rounded bg-gray-50 text-gray-600 font-medium" readOnly value={myUrl} />
                            <button onClick={() => { navigator.clipboard.writeText(myUrl); alert("Link Copied!"); }} className="bg-indigo-600 text-white px-4 rounded font-bold text-sm hover:bg-indigo-700 transition">Copy</button>
                        </div>
                    </div>
                    
                    <div>
                        <label className="text-xs font-bold text-gray-500">Custom Headline</label>
                        <input className="w-full border p-2 rounded" placeholder={`Welcome to ${currentUser.fullName}'s Community`} value={headline} onChange={e => setHeadline(e.target.value)} />
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-500">Custom Description</label>
                        <textarea className="w-full border p-2 rounded text-sm" rows={3} placeholder="Discover the perfect blend of health and wealth. Join my team at GMN ASINdero today!" value={description} onChange={e => setDescription(e.target.value)} />
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-500">YouTube Video URL (Optional)</label>
                        <input className="w-full border p-2 rounded" placeholder="https://youtube.com/watch?v=..." value={video} onChange={e => setVideo(e.target.value)} />
                        <div className="text-[10px] text-gray-400 mt-1">Embed a personal welcome video for your prospects. Regular links, youtu.be, and Shorts are supported.</div>
                    </div>

                    <button onClick={handleSave} className="bg-green-600 text-white px-6 py-2 rounded font-bold hover:bg-green-700 transition shadow-md">Save Changes</button>
                </div>
            </div>

            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                <h4 className="font-bold text-gray-600 mb-2">Preview Your Landing Page</h4>
                <a href={myUrl} target="_blank" rel="noopener noreferrer" className="bg-white border border-gray-300 text-indigo-600 px-6 py-2 rounded-full font-bold hover:bg-indigo-50 inline-flex items-center gap-2 shadow-sm transition">
                    Open Live Preview <ExternalLink size={16}/>
                </a>
            </div>
        </div>
    );
};

export const SupportTicketModule: React.FC = () => {
    const { currentUser, tickets, createTicket, replyTicket } = useApp();
    const [view, setView] = useState<'LIST' | 'CREATE' | 'DETAIL'>('LIST');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [attachment, setAttachment] = useState(''); 
    const [replyAttachment, setReplyAttachment] = useState('');
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
    const [reply, setReply] = useState('');
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const myTickets = tickets.filter(t => t.userId === currentUser?.id).sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    const activeTicket = tickets.find(t => t.id === selectedTicketId);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>, setter: (s: string) => void) => {
        if(e.target.files?.[0]) {
            const reader = new FileReader();
            reader.onloadend = () => setter(reader.result as string);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="space-y-6 relative">
            {view === 'LIST' && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-[500px]">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <div>
                            <h3 className="font-bold text-2xl text-gray-800 flex items-center gap-2">
                                <MessageSquare className="text-indigo-600" size={24}/> Help & Support <Bell className="text-gray-400 ml-1" size={18}/>
                            </h3>
                            <p className="text-sm text-gray-500">View and manage your support tickets.</p>
                        </div>
                        <button onClick={() => setView('CREATE')} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition flex items-center gap-2 shadow-md hover:shadow-lg w-full sm:w-auto justify-center">
                            <Plus size={18}/> New Ticket
                        </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {myTickets.map(t => (
                            <div key={t.id} onClick={() => { setSelectedTicketId(t.id); setView('DETAIL'); }} className="p-5 border border-gray-200 rounded-2xl hover:border-indigo-300 hover:shadow-md cursor-pointer flex flex-col justify-between transition group bg-white">
                                <div className="flex justify-between items-start mb-3">
                                    <Badge color={t.status === 'OPEN' ? 'green' : 'gray'}>{t.status}</Badge>
                                    <div className="flex items-center gap-1 text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
                                        <Clock size={12}/> {new Date(t.updatedAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="font-bold text-gray-800 text-lg line-clamp-1 mb-1 group-hover:text-indigo-700 transition">{t.subject}</div>
                                <div className="text-xs text-gray-500 font-mono tracking-wider opacity-60">ID: {t.id.split('_').pop()?.toUpperCase()}</div>
                            </div>
                        ))}
                        {myTickets.length === 0 && (
                            <div className="col-span-full py-16 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl">
                                <AlertCircle size={48} className="mb-4 opacity-50"/>
                                <p className="font-medium text-gray-500">No support tickets found.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {view === 'CREATE' && (
                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl mx-auto animate-in fade-in">
                    <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                        <button onClick={() => setView('LIST')} className="text-gray-400 hover:text-indigo-600 transition p-2 bg-gray-50 rounded-full hover:bg-indigo-50"><ArrowLeft size={20}/></button>
                        <h3 className="font-bold text-xl text-gray-800">Submit a Request</h3>
                    </div>
                    
                    <div className="space-y-5">
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-1.5 block">Subject</label>
                            <input className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" placeholder="Brief summary of your issue..." value={subject} onChange={e => setSubject(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-1.5 block">Detailed Message</label>
                            <textarea className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" rows={6} placeholder="Please provide as much detail as possible..." value={message} onChange={e => setMessage(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-1.5 block">Attachment (Optional Image)</label>
                            <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-4 hover:bg-gray-50 transition text-center cursor-pointer overflow-hidden">
                                <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={e => handleFile(e, setAttachment)}/>
                                <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
                                    {attachment ? <><CheckCircle className="text-green-500" size={24}/> <span className="text-sm font-bold text-green-600">Image Attached</span></> : <><Paperclip className="text-gray-400" size={24}/> <span className="text-sm text-gray-500 font-medium">Click or drag image to attach</span></>}
                                </div>
                            </div>
                        </div>
                        <div className="pt-4 flex gap-3">
                            <button onClick={() => setView('LIST')} className="flex-1 bg-white border border-gray-300 text-gray-700 py-3.5 rounded-xl font-bold hover:bg-gray-50 transition">Cancel</button>
                            <button onClick={() => { if(subject && message) { createTicket(subject, message, attachment); setSubject(''); setMessage(''); setAttachment(''); setView('LIST'); } else { alert("Please provide both a subject and message."); } }} className="flex-[2] bg-indigo-600 text-white py-3.5 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg flex items-center justify-center gap-2"><Send size={18}/> Submit Ticket</button>
                        </div>
                    </div>
                </div>
            )}

            {view === 'DETAIL' && activeTicket && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 h-[700px] max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in">
                    {/* Header */}
                    <div className="flex justify-between items-center bg-gray-50 border-b p-4 md:p-6 shrink-0 z-10">
                        <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                            <button onClick={() => setView('LIST')} className="text-gray-500 hover:text-indigo-600 transition p-2 bg-white shadow-sm border rounded-full hover:bg-indigo-50 shrink-0"><ArrowLeft size={18}/></button>
                            <div className="min-w-0">
                                <h3 className="font-bold text-lg md:text-xl text-gray-900 truncate pr-2">{activeTicket.subject}</h3>
                                <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                                    <span className="font-mono tracking-wider opacity-70 hidden sm:inline">#{activeTicket.id.split('_').pop()?.toUpperCase()}</span>
                                    <span className="hidden sm:inline">•</span>
                                    <span className={`font-bold flex items-center gap-1 ${activeTicket.status === 'OPEN' ? 'text-green-600' : 'text-gray-500'}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${activeTicket.status === 'OPEN' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                                        {activeTicket.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50 custom-scrollbar" style={{ backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                        {activeTicket.messages.map((m, i) => {
                            const isMe = m.senderRole === 'USER';
                            return (
                            <div key={i} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                                <div className={`max-w-[85%] md:max-w-[70%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                    <div className="flex items-center gap-2 mb-1 px-1">
                                        <span className="text-xs font-bold text-gray-700">{m.senderName || m.senderRole}</span>
                                        <span className="text-[10px] text-gray-400 font-medium">{new Date(m.timestamp).toLocaleString([], {month:'short', day:'numeric', hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                    <div className={`p-3.5 md:p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}`}>
                                        <p className="whitespace-pre-wrap">{m.content}</p>
                                        {m.imageUrl && (
                                            <div className="mt-3">
                                                <img 
                                                    src={m.imageUrl} 
                                                    className={`max-w-full rounded-xl cursor-pointer hover:opacity-90 transition object-cover border-2 max-h-60 ${isMe ? 'border-white/20' : 'border-gray-100'}`} 
                                                    alt="attachment" 
                                                    onClick={() => setZoomedImage(m.imageUrl!)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )})}
                    </div>

                    {/* Reply Box */}
                    {activeTicket.status === 'OPEN' ? (
                        <div className="p-4 bg-white border-t border-gray-200 shrink-0 z-10 shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
                            {replyAttachment && (
                                <div className="mb-3 flex items-center justify-between bg-indigo-50 border border-indigo-100 p-2 rounded-lg text-sm text-indigo-700">
                                    <span className="flex items-center gap-2 font-medium"><CheckCircle size={16} className="text-green-500"/> Image Attached</span>
                                    <button onClick={() => setReplyAttachment('')} className="text-red-500 hover:bg-red-50 p-1 rounded-md"><X size={16}/></button>
                                </div>
                            )}
                            <div className="flex gap-2 items-end">
                                <div className="relative">
                                    <button className="text-gray-400 hover:text-indigo-600 transition p-3 bg-gray-50 rounded-xl hover:bg-indigo-50 flex-shrink-0 relative overflow-hidden h-full aspect-square flex items-center justify-center">
                                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={e => handleFile(e, setReplyAttachment)}/>
                                        <Paperclip size={20}/>
                                    </button>
                                </div>
                                <textarea 
                                    className="flex-1 bg-gray-50 border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none custom-scrollbar transition" 
                                    rows={2} 
                                    placeholder="Type your reply here..." 
                                    value={reply} 
                                    onChange={e => setReply(e.target.value)}
                                />
                                <button 
                                    onClick={() => { if(reply.trim()) { replyTicket(activeTicket.id, reply, false, replyAttachment); setReply(''); setReplyAttachment(''); } }} 
                                    className={`p-3 rounded-xl flex items-center justify-center transition shadow-md ${reply.trim() ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                >
                                    <Send size={20}/>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="p-5 bg-gray-100 text-center text-gray-500 text-sm font-bold uppercase tracking-widest shrink-0 border-t">This ticket is closed.</div>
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
        </div>
    );
};