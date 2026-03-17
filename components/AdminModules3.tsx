import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { MarketingTool, NewsItem } from '../types';
import { Badge, CountdownDisplay } from './SharedUI';
import { 
    Star, Trash2, Image as ImageIcon, PlayCircle, FileText, Award, 
    Plus, Clock, CheckCircle, Users, ShoppingBag, Network, Maximize, X,
    MessageSquare, Paperclip, Send, ArrowLeft, Bell
} from 'lucide-react';

export const AdminTestimoniesModule: React.FC = () => {
    const { testimonies, processTestimony } = useApp();
    return (
        <div className="space-y-4">
            {testimonies.sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(t => (
                <div key={t.id} className="bg-white p-4 rounded-xl shadow-sm border flex justify-between items-start">
                    <div className="flex-1">
                        <div className="font-bold">{t.username}</div>
                        <p className="text-gray-600 text-sm my-1">"{t.content}"</p>
                        {t.videoUrl && <a href={t.videoUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-500 underline">Watch Video</a>}
                        <div className="text-xs text-gray-400 mt-1">{new Date(t.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <Badge color={t.status==='APPROVED'?'green':t.status==='REJECTED'?'red':'yellow'}>{t.status}</Badge>
                        {t.status === 'PENDING' && (
                            <div className="flex gap-2">
                                <button onClick={() => processTestimony(t.id, true)} className="bg-green-600 text-white px-2 py-1 rounded text-xs">Approve</button>
                                <button onClick={() => processTestimony(t.id, false, "Inappropriate")} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Reject</button>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export const AdminReviewsModule: React.FC = () => {
    const { reviews, processReview, deleteReview, products, confirmAction } = useApp();
    const [view, setView] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'>('PENDING');

    const filteredReviews = reviews.filter(r => view === 'ALL' ? true : r.status === view);

    return (
        <div className="space-y-6">
            <div className="flex gap-2 border-b">
                {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map(v => (
                    <button 
                        key={v} 
                        onClick={() => setView(v as any)}
                        className={`px-4 py-2 font-bold text-sm border-b-2 transition ${view === v ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        {v}
                    </button>
                ))}
            </div>

            <div className="space-y-4">
                {filteredReviews.sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(r => (
                    <div key={r.id} className="bg-white p-4 rounded-xl shadow-sm border flex justify-between items-start">
                        <div>
                            <div className="font-bold flex items-center gap-2">
                                {products.find(p=>p.id===r.productId)?.name || 'Unknown Product'} 
                                <span className="text-gray-400 font-normal">by {r.username}</span>
                            </div>
                            <div className="flex my-1">{[1,2,3,4,5].map(s=><Star key={s} size={12} className={s<=r.rating?"text-yellow-400 fill-yellow-400":"text-gray-300"}/>)}</div>
                            <p className="text-sm text-gray-600">{r.comment}</p>
                            <div className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <Badge color={r.status==='APPROVED'?'green':r.status==='REJECTED'?'red':'yellow'}>{r.status}</Badge>
                            <div className="flex gap-2">
                                {r.status === 'PENDING' && (
                                    <>
                                        <button onClick={() => processReview(r.id, true)} className="bg-green-600 text-white px-2 py-1 rounded text-xs">Approve</button>
                                        <button onClick={() => processReview(r.id, false)} className="bg-yellow-600 text-white px-2 py-1 rounded text-xs">Reject</button>
                                    </>
                                )}
                                <button onClick={async () => { if(await confirmAction("Are you sure you want to delete this review?")) deleteReview(r.id); }} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
                {filteredReviews.length === 0 && <p className="text-gray-500 italic text-center py-4">No {view.toLowerCase()} reviews found.</p>}
            </div>
        </div>
    );
};

export const AdminMarketingToolsModule: React.FC = () => {
    const { marketingTools, addMarketingTool, deleteMarketingTool, confirmAction } = useApp();
    const [tool, setTool] = useState<Partial<MarketingTool>>({});
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const getYoutubeEmbed = (url: string) => {
        if (!url) return '';
        try { 
            const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/); 
            return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}?rel=0&modestbranding=1` : ''; 
        } catch (e) { return ''; }
    };

    const getDirectImageUrl = (url: string) => {
        if (!url) return '';
        if (url.includes('drive.google.com')) {
            const match = url.match(/[-\w]{25,}/);
            if (match && match[0]) return `https://drive.google.com/uc?id=${match[0]}`;
        }
        return url; 
    };

    return (
        <div className="space-y-6 relative">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-4">
                <div className="flex gap-4 items-end">
                    <div className="flex-[2]">
                        <label className="text-xs font-bold text-gray-500">Title</label>
                        <input className="w-full border p-2 rounded" placeholder="Material Title" value={tool.title||''} onChange={e=>setTool({...tool, title:e.target.value})}/>
                    </div>
                    <div className="flex-1">
                        <label className="text-xs font-bold text-gray-500">Type</label>
                        <select className="w-full border p-2 rounded" value={tool.type||'IMAGE'} onChange={e=>setTool({...tool, type:e.target.value as any})}>
                            <option value="IMAGE">Image</option>
                            <option value="VIDEO">Video</option>
                            <option value="PDF">PDF / Document</option>
                        </select>
                    </div>
                </div>
                <div className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label className="text-xs font-bold text-gray-500">Preview URL Link (Direct image or YouTube link)</label>
                        <input className="w-full border p-2 rounded" placeholder="https://..." value={tool.url||''} onChange={e=>setTool({...tool, url:e.target.value})}/>
                    </div>
                    {tool.type === 'IMAGE' && (
                        <div className="flex-1">
                            <label className="text-xs font-bold text-gray-500">Image Download Link (Optional)</label>
                            <input className="w-full border p-2 rounded" placeholder="Custom URL for download button" value={(tool as any).downloadUrl||''} onChange={e=>setTool({...tool, downloadUrl:e.target.value})}/>
                        </div>
                    )}
                    <button onClick={()=>{ if(tool.title && tool.url) { addMarketingTool(tool as any); setTool({type: tool.type}); } }} className="bg-indigo-600 text-white px-8 py-2 rounded font-bold h-10 shadow-md hover:bg-indigo-700 transition">Add Tool</button>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {marketingTools.map(t => {
                    const ytEmbed = t.type === 'VIDEO' ? getYoutubeEmbed(t.url) : '';
                    const imageUrl = t.type === 'IMAGE' ? getDirectImageUrl(t.url) : '';

                    return (
                    <div key={t.id} className="bg-white rounded-xl border shadow-sm relative group hover:border-indigo-300 transition overflow-hidden flex flex-col">
                        <button 
                            onClick={async () => { if(await confirmAction("Are you sure you want to delete this marketing tool?")) deleteMarketingTool(t.id); }} 
                            className="absolute top-2 right-2 text-white bg-red-500 hover:bg-red-600 transition rounded-full p-2 z-20 shadow-md opacity-0 group-hover:opacity-100"
                            title="Delete"
                        >
                            <Trash2 size={14}/>
                        </button>
                        
                        <div 
                            className={`h-40 bg-gray-100 flex items-center justify-center text-gray-400 relative overflow-hidden ${t.type === 'IMAGE' ? 'cursor-pointer' : ''}`}
                            onClick={() => t.type === 'IMAGE' && setZoomedImage(imageUrl)}
                        >
                            {t.type === 'IMAGE' ? (
                                <>
                                    <ImageIcon size={32} className="absolute z-0 opacity-20"/>
                                    <img 
                                        src={imageUrl} 
                                        alt={t.title} 
                                        className="absolute inset-0 w-full h-full object-cover z-10 transition duration-300 group-hover:scale-105" 
                                        onError={(e) => { 
                                            const target = e.currentTarget as HTMLImageElement;
                                            if (!target.src.includes('via.placeholder.com')) {
                                                target.src = 'https://via.placeholder.com/600x400?text=Preview+Not+Available'; 
                                                target.className = "absolute inset-0 w-full h-full object-contain bg-gray-100 z-10";
                                            }
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                                        <Maximize className="text-white drop-shadow-md" size={24}/>
                                    </div>
                                </>
                            ) : t.type === 'VIDEO' ? (
                                ytEmbed ? (
                                    <iframe src={ytEmbed} className="w-full h-full absolute inset-0" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                                ) : (
                                    <video src={t.url} controls className="w-full h-full absolute inset-0 object-cover bg-black" />
                                )
                            ) : (
                                <FileText size={48} className="text-indigo-300"/>
                            )}
                        </div>

                        <div className="p-4 flex flex-col flex-1 z-20 bg-white">
                            <div className="font-bold text-gray-800 line-clamp-1" title={t.title}>{t.title}</div>
                            <div className="flex flex-col mt-2 gap-2">
                                <div className="flex items-center justify-between">
                                    <Badge color={t.type === 'VIDEO' ? 'red' : t.type === 'IMAGE' ? 'blue' : 'gray'}>{t.type}</Badge>
                                    <a href={t.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-500 hover:underline max-w-[150px] truncate">Test Link</a>
                                </div>
                                {(t as any).downloadUrl && (
                                    <div className="text-[10px] text-green-600 bg-green-50 p-1 rounded border border-green-100 truncate mt-1">
                                        DL Link: {(t as any).downloadUrl}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )})}
                {marketingTools.length === 0 && <p className="col-span-full text-center text-gray-500 italic py-10">No marketing tools uploaded yet.</p>}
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
                        alt="Zoomed Preview"
                    />
                </div>
            )}
        </div>
    );
};

export const AdminProductComPlanModule: React.FC = () => {
    const { settings, updateSettings, confirmAction } = useApp();
    const [activeTab, setActiveTab] = useState<'PRODUCT' | 'MANAGER'>('PRODUCT');

    const [plan, setPlan] = useState(settings.productComPlan || { selfBonusPercent: 0, directReferralBonusPercent: 0, indirectBonusPercent: [] });
    const [managerBonuses, setManagerBonuses] = useState(settings.managerBonuses || []);
    
    const [newBonus, setNewBonus] = useState<Partial<any>>({
        name: '', title: '', rewardAmount: 0, requiredDirectsActive: 0, requiredIndirectsActive: 0, 
        requiredPersonalSales: 0, requiredGroupSales: 0, enableLockIn: true,
        lockDurationType: 'DAYS', lockDurationDays: 30, lockEndDate: ''
    });

    const handleSaveProductPlan = () => {
        updateSettings({ productComPlan: plan });
        alert("Product Compensation Plan Updated!");
    };

    const updateIndirect = (idx: number, val: number) => {
        const newIndirect = [...plan.indirectBonusPercent];
        newIndirect[idx] = val;
        setPlan({...plan, indirectBonusPercent: newIndirect});
    };

    const handleAddManagerBonus = () => {
        if (!newBonus.name || newBonus.rewardAmount === undefined) {
            alert("Please provide a Name and Reward Amount.");
            return;
        }

        const reqList: string[] = [];
        if (Number(newBonus.requiredDirectsActive) > 0) reqList.push(`Directs Active: ${newBonus.requiredDirectsActive}`);
        if (Number(newBonus.requiredIndirectsActive) > 0) reqList.push(`Indirects Active: ${newBonus.requiredIndirectsActive}`);
        if (Number(newBonus.requiredPersonalSales) > 0) reqList.push(`Personal Sales: ₱${(Number(newBonus.requiredPersonalSales) || 0).toLocaleString()}`);
        if (Number(newBonus.requiredGroupSales) > 0) reqList.push(`Group Sales: ₱${(Number(newBonus.requiredGroupSales) || 0).toLocaleString()}`);

        const bonus = {
            id: `mb_${Date.now()}`,
            name: newBonus.name!,
            title: newBonus.name!, 
            rewardAmount: Number(newBonus.rewardAmount),
            requiredDirectsActive: Number(newBonus.requiredDirectsActive || 0),
            requiredIndirectsActive: Number(newBonus.requiredIndirectsActive || 0),
            requiredPersonalSales: Number(newBonus.requiredPersonalSales || 0),
            requiredGroupSales: Number(newBonus.requiredGroupSales || 0),
            enableLockIn: newBonus.enableLockIn || false,
            lockDurationType: newBonus.lockDurationType || 'DAYS',
            lockDurationDays: Number(newBonus.lockDurationDays || 30),
            lockEndDate: newBonus.lockEndDate,
            requirements: reqList 
        };

        const updatedBonuses = [...managerBonuses, bonus];
        setManagerBonuses(updatedBonuses);
        updateSettings({ managerBonuses: updatedBonuses });
        
        setNewBonus({
            name: '', title: '', rewardAmount: 0, requiredDirectsActive: 0, requiredIndirectsActive: 0, 
            requiredPersonalSales: 0, requiredGroupSales: 0, enableLockIn: true,
            lockDurationType: 'DAYS', lockDurationDays: 30, lockEndDate: ''
        });
        alert("New Manager Bonus Added!");
    };

    const handleDeleteManagerBonus = async (id: string) => {
        if(await confirmAction("Are you sure you want to remove this bonus setting?")) {
            const updatedBonuses = managerBonuses.filter(b => b.id !== id);
            setManagerBonuses(updatedBonuses);
            updateSettings({ managerBonuses: updatedBonuses });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4 border-b">
                <button 
                    onClick={() => setActiveTab('PRODUCT')} 
                    className={`pb-2 font-bold px-2 ${activeTab === 'PRODUCT' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Compensation Plan Settings
                </button>
                <button 
                    onClick={() => setActiveTab('MANAGER')} 
                    className={`pb-2 font-bold px-2 ${activeTab === 'MANAGER' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    Manager Complan Settings
                </button>
            </div>

            {activeTab === 'PRODUCT' && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-in fade-in">
                    <h3 className="font-bold mb-4">General Product Compensation</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="text-xs font-bold text-gray-500">Self Bonus % (Rebate)</label>
                            <input type="number" className="w-full border p-2 rounded" value={plan.selfBonusPercent} onChange={e => setPlan({...plan, selfBonusPercent: Number(e.target.value)})}/>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500">Direct Referral Bonus %</label>
                            <input type="number" className="w-full border p-2 rounded" value={plan.directReferralBonusPercent} onChange={e => setPlan({...plan, directReferralBonusPercent: Number(e.target.value)})}/>
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-xs font-bold text-gray-500 block mb-2">Indirect Level Bonuses %</label>
                            <div className="flex flex-wrap gap-2">
                                {plan.indirectBonusPercent.map((val, i) => (
                                    <div key={i} className="flex flex-col w-20">
                                        <span className="text-[10px] text-gray-400 text-center">L{i+2}</span>
                                        <input type="number" className="border p-1 rounded text-center" value={val} onChange={e => updateIndirect(i, Number(e.target.value))}/>
                                    </div>
                                ))}
                                <button onClick={() => setPlan({...plan, indirectBonusPercent: [...plan.indirectBonusPercent, 1]})} className="bg-gray-100 px-2 rounded text-xl font-bold hover:bg-gray-200">+</button>
                                <button onClick={() => setPlan({...plan, indirectBonusPercent: plan.indirectBonusPercent.slice(0, -1)})} className="bg-gray-100 px-2 rounded text-xl font-bold hover:bg-gray-200">-</button>
                            </div>
                        </div>
                    </div>
                    <button onClick={handleSaveProductPlan} className="bg-indigo-600 text-white px-6 py-2 rounded font-bold mt-6">Save Product ComPlan</button>
                </div>
            )}

            {activeTab === 'MANAGER' && (
                <div className="space-y-8 animate-in fade-in">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold mb-4 text-indigo-900 flex items-center gap-2"><Award size={20}/> Add New Manager Bonus</h3>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            <div className="lg:col-span-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Bonus Name</label>
                                <input className="w-full border p-2 rounded" placeholder="e.g. Senior Manager Incentive" value={newBonus.name} onChange={e => setNewBonus({...newBonus, name: e.target.value})}/>
                            </div>
                            <div className="lg:col-span-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Cash Reward Amount (₱)</label>
                                <input type="number" className="w-full border p-2 rounded font-bold text-indigo-600" placeholder="0" value={newBonus.rewardAmount} onChange={e => setNewBonus({...newBonus, rewardAmount: Number(e.target.value)})}/>
                            </div>
                            
                            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 lg:col-span-4">
                                <div className="text-xs font-bold text-gray-500 uppercase mb-3 border-b pb-1">Requirements (Enter 0 if not required)</div>
                                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-400">Directs Activated</label>
                                        <input type="number" className="w-full border p-2 rounded" placeholder="0" value={newBonus.requiredDirectsActive} onChange={e => setNewBonus({...newBonus, requiredDirectsActive: Number(e.target.value)})}/>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-400">Indirects Activated</label>
                                        <input type="number" className="w-full border p-2 rounded" placeholder="0" value={newBonus.requiredIndirectsActive} onChange={e => setNewBonus({...newBonus, requiredIndirectsActive: Number(e.target.value)})}/>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-400">Total Self Purchase (₱)</label>
                                        <input type="number" className="w-full border p-2 rounded" placeholder="0" value={newBonus.requiredPersonalSales} onChange={e => setNewBonus({...newBonus, requiredPersonalSales: Number(e.target.value)})}/>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-gray-400">Total Group Purchase (₱)</label>
                                        <input type="number" className="w-full border p-2 rounded" placeholder="0" value={newBonus.requiredGroupSales} onChange={e => setNewBonus({...newBonus, requiredGroupSales: Number(e.target.value)})}/>
                                        <div className="text-[9px] text-gray-400 mt-0.5">Includes Self + Directs + Indirects</div>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-4 bg-yellow-50 p-4 rounded border border-yellow-100">
                                <label className="flex items-center gap-2 cursor-pointer select-none mb-3">
                                    <input type="checkbox" className="w-5 h-5 accent-orange-600" checked={newBonus.enableLockIn} onChange={e => setNewBonus({...newBonus, enableLockIn: e.target.checked})}/>
                                    <div>
                                        <div className="font-bold text-sm text-gray-800">Enable Release Countdown Lock-in</div>
                                        <div className="text-xs text-gray-500">Bonus will be frozen until countdown finishes.</div>
                                    </div>
                                </label>

                                {newBonus.enableLockIn && (
                                    <div className="pl-7 grid md:grid-cols-2 gap-4 border-t border-yellow-200 pt-3">
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase">Lock Mode</label>
                                            <select className="w-full border p-2 rounded" value={newBonus.lockDurationType || 'DAYS'} onChange={e => setNewBonus({...newBonus, lockDurationType: e.target.value as any})}>
                                                <option value="DAYS">By Number of Days</option>
                                                <option value="DATE">By Specific Date/Time</option>
                                            </select>
                                        </div>
                                        {newBonus.lockDurationType === 'DATE' ? (
                                            <div>
                                                <label className="text-[10px] font-bold text-gray-500 uppercase">Target Unlock Date</label>
                                                <input type="datetime-local" className="w-full border p-2 rounded" value={newBonus.lockEndDate || ''} onChange={e => setNewBonus({...newBonus, lockEndDate: e.target.value})}/>
                                            </div>
                                        ) : (
                                            <div>
                                                <label className="text-[10px] font-bold text-gray-500 uppercase">Days to Lock</label>
                                                <input type="number" className="w-full border p-2 rounded" placeholder="30" value={newBonus.lockDurationDays || ''} onChange={e => setNewBonus({...newBonus, lockDurationDays: Number(e.target.value)})}/>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                        <button onClick={handleAddManagerBonus} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 shadow-md transition w-full md:w-auto flex items-center justify-center gap-2">
                            <Plus size={18}/> Save Manager Bonus Setting
                        </button>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-600 uppercase text-xs">Active Manager Bonus Configurations</h3>
                        {managerBonuses.length === 0 && <p className="text-gray-400 italic">No manager bonuses configured. Add one above.</p>}
                        
                        {managerBonuses.map(bonus => (
                            <div key={bonus.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm relative group hover:border-indigo-300 transition">
                                <button 
                                    onClick={() => handleDeleteManagerBonus(bonus.id)} 
                                    className="absolute top-4 right-4 bg-gray-100 text-gray-400 hover:text-white hover:bg-red-500 p-2 rounded-full transition shadow-sm z-10"
                                    title="Delete Bonus"
                                >
                                    <Trash2 size={16}/>
                                </button>
                                
                                <div className="flex flex-col md:flex-row gap-6 pr-10">
                                    <div className="min-w-[200px]">
                                        <div className="text-xs text-indigo-500 font-bold uppercase mb-1">Bonus Name</div>
                                        <div className="text-xl font-bold text-gray-900">{bonus.name}</div>
                                        <div className="text-2xl font-bold text-green-600 mt-2">₱{(bonus.rewardAmount || 0).toLocaleString()}</div>
                                        {bonus.enableLockIn ? (
                                            <div className="inline-flex flex-col items-start gap-1 bg-orange-100 text-orange-700 px-2 py-1 rounded text-[10px] mt-2 border border-orange-200">
                                                <div className="font-bold uppercase flex items-center gap-1"><Clock size={10}/> Lock-in Enabled</div>
                                                <div className="opacity-80 font-mono">
                                                    {bonus.lockDurationType === 'DATE' ? `Unlocks on: ${new Date(bonus.lockEndDate).toLocaleString()}` : `Unlocks after: ${bonus.lockDurationDays} days`}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold mt-2 uppercase border border-green-200">
                                                <CheckCircle size={10}/> No Lock-in (Instant)
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                        <div className="text-xs font-bold text-gray-500 uppercase mb-2">Requirements</div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <div className="text-gray-400 text-xs">Directs Active</div>
                                                <div className="font-bold">{bonus.requiredDirectsActive}</div>
                                            </div>
                                            <div>
                                                <div className="text-gray-400 text-xs">Indirects Active</div>
                                                <div className="font-bold">{bonus.requiredIndirectsActive}</div>
                                            </div>
                                            <div>
                                                <div className="text-gray-400 text-xs">Self Purchase</div>
                                                <div className="font-bold">₱{(bonus.requiredPersonalSales || 0).toLocaleString()}</div>
                                            </div>
                                            <div>
                                                <div className="text-gray-400 text-xs">Group Purchase</div>
                                                <div className="font-bold">₱{(bonus.requiredGroupSales || 0).toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export const AdminTicketSystem: React.FC = () => {
    const { tickets, replyTicket, closeTicket, confirmAction } = useApp();
    const [reply, setReply] = useState('');
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
    const [replyAttachment, setReplyAttachment] = useState('');
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const activeTicket = tickets.find(t => t.id === selectedTicketId);
    // FIX: Using updatedAt to correctly sort without returning Invalid Date
    const sortedTickets = [...tickets].sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>, setter: (s: string) => void) => {
        if(e.target.files?.[0]) {
            const reader = new FileReader();
            reader.onloadend = () => setter(reader.result as string);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-auto md:h-[calc(100vh-120px)] relative">
            
            {/* TICKET LIST PANE */}
            <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 flex-col overflow-hidden ${activeTicket ? 'hidden md:flex' : 'flex'} md:col-span-1`}>
                 <div className="p-4 border-b bg-gray-50 flex justify-between items-center shrink-0">
                     <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">Support Tickets <Bell size={16} className="text-gray-400"/></h3>
                     <Badge color="indigo">{tickets.length}</Badge>
                 </div>
                 <div className="overflow-y-auto flex-1 p-3 space-y-2 custom-scrollbar">
                     {sortedTickets.map(t => (
                         <div 
                            key={t.id} 
                            onClick={() => setSelectedTicketId(t.id)} 
                            className={`p-4 rounded-xl cursor-pointer border transition flex flex-col gap-1 ${selectedTicketId === t.id ? 'bg-indigo-50 border-indigo-300 shadow-sm' : 'bg-white border-gray-200 hover:border-indigo-200 hover:shadow-sm'}`}
                         >
                             <div className="flex justify-between items-center mb-1">
                                 <Badge color={t.status === 'OPEN' ? 'green' : 'gray'}>{t.status}</Badge>
                                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{new Date(t.updatedAt).toLocaleDateString()}</span>
                             </div>
                             <div className="font-bold text-gray-800 text-sm line-clamp-1">{t.subject}</div>
                             <div className="text-xs text-gray-500 truncate flex items-center gap-1"><Users size={12}/> {t.username}</div>
                         </div>
                     ))}
                     {tickets.length === 0 && (
                         <div className="text-center py-10 text-gray-400 italic">No tickets found.</div>
                     )}
                 </div>
            </div>
            
            {/* TICKET DETAIL / CHAT PANE */}
            <div className={`md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 flex-col overflow-hidden h-[600px] md:h-auto ${activeTicket ? 'flex' : 'hidden md:flex'}`}>
                {activeTicket ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b flex justify-between items-center bg-white shadow-sm z-10 shrink-0">
                            <div className="flex items-center gap-3 overflow-hidden">
                                <button onClick={() => setSelectedTicketId(null)} className="md:hidden text-gray-500 hover:text-indigo-600 p-2 bg-gray-50 rounded-full"><ArrowLeft size={18}/></button>
                                <div className="min-w-0">
                                    <h3 className="font-bold text-lg text-gray-900 truncate pr-4">{activeTicket.subject}</h3>
                                    <div className="text-xs text-gray-500 flex items-center gap-2">
                                        <span className="font-mono bg-gray-100 px-1.5 rounded">ID: {activeTicket.id.split('_').pop()?.toUpperCase()}</span>
                                        <span>•</span>
                                        <span className="font-medium text-indigo-600">@{activeTicket.username}</span>
                                    </div>
                                </div>
                            </div>
                            {activeTicket.status === 'OPEN' && (
                                <button 
                                    onClick={async () => { if(await confirmAction("Are you sure you want to close this ticket?")) closeTicket(activeTicket.id); }} 
                                    className="text-red-600 text-xs font-bold border-2 border-red-100 px-3 py-1.5 rounded-lg hover:bg-red-50 hover:border-red-200 transition whitespace-nowrap shrink-0"
                                >
                                    Close Ticket
                                </button>
                            )}
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50 custom-scrollbar" style={{ backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                            {activeTicket.messages.map((m, i) => {
                                const isAdmin = m.senderRole === 'ADMIN';
                                return (
                                <div key={i} className={`flex w-full ${isAdmin ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                                    <div className={`max-w-[85%] md:max-w-[70%] flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                                        <div className="flex items-center gap-2 mb-1 px-1">
                                            <span className={`text-xs font-bold ${isAdmin ? 'text-indigo-600' : 'text-gray-700'}`}>{m.senderName || m.senderRole}</span>
                                            <span className="text-[10px] text-gray-400 font-medium">{new Date(m.timestamp).toLocaleString([], {month:'short', day:'numeric', hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                        <div className={`p-3.5 md:p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative ${isAdmin ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'}`}>
                                            <p className="whitespace-pre-wrap">{m.content}</p>
                                            {m.imageUrl && (
                                                <div className="mt-3">
                                                    <img 
                                                        src={m.imageUrl} 
                                                        alt="attachment" 
                                                        className={`max-w-full rounded-xl cursor-pointer hover:opacity-90 transition object-cover border-2 max-h-60 ${isAdmin ? 'border-white/20' : 'border-gray-100'}`}
                                                        onClick={() => setZoomedImage(m.imageUrl!)}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )})}
                        </div>

                        {/* Reply Input Box */}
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
                                        placeholder="Type your response to the user..." 
                                        value={reply} 
                                        onChange={e => setReply(e.target.value)}
                                    />
                                    <button 
                                        onClick={() => { if(reply.trim()) { replyTicket(activeTicket.id, reply, true, replyAttachment); setReply(''); setReplyAttachment(''); } }} 
                                        className={`p-3 rounded-xl flex items-center justify-center transition shadow-md ${reply.trim() ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                    >
                                        <Send size={20}/>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="p-5 bg-gray-50 text-center text-gray-500 text-sm font-bold uppercase tracking-widest shrink-0 border-t">This ticket is closed.</div>
                        )}
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50/50">
                        <MessageSquare size={64} className="opacity-20 mb-4"/>
                        <p className="font-medium text-lg">Select a ticket</p>
                        <p className="text-sm opacity-70">Choose a ticket from the list to view details.</p>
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
        </div>
    );
};

export const AdminNewsModule: React.FC = () => {
    const { news, addNews, deleteNews, confirmAction } = useApp();
    const [item, setItem] = useState<Partial<NewsItem>>({});

    return (
        <div className="space-y-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold mb-4">Post News / Announcement</h3>
                <div className="space-y-3">
                    <input className="w-full border p-2 rounded" placeholder="Title" value={item.title||''} onChange={e=>setItem({...item, title:e.target.value})}/>
                    <input className="w-full border p-2 rounded" placeholder="Image URL (Optional)" value={item.imageUrl||''} onChange={e=>setItem({...item, imageUrl:e.target.value})}/>
                    <textarea className="w-full border p-2 rounded" rows={4} placeholder="Content..." value={item.content||''} onChange={e=>setItem({...item, content:e.target.value})}/>
                    <button onClick={()=>{ if(item.title && item.content) { addNews(item as any); setItem({}); } }} className="bg-indigo-600 text-white px-6 py-2 rounded font-bold">Post News</button>
                </div>
            </div>
            <div className="space-y-4">
                {news.map(n => (
                    <div key={n.id} className="bg-white p-4 rounded-xl border shadow-sm flex gap-4 group">
                        {n.imageUrl && <img src={n.imageUrl} className="w-24 h-24 object-cover rounded"/>}
                        <div className="flex-1 relative">
                            <div className="flex justify-between items-start">
                                <div className="font-bold text-lg pr-8">{n.title}</div>
                                <button 
                                    onClick={async () => { if(await confirmAction("Are you sure you want to delete this news post?")) deleteNews(n.id); }} 
                                    className="absolute top-0 right-0 text-gray-400 hover:text-red-600 transition bg-gray-100 p-1.5 rounded-full"
                                    title="Delete News"
                                >
                                    <Trash2 size={16}/>
                                </button>
                            </div>
                            <div className="text-xs text-gray-400 mb-2">{new Date(n.date).toLocaleDateString()}</div>
                            <p className="text-sm text-gray-600 line-clamp-2">{n.content}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};