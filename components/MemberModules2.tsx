import React, { useState, useEffect } from 'react';
import { useApp, getGtrPayUrl } from '../services/AppContext';
import { User, SocialTask, MarketingTool } from '../types';
import { Badge } from './SharedUI';
import { 
    CheckCircle, X, ShieldCheck, Trash2, Plus, 
    Image as ImageIcon, Copy, CreditCard, RefreshCw, Link as LinkIcon, Eye, EyeOff,
    AlertCircle, PlayCircle, FileText, Download, Maximize, Gift, Settings, 
    User as UserIcon, Phone, MapPin, Lock, Clock, Save
} from 'lucide-react';

export const ActivationCodeView: React.FC = () => {
    const { currentUser, activationCodes, codeRequests, requestActivationCode, redeemActivationCode, settings, users } = useApp();
    const [tab, setTab] = useState<'BUY_CODES' | 'MY_CODES'>('BUY_CODES');
    
    const [qty, setQty] = useState(1);
    const [method, setMethod] = useState<'WALLET'|'GCASH'|'MAYA'>('WALLET');
    const [senderName, setSenderName] = useState(currentUser?.fullName || '');
    const [senderAccount, setSenderAccount] = useState(currentUser?.phoneNumber || '');
    const [refNum, setRefNum] = useState('');
    const [redeemInput, setRedeemInput] = useState('');

    const myCodes = activationCodes.filter(c => c.ownerId === currentUser?.id).sort((a,b)=>new Date(b.generatedAt).getTime()-new Date(a.generatedAt).getTime());
    const myRequests = codeRequests.filter(r => r.userId === currentUser?.id).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());

    // FIX: Strictly ensure codePrice is a valid number greater than 0, fallback to 500
    const codePrice = (settings.activationCodePrice && Number(settings.activationCodePrice) > 0) 
        ? Number(settings.activationCodePrice) 
        : 500;

    const CopyBtn = ({text}: {text:string}) => {
        const [copied, setCopied] = useState(false);
        return (
            <button onClick={() => {navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false), 2000);}} className="text-gray-400 hover:text-indigo-600 transition" title="Copy Code">
                {copied ? <CheckCircle size={16} className="text-green-500"/> : <Copy size={16}/>}
            </button>
        )
    };

    const handleRequest = async () => {
        if(qty <= 0) return alert("Quantity must be at least 1.");
        
        // FIX: Calculate total using the strictly validated codePrice
        const total = qty * codePrice;
        
        if(method !== 'WALLET' && !settings.autoPaymentEnabled && (!senderName || !senderAccount || !refNum)) return alert("Please fill all fields.");

        const sender = (settings.autoPaymentEnabled && method !== 'WALLET') ? currentUser?.fullName || 'Auto' : senderName;
        const account = (settings.autoPaymentEnabled && method !== 'WALLET') ? 'AUTO' : senderAccount;
        const ref = (settings.autoPaymentEnabled && method !== 'WALLET') ? 'AUTO_GTRPAY' : refNum;

        const res = await requestActivationCode(qty, method, sender, ref, account);

        if(res === 'SUCCESS') {
             alert("Activation codes purchased successfully!");
             setQty(1); setRefNum('');
        } else if (res === 'INSUFFICIENT_FUNDS') {
             alert("Insufficient Wallet Funds.");
        } else if (res && res !== 'FAILED' && res !== 'MANUAL_SUBMITTED') {
             if (settings.autoPaymentEnabled && method !== 'WALLET') {
                 window.open(getGtrPayUrl(res as string, total, method), '_blank');
                 alert("Redirecting to secure auto payment... Request saved as pending. It will be approved automatically once payment succeeds.");
             } else {
                 alert("Request submitted for manual verification.");
             }
             setQty(1); setRefNum('');
        }
    };

    const handleRedeem = () => {
        if(!redeemInput) return alert("Enter a code");
        const res = redeemActivationCode(redeemInput.trim().toUpperCase());
        if(res === 'SUCCESS') {
            alert("Code Redeemed! Account Activated.");
            setRedeemInput('');
        } else {
            alert("Invalid or already used code.");
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2"><Gift className="text-indigo-600"/> Activation Center</h2>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex border-b overflow-x-auto">
                    <button onClick={()=>setTab('BUY_CODES')} className={`px-6 py-4 font-bold text-sm whitespace-nowrap ${tab==='BUY_CODES'?'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600':'text-gray-500 hover:bg-gray-50'}`}>Buy Codes & Activate</button>
                    <button onClick={()=>setTab('MY_CODES')} className={`px-6 py-4 font-bold text-sm whitespace-nowrap border-l ${tab==='MY_CODES'?'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600':'text-gray-500 hover:bg-gray-50'}`}>My Codes Inventory</button>
                </div>

                <div className="p-6">
                    {tab === 'BUY_CODES' && (
                        <div className="grid md:grid-cols-2 gap-8">
                            {/* LEFT COLUMN: PURCHASE CODES */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg">Purchase Codes</h3>
                                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 flex justify-between items-center text-indigo-900">
                                    <span className="font-medium">Price Per Code</span>
                                    {/* FIX: Render the verified codePrice */}
                                    <span className="font-bold text-xl">₱{codePrice.toLocaleString()}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div><label className="text-xs font-bold text-gray-500 mb-1 block">Quantity</label><input type="number" min="1" className="w-full border p-3 rounded-lg" value={qty} onChange={e=>setQty(Math.max(1, Number(e.target.value)))}/></div>
                                    <div><label className="text-xs font-bold text-gray-500 mb-1 block">Payment Method</label><select className="w-full border p-3 rounded-lg bg-white" value={method} onChange={e=>setMethod(e.target.value as any)}>
                                        <option value="WALLET">Wallet Balance</option>
                                        <option value="GCASH">GCash</option>
                                        <option value="MAYA">Maya</option>
                                    </select></div>
                                </div>
                                {/* FIX: Render total dynamically with validated codePrice */}
                                <div className="text-right font-bold text-gray-700 mt-2">Total Amount: <span className="text-xl text-indigo-600">₱{(qty * codePrice).toLocaleString()}</span></div>
                                
                                {method !== 'WALLET' && !settings.autoPaymentEnabled && (
                                    <div className="space-y-3 mt-4 animate-in fade-in">
                                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-sm text-blue-800 mb-6 flex flex-col md:flex-row items-center gap-4">
                                            <div className="flex-1">
                                                <div className="font-bold mb-2 flex items-center gap-2"><CreditCard size={16}/> Payment Instructions</div>
                                                <div className="font-mono whitespace-pre-wrap">{settings.depositDetails}</div>
                                            </div>
                                            {method === 'GCASH' && settings.manualPaymentQrCodeGcash && <img src={settings.manualPaymentQrCodeGcash} className="w-24 h-24 object-contain border rounded-lg bg-white shadow-sm" alt="GCash QR Code"/>}
                                            {method === 'MAYA' && settings.manualPaymentQrCodeMaya && <img src={settings.manualPaymentQrCodeMaya} className="w-24 h-24 object-contain border rounded-lg bg-white shadow-sm" alt="Maya QR Code"/>}
                                        </div>
                                        <input className="w-full border p-3 rounded-lg" placeholder="Sender Full Name" value={senderName} onChange={e=>setSenderName(e.target.value)}/>
                                        <input className="w-full border p-3 rounded-lg" placeholder={`Sender ${method} Number`} value={senderAccount} onChange={e=>setSenderAccount(e.target.value)}/>
                                        <input className="w-full border p-3 rounded-lg" placeholder="Reference Number" value={refNum} onChange={e=>setRefNum(e.target.value)}/>
                                    </div>
                                )}

                                {method !== 'WALLET' && settings.autoPaymentEnabled && (
                                    <div className="bg-green-50 border border-green-100 p-4 rounded-xl text-sm text-green-800 mb-6">
                                        <div className="font-bold mb-1 flex items-center gap-2"><ShieldCheck size={16}/> Auto Payment Enabled</div>
                                        <p>You will be securely redirected to GTRPay to complete your payment of ₱{(qty * codePrice).toLocaleString()}.</p>
                                    </div>
                                )}

                                <button onClick={handleRequest} className="bg-indigo-600 text-white w-full py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-md mt-4">
                                    {method === 'WALLET' ? 'Buy Using Wallet Balance' : settings.autoPaymentEnabled ? `Pay via GTRPay (${method})` : 'Submit Manual Payment Proof'}
                                </button>
                            </div>
                            
                            {/* RIGHT COLUMN: ACTIVATION & PENDING REQUESTS */}
                            <div className="space-y-6">
                                {/* Only show activation if the user is NOT active */}
                                {currentUser?.status !== 'ACTIVE' && (
                                    <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-xl text-center space-y-4 shadow-sm animate-in zoom-in-95">
                                        <div className="w-16 h-16 bg-white text-indigo-600 rounded-full flex items-center justify-center mx-auto shadow-inner border border-indigo-100">
                                            <ShieldCheck size={28}/>
                                        </div>
                                        <h3 className="text-xl font-bold text-indigo-900">Activate Account</h3>
                                        <p className="text-indigo-700/80 text-xs">Enter an unused activation code below to fully activate your membership.</p>
                                        <input 
                                            className="w-full border-2 border-indigo-200 p-3 rounded-xl text-center font-mono uppercase tracking-widest text-lg focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200 outline-none transition bg-white" 
                                            placeholder="GMN-XXXXXXXX" 
                                            value={redeemInput} 
                                            onChange={e=>setRedeemInput(e.target.value)}
                                        />
                                        <button onClick={handleRedeem} className="bg-indigo-600 text-white w-full py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-md">
                                            Activate Now
                                        </button>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <h3 className="font-bold text-gray-500 text-sm uppercase">Pending Requests</h3>
                                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-3 pr-2">
                                        {myRequests.map(r => (
                                            <div key={r.id} className="border p-3 rounded-xl hover:bg-gray-50 transition bg-white">
                                                <div className="flex justify-between items-start mb-1">
                                                    <div className="font-bold text-indigo-900">{r.quantity} Codes</div>
                                                    <Badge color={r.status==='APPROVED'?'green':r.status==='REJECTED'?'red':'yellow'}>{r.status}</Badge>
                                                </div>
                                                <div className="text-xs text-gray-500 mb-1">₱{(r.amount || r.totalAmount || 0).toLocaleString()} via {r.method}</div>
                                                <div className="text-[10px] text-gray-400">Ref: {r.referenceNumber === 'AUTO_GTRPAY' ? 'Via GTRPay' : r.referenceNumber} • {new Date(r.createdAt).toLocaleDateString()}</div>
                                            </div>
                                        ))}
                                        {myRequests.length === 0 && <p className="text-center py-6 text-gray-400 italic bg-gray-50 rounded-lg">No previous requests.</p>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {tab === 'MY_CODES' && (
                        <div className="space-y-8 animate-in fade-in">
                            {/* ACTIVE / UNUSED CODES */}
                            <div>
                                <h3 className="font-bold text-lg mb-4 text-green-700 flex items-center gap-2"><CheckCircle size={20}/> Active / Unused Codes</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {myCodes.filter(c => c.status === 'UNUSED').map(c => (
                                        <div key={c.id} className="border p-4 rounded-xl shadow-sm flex flex-col justify-between hover:border-green-300 transition bg-green-50/30">
                                            <div className="flex justify-between items-start mb-4">
                                                <Badge color="green">UNUSED</Badge>
                                                <span className="text-[10px] text-gray-400">{new Date(c.generatedAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className="font-mono font-bold text-lg text-center tracking-widest text-indigo-900 bg-white py-3 rounded-lg border flex justify-center items-center gap-3">
                                                {c.code} <CopyBtn text={c.code}/>
                                            </div>
                                        </div>
                                    ))}
                                    {myCodes.filter(c => c.status === 'UNUSED').length === 0 && (
                                        <p className="text-gray-500 italic col-span-full border border-dashed rounded-lg p-6 text-center">You don't own any active/unused codes.</p>
                                    )}
                                </div>
                            </div>

                            {/* USED CODES HISTORY */}
                            <div>
                                <h3 className="font-bold text-lg mb-4 text-gray-700 flex items-center gap-2"><Clock size={20}/> Used Codes History</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {myCodes.filter(c => c.status === 'USED').map(c => {
                                        const usedUser = users.find((u:any)=>u.id===c.usedBy);
                                        return (
                                        <div key={c.id} className="border p-4 rounded-xl shadow-sm flex flex-col justify-between bg-gray-50 opacity-80">
                                            <div className="flex justify-between items-start mb-4">
                                                <Badge color="gray">USED</Badge>
                                                <span className="text-[10px] text-gray-400">{new Date(c.generatedAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className="font-mono font-bold text-sm text-center tracking-widest text-gray-500 bg-gray-200 py-3 rounded-lg border flex justify-center items-center gap-3 line-through">
                                                {c.code}
                                            </div>
                                            <div className="text-xs text-center mt-3 text-orange-600 font-bold bg-white p-2 border rounded">
                                                Used by: {usedUser ? `${usedUser.fullName} (@${usedUser.username})` : 'Unknown User'}
                                            </div>
                                        </div>
                                    )})}
                                    {myCodes.filter(c => c.status === 'USED').length === 0 && (
                                        <p className="text-gray-500 italic col-span-full border border-dashed rounded-lg p-6 text-center">No codes have been used yet.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// ... Rest of the components (MemberSettingsModule, MemberTasksView, etc.) remain unchanged
export const MemberSettingsModule: React.FC = () => {
    const { currentUser, updateUser, changePassword, updateProfilePhoto } = useApp();
    const [formData, setFormData] = useState<Partial<User>>({});
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [showPass, setShowPass] = useState(false);

    useEffect(() => {
        if (currentUser) {
            setFormData({
                fullName: currentUser.fullName,
                email: currentUser.email,
                phoneNumber: currentUser.phoneNumber || '',
                address: currentUser.address || ''
            });
        }
    }, [currentUser]);

    const handleSaveProfile = () => {
        if (currentUser) {
            updateUser(currentUser.id, formData);
            alert("Profile updated successfully!");
        }
    };

    const handleSavePassword = () => {
        if (passwords.new !== passwords.confirm) return alert("New passwords do not match.");
        if (changePassword(passwords.current, passwords.new)) {
            alert("Password updated successfully!");
            setPasswords({ current: '', new: '', confirm: '' });
        } else {
            alert("Incorrect current password.");
        }
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            updateProfilePhoto(e.target.files[0]);
            alert("Profile photo updated!");
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2"><Settings className="text-indigo-600"/> Account Settings</h2>

            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-lg mb-4 border-b pb-2">Personal Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 flex items-center gap-1"><UserIcon size={12}/> Full Name</label>
                                <input className="w-full border p-2 rounded mt-1" value={formData.fullName || ''} onChange={e => setFormData({...formData, fullName: e.target.value})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 flex items-center gap-1"><UserIcon size={12}/> Email Address</label>
                                <input className="w-full border p-2 rounded mt-1" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 flex items-center gap-1"><Phone size={12}/> Phone Number</label>
                                <input className="w-full border p-2 rounded mt-1" value={formData.phoneNumber || ''} onChange={e => setFormData({...formData, phoneNumber: e.target.value})}/>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="text-xs font-bold text-gray-500 flex items-center gap-1"><MapPin size={12}/> Complete Shipping Address</label>
                                <textarea className="w-full border p-2 rounded mt-1" rows={3} value={formData.address || ''} onChange={e => setFormData({...formData, address: e.target.value})}/>
                            </div>
                        </div>
                        <button onClick={handleSaveProfile} className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded font-bold hover:bg-indigo-700 transition flex items-center gap-2 shadow-sm"><Save size={16}/> Save Changes</button>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-lg mb-4 border-b pb-2 flex items-center gap-2"><Lock size={18}/> Change Security Details</h3>
                        <div className="space-y-4 max-w-sm">
                            <input type="password" placeholder="Current Password" className="w-full border p-2 rounded" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})}/>
                            <div className="relative">
                                <input type={showPass ? "text" : "password"} placeholder="New Password" className="w-full border p-2 rounded" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})}/>
                                <button type="button" className="absolute right-2 top-2 text-gray-400 hover:text-gray-600" onClick={() => setShowPass(!showPass)}>
                                    {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                                </button>
                            </div>
                            <input type="password" placeholder="Confirm New Password" className="w-full border p-2 rounded" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})}/>
                            <button onClick={handleSavePassword} className="bg-gray-800 text-white px-6 py-2 rounded font-bold hover:bg-gray-900 transition shadow-sm w-full">Update Password</button>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                        <h3 className="font-bold text-lg mb-4">Profile Photo</h3>
                        <div className="w-32 h-32 rounded-full border-4 border-gray-100 mx-auto overflow-hidden mb-4 relative group bg-gray-50">
                            <img src={currentUser?.profilePhoto || `https://ui-avatars.com/api/?name=${currentUser?.fullName}`} className="w-full h-full object-cover"/>
                            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition cursor-pointer">
                                <ImageIcon size={24}/>
                                <span className="text-xs font-bold mt-1">Upload</span>
                                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload}/>
                            </label>
                        </div>
                        <div className="text-sm font-bold text-gray-800">@{currentUser?.username}</div>
                        <div className="text-xs text-gray-500 uppercase font-bold text-indigo-600 mt-1">{currentUser?.rank}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const MemberTasksView: React.FC = () => {
    const { socialTasks, taskSubmissions, submitTask, currentUser } = useApp();
    const [proofLinks, setProofLinks] = useState<{[key: string]: string}>({});

    const mySubmissions = taskSubmissions.filter(s => s.userId === currentUser?.id);

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2"><CheckCircle className="text-green-500"/> Social Media Tasks</h2>
            <p className="text-gray-500 text-sm">Earn reward points by completing these social media actions. Points can be converted to cash!</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {socialTasks.map(task => {
                    const submission = mySubmissions.find(s => s.taskId === task.id);
                    const isPending = submission?.status === 'PENDING';
                    const isApproved = submission?.status === 'APPROVED';

                    return (
                        <div key={task.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col h-full hover:shadow-md transition">
                            <div className="flex justify-between items-start mb-3">
                                <Badge color={task.platform === 'FACEBOOK' ? 'blue' : task.platform === 'YOUTUBE' ? 'red' : task.platform === 'TIKTOK' ? 'gray' : 'purple'}>
                                    {task.platform}
                                </Badge>
                                <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded text-xs">+{task.rewardPoints} Pts</span>
                            </div>
                            
                            <p className="font-medium text-gray-800 text-sm mb-4 flex-1">{task.description}</p>
                            
                            <a href={task.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm font-bold mb-4 flex items-center gap-1 hover:underline">
                                <LinkIcon size={14}/> Open Task Link
                            </a>

                            <div className="mt-auto border-t pt-4">
                                {isApproved ? (
                                    <div className="flex items-center gap-2 text-green-600 font-bold text-sm justify-center bg-green-50 py-2 rounded">
                                        <CheckCircle size={16}/> Completed & Rewarded
                                    </div>
                                ) : isPending ? (
                                    <div className="flex items-center gap-2 text-yellow-600 font-bold text-sm justify-center bg-yellow-50 py-2 rounded">
                                        <Clock size={16}/> Verification Pending
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <input 
                                            className="w-full border p-2 rounded text-sm outline-none focus:border-indigo-500" 
                                            placeholder="Paste screenshot link here..." 
                                            value={proofLinks[task.id] || ''}
                                            onChange={e => setProofLinks({...proofLinks, [task.id]: e.target.value})}
                                        />
                                        <button 
                                            onClick={() => {
                                                if(proofLinks[task.id]) {
                                                    submitTask(task.id, proofLinks[task.id]);
                                                    alert("Task submitted for verification!");
                                                } else {
                                                    alert("Please provide a link to your screenshot/proof.");
                                                }
                                            }}
                                            className="w-full bg-indigo-600 text-white py-2 rounded font-bold hover:bg-indigo-700 transition text-sm"
                                        >
                                            Submit Proof
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
                {socialTasks.length === 0 && <div className="col-span-full text-center py-12 text-gray-500 italic bg-white rounded-xl border border-gray-100">No active tasks available right now. Check back later!</div>}
            </div>
        </div>
    );
};

export const MemberTestimoniesView: React.FC = () => {
    const { testimonies, submitTestimony, currentUser } = useApp();
    const [content, setContent] = useState('');
    const [videoUrl, setVideoUrl] = useState('');

    const myTestimonies = testimonies.filter(t => t.userId === currentUser?.id);

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold mb-4">Share Your Story</h3>
                <textarea className="w-full border p-3 rounded-lg mb-3 outline-none focus:ring-2 focus:ring-indigo-500 transition" rows={4} placeholder="How has ASINdero helped you?" value={content} onChange={e => setContent(e.target.value)} />
                <input className="w-full border p-3 rounded-lg mb-3 outline-none focus:ring-2 focus:ring-indigo-500 transition" placeholder="Video URL (YouTube/Facebook - Optional)" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
                <button onClick={() => { if(content){submitTestimony(content, videoUrl); setContent(''); setVideoUrl(''); alert("Submitted!");} }} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm">Submit Testimony</button>
            </div>
            <div className="space-y-4">
                <h3 className="font-bold">My Submissions</h3>
                {myTestimonies.map(t => (
                    <div key={t.id} className="bg-white p-4 rounded-lg border shadow-sm">
                        <div className="flex justify-between mb-2">
                            <span className="text-xs text-gray-500">{new Date(t.createdAt).toLocaleDateString()}</span>
                            <Badge color={t.status==='APPROVED'?'green':t.status==='REJECTED'?'red':'yellow'}>{t.status}</Badge>
                        </div>
                        <p className="text-sm text-gray-700">{t.content}</p>
                    </div>
                ))}
                {myTestimonies.length === 0 && <p className="text-gray-500 text-sm italic text-center py-4 bg-white rounded-lg border">No testimonies submitted yet.</p>}
            </div>
        </div>
    );
};

export const MarketingToolsView: React.FC = () => {
    const { marketingTools } = useApp();
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const getIcon = (type: string) => {
        if(type === 'VIDEO') return <PlayCircle size={20} className="text-blue-500"/>;
        if(type === 'PDF') return <FileText size={20} className="text-red-500"/>;
        return <ImageIcon size={20} className="text-green-500"/>;
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <ImageIcon className="text-indigo-600" size={24}/> Marketing Materials
                </h2>
                <p className="text-sm text-gray-500">Download and share these materials to help grow your network.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {marketingTools.map(tool => (
                    <div key={tool.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col group hover:shadow-lg transition hover:-translate-y-1">
                        <div className="h-40 bg-gray-100 relative flex items-center justify-center overflow-hidden">
                            {tool.type === 'IMAGE' ? (
                                <img src={tool.url} alt={tool.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-500 cursor-pointer" onClick={() => setZoomedImage(tool.url)}/>
                            ) : tool.type === 'VIDEO' ? (
                                <div className="absolute inset-0 bg-black flex items-center justify-center">
                                    <PlayCircle size={48} className="text-white opacity-80 group-hover:scale-110 transition"/>
                                </div>
                            ) : (
                                <div className="absolute inset-0 bg-red-50 flex items-center justify-center">
                                    <FileText size={48} className="text-red-300 group-hover:scale-110 transition"/>
                                </div>
                            )}
                            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-md shadow-sm">
                                {getIcon(tool.type)}
                            </div>
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                            <h3 className="font-bold text-gray-800 mb-4 line-clamp-2" title={tool.title}>{tool.title}</h3>
                            <div className="mt-auto flex gap-2">
                                <button 
                                    onClick={() => { navigator.clipboard.writeText(tool.url); alert("Link Copied!"); }}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-bold text-xs hover:bg-gray-200 transition flex items-center justify-center gap-1"
                                >
                                    <Copy size={14}/> Copy Link
                                </button>
                                <a 
                                    href={tool.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-bold text-xs hover:bg-indigo-700 transition flex items-center justify-center gap-1 shadow-sm"
                                >
                                    <Download size={14}/> {tool.type === 'IMAGE' ? 'View' : 'Open'}
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
                {marketingTools.length === 0 && (
                    <div className="col-span-full bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-500">
                        <ImageIcon size={48} className="mx-auto mb-4 opacity-50"/>
                        <p className="italic">No marketing tools available at the moment.</p>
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
                        alt="Zoomed Preview"
                    />
                </div>
            )}
        </div>
    );
};