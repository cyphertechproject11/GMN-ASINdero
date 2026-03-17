import React, { useState, useEffect } from 'react';
import { useApp } from '../services/AppContext';
import { Badge } from './SharedUI';
import { 
    Save, Plus, Trash2, Edit, CheckCircle, Search, Truck, Settings, Image as ImageIcon, 
    Users, CreditCard, Eye, EyeOff, Printer, MapPin, Phone, ExternalLink, Network, Clock 
} from 'lucide-react';
import { ProductComPlan, SystemSettings, User, Order } from '../types';

export const AdminCustomizePage: React.FC = () => {
    const { settings, updateSettings } = useApp();
    const [content, setContent] = useState(settings.pageContent);
    const [fame, setFame] = useState({ earning: settings.hallOfFameMinEarnings, directs: settings.hallOfFameMinDirects });

    const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if(e.target.files?.[0]) {
            const reader = new FileReader();
            reader.onloadend = () => setContent({...content, heroBanner: reader.result as string} as any);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const save = () => {
        updateSettings({ 
            pageContent: content as any,
            hallOfFameMinEarnings: fame.earning,
            hallOfFameMinDirects: fame.directs
        });
        alert("Settings Saved!");
    };

    return (
        <div className="space-y-6 animate-in fade-in">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold text-lg text-gray-800">Landing Page Content</h3>
                    <button onClick={save} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-indigo-700 transition shadow-sm"><Save size={16}/> Save Content</button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500">Hero Title</label>
                        <input className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" value={content?.heroTitle || ''} onChange={e => setContent({...content as any, heroTitle: e.target.value})}/>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500">Hero Subtitle</label>
                        <textarea className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" rows={2} value={content?.heroSubtitle || ''} onChange={e => setContent({...content as any, heroSubtitle: e.target.value})}/>
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-500">Hero Banner Image</label>
                        <div className="flex items-center gap-4 mt-1 border p-4 rounded-xl bg-gray-50">
                            {content?.heroBanner && <img src={content.heroBanner} className="w-32 h-20 object-cover rounded border shadow-sm" alt="Banner Preview"/>}
                            <input type="file" accept="image/*" onChange={handleBannerUpload} className="text-sm text-gray-500"/>
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-500">About Content (Main Body)</label>
                        <textarea className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" rows={4} value={content?.aboutContent || ''} onChange={e => setContent({...content as any, aboutContent: e.target.value})}/>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500">Footer Short About</label>
                        <textarea className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" rows={2} value={content?.shortAbout || ''} onChange={e => setContent({...content as any, shortAbout: e.target.value})}/>
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-500">HTML Widget (e.g. YouTube iframe)</label>
                        <textarea className="w-full border p-2 rounded font-mono text-xs focus:ring-2 focus:ring-indigo-500 outline-none" rows={4} value={content?.homeHtmlWidget || ''} onChange={e => setContent({...content as any, homeHtmlWidget: e.target.value})}/>
                    </div>
                    
                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t pt-4 mt-2">
                        <div>
                            <label className="text-xs font-bold text-gray-500">Contact Email</label>
                            <input className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" value={content?.contactEmail || ''} onChange={e => setContent({...content as any, contactEmail: e.target.value})}/>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500">Contact Phone</label>
                            <input className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" value={content?.contactPhone || ''} onChange={e => setContent({...content as any, contactPhone: e.target.value})}/>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500">Contact Address</label>
                            <input className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" value={content?.contactAddress || ''} onChange={e => setContent({...content as any, contactAddress: e.target.value})}/>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-bold text-lg text-gray-800">Hall of Fame Settings</h3>
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500">Minimum Earnings to Appear (₱)</label>
                        <input type="number" className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" value={fame.earning || 0} onChange={e => setFame({...fame, earning: Number(e.target.value)})}/>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500">Minimum Direct Referrals to Appear</label>
                        <input type="number" className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" value={fame.directs || 0} onChange={e => setFame({...fame, directs: Number(e.target.value)})}/>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const AdminSystemSettings: React.FC = () => {
    const { settings, updateSettings, resetTransactions, resetSystem, confirmAction } = useApp();
    const [formData, setFormData] = useState<SystemSettings>(settings);

    useEffect(() => {
        setFormData(settings);
    }, [settings]);

    const handleNestedChange = (key: keyof SystemSettings, value: any) => {
        setFormData({ ...formData, [key]: value });
    };

    const handleComPlanChange = (key: keyof ProductComPlan, value: any) => {
        setFormData({
            ...formData,
            productComPlan: {
                ...(formData.productComPlan || { selfBonusPercent: 0, directReferralBonusPercent: 0, indirectBonusPercent: [] }),
                [key]: value
            }
        });
    };

    const handleIndirectPercentChange = (index: number, value: number) => {
        const current = [...(formData.productComPlan?.indirectBonusPercent || [])];
        current[index] = value;
        handleComPlanChange('indirectBonusPercent', current);
    };

    const addIndirectLevel = () => {
        const current = [...(formData.productComPlan?.indirectBonusPercent || [])];
        current.push(0);
        handleComPlanChange('indirectBonusPercent', current);
    };

    const removeIndirectLevel = (index: number) => {
        const current = [...(formData.productComPlan?.indirectBonusPercent || [])];
        current.splice(index, 1);
        handleComPlanChange('indirectBonusPercent', current);
    };

    const save = async () => {
        if(await confirmAction("Are you sure you want to save all system settings?")) {
            updateSettings(formData);
            alert("Settings updated successfully!");
        }
    };

    const handleResetTransactions = async () => {
        if(await confirmAction("Are you sure you want to reset all transaction history? This cannot be undone.")) {
            resetTransactions();
        }
    };

    const handleFullReset = async () => {
        if(await confirmAction("WARNING: Are you sure you want to perform a Full System Reset? This will erase all users, orders, and history. You will be logged out.")) {
            resetSystem();
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-0 z-30">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">Core System Settings</h2>
                    <p className="text-sm text-gray-500">Manage global parameters, payment options, and compensation plans.</p>
                </div>
                <button onClick={save} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-md hover:bg-indigo-700 transition flex items-center gap-2"><Save size={18}/> Save All Changes</button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <h3 className="font-bold text-lg border-b pb-2 mb-4 text-gray-800 flex items-center gap-2"><Settings size={20} className="text-indigo-600"/> General Platform Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">Company Name</label>
                        <input className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.companyName} onChange={e => handleNestedChange('companyName', e.target.value)} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">Platform Logo URL</label>
                        <input className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.companyLogo} onChange={e => handleNestedChange('companyLogo', e.target.value)} />
                    </div>
                    
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">SEO Description</label>
                        <input className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.seoDescription || ''} onChange={e => handleNestedChange('seoDescription', e.target.value)} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">SEO Tags</label>
                        <input className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.seoTags || ''} onChange={e => handleNestedChange('seoTags', e.target.value)} />
                    </div>

                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">Monthly PV Requirement (For Withdrawals)</label>
                        <input type="number" className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.monthlyPvRequirement} onChange={e => handleNestedChange('monthlyPvRequirement', Number(e.target.value))} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">Activation Code Price (₱)</label>
                        <input type="number" className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.activationCodePrice} onChange={e => handleNestedChange('activationCodePrice', Number(e.target.value))} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">Point to Cash Conversion Rate (₱ per Point)</label>
                        <input type="number" step="0.1" className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.pointConversionRate} onChange={e => handleNestedChange('pointConversionRate', Number(e.target.value))} />
                    </div>
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">Testimony Reward Points</label>
                        <input type="number" className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.testimonyRewardPoints || 0} onChange={e => handleNestedChange('testimonyRewardPoints', Number(e.target.value))} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-sm font-bold text-gray-700 block mb-2">Bill Print Message</label>
                        <textarea className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" rows={2} value={formData.billMessage || ''} onChange={e => handleNestedChange('billMessage', e.target.value)} />
                    </div>
                    
                    <div className="md:col-span-2 border-t pt-4 mt-2">
                        <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Network size={18}/> Network & Spillover Settings</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-bold text-gray-700 block mb-2">Max Direct Referrals per Member (Auto-Spillover)</label>
                                <input type="number" className="w-full border border-gray-300 p-3 rounded-xl bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.maxDirectReferrals} onChange={e => handleNestedChange('maxDirectReferrals', Number(e.target.value))} />
                            </div>
                            <div>
                                <label className="text-sm font-bold text-gray-700 block mb-2">Enable Auto-Spillover</label>
                                <label className="flex items-center cursor-pointer bg-gray-50 p-3 rounded-xl border border-gray-300 w-fit">
                                    <div className="relative">
                                        <input type="checkbox" className="sr-only" checked={formData.enableAutoSpillover} onChange={e => handleNestedChange('enableAutoSpillover', e.target.checked)} />
                                        <div className={`block w-14 h-8 rounded-full transition ${formData.enableAutoSpillover ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                        <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform ${formData.enableAutoSpillover ? 'translate-x-6' : ''}`}></div>
                                    </div>
                                    <span className="ml-3 text-sm font-bold text-gray-700">{formData.enableAutoSpillover ? 'Active' : 'Disabled'}</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* PAYMENT & FINANCE SETTINGS */}
                <h3 className="font-bold text-lg border-b pb-2 mb-4 mt-8 text-gray-800 flex items-center gap-2"><CreditCard size={20} className="text-indigo-600"/> Payment & Finance Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-xl border border-gray-100">
                    <div>
                        <label className="text-sm font-bold text-gray-700 block mb-2">Enable Auto Payment (GTRPay)</label>
                        <label className="flex items-center cursor-pointer bg-white p-3 rounded-lg border shadow-sm w-fit">
                            <div className="relative">
                                <input type="checkbox" className="sr-only" checked={formData.autoPaymentEnabled || false} onChange={e => handleNestedChange('autoPaymentEnabled', e.target.checked)} />
                                <div className={`block w-12 h-7 rounded-full transition ${formData.autoPaymentEnabled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                <div className={`dot absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition transform ${formData.autoPaymentEnabled ? 'translate-x-5' : ''}`}></div>
                            </div>
                            <span className="ml-3 text-sm font-bold text-gray-700">{formData.autoPaymentEnabled ? 'Auto Payment Active' : 'Manual Payment Only'}</span>
                        </label>
                        <p className="text-[10px] text-gray-500 mt-2 leading-tight">When active, users paying via GCash/Maya will be redirected to the secure GTRPay portal automatically.</p>
                    </div>
                    
                    <div className="md:col-span-2">
                        <label className="text-sm font-bold text-gray-700 block mb-2">Manual Deposit Details / Bank Info</label>
                        <textarea className="w-full border border-gray-300 p-3 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm" rows={3} value={formData.depositDetails} onChange={e => handleNestedChange('depositDetails', e.target.value)} placeholder="Send payments to GCash / Maya..."/>
                    </div>

                    <div className="bg-white p-4 rounded-xl border">
                        <label className="text-sm font-bold text-gray-700 block mb-2">Manual GCash QR Code</label>
                        <input type="file" accept="image/*" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if(file) {
                                const reader = new FileReader();
                                reader.onloadend = () => handleNestedChange('manualPaymentQrCodeGcash', reader.result as string);
                                reader.readAsDataURL(file);
                            }
                        }} className="w-full text-sm border border-gray-300 p-2 rounded-lg bg-gray-50"/>
                        {formData.manualPaymentQrCodeGcash && <img src={formData.manualPaymentQrCodeGcash} className="mt-3 h-32 rounded-lg border object-contain bg-white p-2 shadow-sm" alt="GCash QR Code"/>}
                    </div>

                    <div className="bg-white p-4 rounded-xl border">
                        <label className="text-sm font-bold text-gray-700 block mb-2">Manual Maya QR Code</label>
                        <input type="file" accept="image/*" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if(file) {
                                const reader = new FileReader();
                                reader.onloadend = () => handleNestedChange('manualPaymentQrCodeMaya', reader.result as string);
                                reader.readAsDataURL(file);
                            }
                        }} className="w-full text-sm border border-gray-300 p-2 rounded-lg bg-gray-50"/>
                        {formData.manualPaymentQrCodeMaya && <img src={formData.manualPaymentQrCodeMaya} className="mt-3 h-32 rounded-lg border object-contain bg-white p-2 shadow-sm" alt="Maya QR Code"/>}
                    </div>
                    
                    {/* WITHDRAWAL FEE SETTINGS */}
                    <div className="border-t border-gray-200 md:col-span-2 pt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="text-sm font-bold text-gray-700 block mb-2">Withdrawal Fee Type</label>
                            <select className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.withdrawalFeeType || 'FIXED'} onChange={e => handleNestedChange('withdrawalFeeType', e.target.value)}>
                                <option value="FIXED">Fixed Amount (₱)</option>
                                <option value="PERCENTAGE">Percentage (%)</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-bold text-gray-700 block mb-2">Withdrawal Fee Value</label>
                            <input type="number" className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.withdrawalFeeValue || 0} onChange={e => handleNestedChange('withdrawalFeeValue', Number(e.target.value))}/>
                            <p className="text-[10px] text-gray-500 mt-1">This will be deducted from the member's requested withdrawal amount.</p>
                        </div>
                    </div>
                </div>

                <h3 className="font-bold text-lg border-b pb-2 mb-4 mt-8 text-gray-800 flex items-center gap-2"><Users size={20} className="text-indigo-600"/> Compensation Plan Engine</h3>
                <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                    <p className="text-sm text-indigo-800 mb-6 font-medium">Configure how commissions are distributed across the network when a member purchases a product.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm">
                            <label className="text-sm font-bold text-indigo-900 block mb-2">Self Purchase Bonus (%)</label>
                            <div className="flex items-center gap-3">
                                <input type="number" className="w-24 border p-2 rounded text-center text-lg font-bold outline-none focus:ring-2 focus:ring-indigo-500" value={formData.productComPlan?.selfBonusPercent || 0} onChange={e => handleComPlanChange('selfBonusPercent', Number(e.target.value))} />
                                <span className="text-gray-500 text-sm">Cashback to the buyer.</span>
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm">
                            <label className="text-sm font-bold text-indigo-900 block mb-2">Direct Referral Bonus (%)</label>
                            <div className="flex items-center gap-3">
                                <input type="number" className="w-24 border p-2 rounded text-center text-lg font-bold outline-none focus:ring-2 focus:ring-indigo-500" value={formData.productComPlan?.directReferralBonusPercent || 0} onChange={e => handleComPlanChange('directReferralBonusPercent', Number(e.target.value))} />
                                <span className="text-gray-500 text-sm">Level 1 Upline commission.</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <label className="text-sm font-bold text-indigo-900 block">Indirect Deep-Level Bonuses (%)</label>
                            <button onClick={addIndirectLevel} className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg font-bold hover:bg-indigo-200 transition flex items-center gap-1"><Plus size={14}/> Add Level</button>
                        </div>
                        <div className="space-y-3">
                            {(formData.productComPlan?.indirectBonusPercent || []).map((pct, idx) => (
                                <div key={idx} className="flex items-center gap-4 bg-gray-50 p-2 rounded-lg border border-gray-200">
                                    <div className="font-bold text-gray-600 w-20">Level {idx + 2}</div>
                                    <input type="number" className="w-24 border p-2 rounded text-center outline-none focus:ring-2 focus:ring-indigo-500" value={pct} onChange={e => handleIndirectPercentChange(idx, Number(e.target.value))} />
                                    <span className="text-gray-500 text-sm flex-1">% commission</span>
                                    <button onClick={() => removeIndirectLevel(idx)} className="text-red-500 hover:bg-red-50 p-2 rounded transition"><Trash2 size={18}/></button>
                                </div>
                            ))}
                            {(formData.productComPlan?.indirectBonusPercent || []).length === 0 && (
                                <div className="text-sm text-gray-500 italic p-4 text-center border border-dashed rounded-lg">No indirect level bonuses configured.</div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-red-50 p-6 rounded-xl border border-red-200 mt-8">
                    <h3 className="font-bold text-red-800 mb-2 flex items-center gap-2"><Trash2 size={20}/> Danger Zone</h3>
                    <p className="text-sm text-red-600 mb-4">These actions are irreversible. Please proceed with caution.</p>
                    <div className="flex flex-wrap gap-4">
                        <button onClick={handleResetTransactions} className="bg-red-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-red-700 shadow-md transition">Reset Transactions</button>
                        <button onClick={handleFullReset} className="bg-gray-800 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-black shadow-md transition">Full System Reset</button>
                    </div>
                </div>

            </div>
        </div>
    );
};

const AdminOrderCard: React.FC<{ order: Order, users: User[], updateOrderStatus: any, approveOrderPayment: any }> = ({ order, users, updateOrderStatus, approveOrderPayment }) => {
    const { settings } = useApp();
    const buyer = users.find(u => u.id === order.userId);
    const [tracking, setTracking] = useState(order.trackingNumber || '');
    const [courier, setCourier] = useState(order.courier || '');
    const [shipFee, setShipFee] = useState(order.shippingFee || 0);
    const [feeMethod, setFeeMethod] = useState<'WALLET' | 'COD'>(order.shippingFeeMethod || (order.paymentMethod === 'WALLET' ? 'WALLET' : 'COD'));

    const totalWithShipping = order.totalAmount + (order.shippingFee || 0);

    const handlePrintBill = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const date = new Date(order.createdAt).toLocaleDateString();
        const subtotal = order.totalAmount;
        const total = totalWithShipping;

        printWindow.document.write(`
            <html>
                <head>
                    <title>Order Bill #${order.id}</title>
                    <style>
                        body { font-family: 'Courier New', monospace; padding: 20px; max-width: 400px; margin: 0 auto; }
                        .header { text-align: center; margin-bottom: 20px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
                        .item { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 12px; }
                        .total { border-top: 1px dashed #000; margin-top: 10px; padding-top: 10px; font-weight: bold; }
                        .footer { margin-top: 20px; text-align: center; font-size: 10px; }
                        .receiver { margin-top: 15px; border: 1px solid #000; padding: 10px; font-size: 12px; }
                        .codes { margin-top: 20px; text-align: center; }
                        img { max-width: 100%; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h2>${settings.companyName}</h2>
                        <p>${settings.pageContent?.contactAddress}</p>
                        <p>Tel: ${settings.pageContent?.contactPhone}</p>
                    </div>
                    <div class="receiver">
                        <strong>SHIP TO:</strong><br>
                        ${buyer?.fullName || 'Guest'}<br>
                        ${order.shippingContact || buyer?.phoneNumber || 'N/A'}<br>
                        ${order.shippingAddress || buyer?.address || 'N/A'}
                    </div>
                    <br>
                    <div><strong>Order #${order.id.slice(-6).toUpperCase()}</strong></div>
                    <div>Date: ${date}</div>
                    <hr>
                    ${order.items.map(i => `
                        <div class="item">
                            <span>${i.name} x${i.quantity}</span>
                            <span>P${((i.price || 0) * i.quantity).toLocaleString()}</span>
                        </div>
                    `).join('')}
                    <hr>
                    <div class="item">
                        <span>Subtotal:</span>
                        <span>P${(subtotal || 0).toLocaleString()}</span>
                    </div>
                    <div class="item">
                        <span>Shipping Fee:</span>
                        <span>P${(order.shippingFee || 0).toLocaleString()}</span>
                    </div>
                    <div class="total item">
                        <span>TOTAL:</span>
                        <span>P${(total || 0).toLocaleString()}</span>
                    </div>
                    <div class="item">
                        <span>Paid via: ${order.paymentMethod}</span>
                    </div>
                    
                    <div class="footer">
                        <p>${settings.billMessage}</p>
                        <div class="codes">
                            <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${window.location.origin}/track/${order.id}" />
                            <br>
                            <img src="https://bwipjs-api.metafloor.com/?bcid=code128&text=${order.id}&scale=2&height=10" style="margin-top:10px" />
                        </div>
                    </div>
                    <script>
                        setTimeout(function() {
                            window.print();
                        }, 1000);
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    const getTrackUrl = (courierName: string, trackingNum: string) => {
        if(!trackingNum) return '#';
        const c = courierName.toLowerCase();
        
        if(c.includes('j&t') || c.includes('jnt') || c.includes('j and t')) {
            return `https://www.jtexpress.ph/track-and-trace?billcode=${trackingNum}`;
        }
        if(c.includes('spx') || c.includes('shopee')) {
            return `https://spx.ph/track?${trackingNum}`;
        }
        if(c.includes('lbc')) return `https://www.lbcexpress.com/track/?tracking_no=${trackingNum}`;
        if(c.includes('flash')) return `https://www.flashexpress.ph/tools/tracking-detail/?type=1&waybill=${trackingNum}`;
        if(c.includes('ninja')) return `https://www.ninjavan.co/en-ph/tracking?id=${trackingNum}`;
        if(c.includes('jrs')) return `https://www.jrs-express.com/tracking?tracking_number=${trackingNum}`;
        
        return `https://parcelsapp.com/en/tracking/${trackingNum}`;
    };

    const PREDEFINED_COURIERS = ['J&T Express', 'SPX Express', 'LBC Express', 'Flash Express', 'Ninja Van', 'JRS Express', '2GO Express'];
    const selectValue = PREDEFINED_COURIERS.includes(courier) ? courier : (courier ? 'Other' : '');

    return (
        <div className="border p-4 rounded-lg bg-gray-50 flex flex-col md:flex-row justify-between gap-4 animate-in fade-in duration-300">
            <div>
                <div className="font-bold text-lg">Order #{order.id.slice(-6).toUpperCase()}</div>
                <div className="text-sm font-bold text-indigo-700">{buyer ? `${buyer.fullName} (${buyer.username})` : 'Unknown User'}</div>
                <div className="text-xs text-gray-500 mb-2">{new Date(order.createdAt).toLocaleString()} | {order.paymentMethod}</div>
                <div className="text-sm mb-1 text-gray-700">Items: {order.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}</div>
                
                <div className="font-bold text-lg text-gray-900">Total (Inc. Ship): ₱{(totalWithShipping || 0).toLocaleString()}</div>
                <div className="text-xs text-gray-500">Products: ₱{(order.totalAmount || 0).toLocaleString()} + Ship: ₱{(order.shippingFee||0).toLocaleString()}</div>

                {order.paymentProof && <div className="text-xs text-blue-600 mt-2 bg-blue-50 p-2 rounded border border-blue-100">Proof: {order.paymentProof.sender} (Ref: {order.paymentProof.refNum})</div>}
                {order.paymentAccountNumber && <div className="text-xs text-blue-600 mt-1 bg-blue-50 p-2 rounded border border-blue-100">Payment Acct: {order.paymentAccountNumber}</div>}
                
                <div className="mt-2 text-sm">
                    <div className="font-bold text-gray-600">Shipping Info:</div>
                    <div className="text-gray-500"><MapPin size={12} className="inline"/> {order.shippingAddress}</div>
                    <div className="text-gray-500"><Phone size={12} className="inline"/> {order.shippingContact || buyer?.phoneNumber}</div>
                </div>

                {order.trackingNumber && (
                    <div className="mt-3 flex flex-col gap-1 items-start">
                        <div className="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded-lg border border-green-200">
                            Tracking: {order.trackingNumber} ({order.courier})
                        </div>
                        <a 
                            href={getTrackUrl(order.courier || '', order.trackingNumber)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[11px] bg-white border border-gray-200 px-2 py-1 rounded shadow-sm text-indigo-600 font-bold hover:bg-indigo-50 transition flex items-center gap-1"
                        >
                            <ExternalLink size={10}/> Open Live Tracking
                        </a>
                    </div>
                )}
                {order.shippingFee !== undefined && <div className="text-xs text-orange-600 font-bold mt-2">Shipping Fee: ₱{order.shippingFee} ({order.shippingFeeMethod})</div>}
            </div>
            
            <div className="flex flex-col gap-2 min-w-[200px]">
                <div className="self-end mb-2">
                    <Badge color={order.status === 'DELIVERED' ? 'green' : order.status === 'SHIPPED' ? 'blue' : order.status === 'PAID' ? 'teal' : 'yellow'}>{order.status}</Badge>
                </div>
                
                <button onClick={handlePrintBill} className="bg-gray-700 text-white px-3 py-1 rounded text-xs font-bold hover:bg-gray-800 flex items-center justify-center gap-2 mb-2"><Printer size={12}/> Print Bill</button>

                {order.status === 'PENDING' && (
                    <button 
                        onClick={() => order.paymentMethod === 'COD' ? updateOrderStatus(order.id, 'PROCESSING') : approveOrderPayment(order.id)} 
                        className={`${order.paymentMethod === 'COD' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'} text-white px-4 py-2 rounded text-sm font-bold transition shadow-sm`}
                    >
                        {order.paymentMethod === 'COD' ? 'Confirm Order (COD)' : 'Approve Payment'}
                    </button>
                )}

                {order.status === 'PAID' && (
                    <button onClick={() => updateOrderStatus(order.id, 'PROCESSING')} className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-indigo-700 transition shadow-sm">Process Order</button>
                )}

                {order.status === 'PROCESSING' && (
                    <div className="flex flex-col gap-2 bg-white p-3 rounded-lg border shadow-sm">
                        <div className="text-xs font-bold text-gray-500 uppercase">Shipping Details</div>
                        <select 
                            className="border p-2 rounded text-sm outline-none text-gray-700" 
                            value={selectValue} 
                            onChange={e => setCourier(e.target.value === 'Other' ? '' : e.target.value)}
                        >
                            <option value="">-- Select Courier --</option>
                            <option value="J&T Express">J&T Express</option>
                            <option value="SPX Express">SPX Express</option>
                            <option value="LBC Express">LBC Express</option>
                            <option value="Flash Express">Flash Express</option>
                            <option value="Ninja Van">Ninja Van</option>
                            <option value="JRS Express">JRS Express</option>
                            <option value="2GO Express">2GO Express</option>
                            <option value="Other">Other...</option>
                        </select>
                        {selectValue === 'Other' && (
                            <input 
                                className="border p-2 rounded text-sm outline-none bg-blue-50 border-blue-200" 
                                placeholder="Specify custom courier" 
                                value={courier} 
                                onChange={e => setCourier(e.target.value)} 
                            />
                        )}

                        <input className="border p-2 rounded text-sm outline-none" placeholder="Tracking Number" value={tracking} onChange={e => setTracking(e.target.value)} />
                        
                        <div className="bg-orange-50 p-2 rounded border border-orange-100 mt-1">
                            <label className="text-xs font-bold text-orange-700">Shipping Fee</label>
                            <input type="number" className="border p-1 rounded text-sm w-full mb-1" placeholder="Amount" value={shipFee} onChange={e => setShipFee(Number(e.target.value))}/>
                            <select className="border p-1 rounded text-xs w-full" value={feeMethod} onChange={e => setFeeMethod(e.target.value as any)}>
                                <option value="COD">Add to COD</option>
                                <option value="WALLET">Deduct from Wallet</option>
                            </select>
                        </div>

                        <button 
                            onClick={() => {
                                if(tracking && courier) updateOrderStatus(order.id, 'SHIPPED', tracking, courier, shipFee, feeMethod);
                                else alert("Please enter Tracking, Courier, and Shipping Fee.");
                            }} 
                            className={`px-3 py-2 rounded text-sm font-bold text-white transition mt-1 ${tracking && courier ? 'bg-purple-600 hover:bg-purple-700 shadow-sm' : 'bg-gray-400 cursor-not-allowed'}`}
                        >
                            Ship Order
                        </button>
                    </div>
                )}

                {order.status === 'SHIPPED' && (
                    <button onClick={() => updateOrderStatus(order.id, 'DELIVERED')} className="bg-gray-800 text-white px-4 py-2 rounded text-sm font-bold hover:bg-gray-900 transition shadow-sm flex items-center justify-center gap-2"><CheckCircle size={16}/> Mark Delivered</button>
                )}
            </div>
        </div>
    );
};

export const AdminOrdersModule: React.FC = () => {
    const { orders, users, updateOrderStatus, approveOrderPayment } = useApp();
    const [filter, setFilter] = useState<string>('ALL');
    
    const filtered = (filter === 'ALL' ? orders : orders.filter(o => o.status === filter))
        .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return (
        <div className="space-y-6">
             <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                 {['ALL', 'PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'].map(s => (
                     <button key={s} onClick={() => setFilter(s)} className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap ${filter === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{s}</button>
                 ))}
             </div>
             <div className="space-y-4">
                 {filtered.map(order => (
                     <AdminOrderCard key={order.id} order={order} users={users} updateOrderStatus={updateOrderStatus} approveOrderPayment={approveOrderPayment} />
                 ))}
                 {filtered.length === 0 && <p className="text-gray-500 italic">No orders found.</p>}
             </div>
        </div>
    );
};

export const AdminMembersModule: React.FC = () => {
    const { users, adminUpdateUser, settings, sendBonus } = useApp();
    const [search, setSearch] = useState('');
    const [editUser, setEditUser] = useState<User | null>(null);
    const [showPass, setShowPass] = useState(false);
    
    const [bonusUser, setBonusUser] = useState<User | null>(null);
    const [bonusAmount, setBonusAmount] = useState<number>(0);
    const [bonusDesc, setBonusDesc] = useState('');
    const [lockBonus, setLockBonus] = useState(false);

    const filtered = users.filter(u => u.username.includes(search) || u.email.includes(search) || u.fullName.includes(search));

    const handleSendBonus = () => {
        if(bonusUser && bonusAmount > 0 && bonusDesc) {
            sendBonus(bonusUser.id, bonusAmount, bonusDesc, lockBonus);
            alert("Bonus Sent Successfully!");
            setBonusUser(null);
            setBonusAmount(0);
            setBonusDesc('');
            setLockBonus(false);
        } else {
            alert("Please fill all bonus fields.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <input className="border p-2 rounded w-full max-w-sm" placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} />
                <div className="font-bold text-gray-500">Total: {users.length}</div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 font-bold uppercase text-xs">
                        <tr><th className="p-4">User</th><th className="p-4">Role</th><th className="p-4">Status</th><th className="p-4">Wallet</th><th className="p-4">Actions</th></tr>
                    </thead>
                    <tbody className="divide-y">
                        {filtered.map(u => (
                            <tr key={u.id} className="hover:bg-gray-50">
                                <td className="p-4">
                                    <div className="font-bold">{u.fullName}</div>
                                    <div className="text-xs text-gray-500">@{u.username}</div>
                                </td>
                                <td className="p-4">{u.role}</td>
                                <td className="p-4"><Badge color={u.status === 'ACTIVE' ? 'green' : u.status === 'BANNED' ? 'red' : 'yellow'}>{u.status}</Badge></td>
                                <td className="p-4">₱{(u.balances.wallet || 0).toLocaleString()}</td>
                                <td className="p-4 flex gap-2">
                                    <button onClick={() => { setEditUser(u); setShowPass(false); }} className="text-blue-600 font-bold text-xs hover:underline">Edit</button>
                                    <button onClick={() => setBonusUser(u)} className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold hover:bg-green-200">Send Bonus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {bonusUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-2xl">
                        <h3 className="font-bold text-lg mb-4 text-green-700">Send Bonus to {bonusUser.username}</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-gray-500">Amount (₱)</label>
                                <input type="number" className="w-full border p-2 rounded" value={bonusAmount || ''} onChange={e => setBonusAmount(Number(e.target.value))} />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Description / Reason</label>
                                <input className="w-full border p-2 rounded" placeholder="e.g. Performance Reward" value={bonusDesc} onChange={e => setBonusDesc(e.target.value)} />
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer bg-yellow-50 p-3 rounded border border-yellow-100">
                                <input type="checkbox" checked={lockBonus} onChange={e => setLockBonus(e.target.checked)} className="accent-indigo-600" />
                                <div>
                                    <span className="text-sm font-bold text-gray-800">Lock-in for 30 Days</span>
                                    <div className="text-xs text-gray-500">Funds will be frozen and auto-released after 30 days.</div>
                                </div>
                            </label>
                            <div className="flex gap-2 pt-2">
                                <button onClick={handleSendBonus} className="flex-1 bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">Confirm Send</button>
                                <button onClick={() => { setBonusUser(null); setBonusAmount(0); setBonusDesc(''); setLockBonus(false); }} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded font-bold hover:bg-gray-300">Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {editUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-6 rounded-xl w-full max-w-lg overflow-y-auto max-h-[90vh]">
                        <h3 className="font-bold text-lg mb-4">Edit User: {editUser.username}</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="md:col-span-2 flex items-center gap-2 mb-2">
                                <input type="checkbox" id="isHost" className="accent-indigo-600 w-5 h-5" checked={editUser.isHost || false} onChange={e => setEditUser({...editUser, isHost: e.target.checked})} />
                                <label htmlFor="isHost" className="font-bold text-red-600 cursor-pointer">Live Studio Host Privilege</label>
                            </div>

                            <div className="md:col-span-2"><label className="text-xs font-bold text-gray-500">Full Name</label><input className="w-full border p-2 rounded" value={editUser.fullName} onChange={e => setEditUser({...editUser, fullName: e.target.value})}/></div>
                            <div><label className="text-xs font-bold text-gray-500">Email</label><input className="w-full border p-2 rounded" value={editUser.email} onChange={e => setEditUser({...editUser, email: e.target.value})}/></div>
                            <div><label className="text-xs font-bold text-gray-500">Username</label><input className="w-full border p-2 rounded" value={editUser.username} onChange={e => setEditUser({...editUser, username: e.target.value})}/></div>
                            
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-gray-500">Password</label>
                                <div className="relative">
                                    <input 
                                        className="w-full border p-2 rounded" 
                                        type={showPass ? "text" : "password"} 
                                        value={editUser.passwordHash} 
                                        onChange={e => setEditUser({...editUser, passwordHash: e.target.value})}
                                    />
                                    <button 
                                        type="button" 
                                        className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                                        onClick={() => setShowPass(!showPass)}
                                    >
                                        {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                                    </button>
                                </div>
                            </div>

                            <div className="md:col-span-2"><label className="text-xs font-bold text-gray-500">Shipping Address</label><input className="w-full border p-2 rounded" value={editUser.address || ''} onChange={e => setEditUser({...editUser, address: e.target.value})}/></div>
                            
                            <div>
                                <label className="text-xs font-bold text-gray-500">Status</label>
                                <select className="w-full border p-2 rounded" value={editUser.status} onChange={e => setEditUser({...editUser, status: e.target.value as any})}>
                                    <option value="PENDING">PENDING</option>
                                    <option value="ACTIVE">ACTIVE</option>
                                    <option value="BANNED">BANNED</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Role</label>
                                <select className="w-full border p-2 rounded" value={editUser.role} onChange={e => setEditUser({...editUser, role: e.target.value as any})}>
                                    <option value="MEMBER">MEMBER</option>
                                    <option value="MANAGER">MANAGER</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Rank</label>
                                <select className="w-full border p-2 rounded" value={editUser.rank} onChange={e => {
                                    const newRank = e.target.value;
                                    const rankObj = settings.ranks.find(r => r.name === newRank);
                                    const shouldUpgrade = rankObj?.upgradeToManager || newRank.toLowerCase() === 'manager';
                                    setEditUser({
                                        ...editUser, 
                                        rank: newRank,
                                        role: shouldUpgrade ? 'MANAGER' : editUser.role
                                    });
                                }}>
                                    {settings.ranks.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                                </select>
                            </div>
                             <div>
                                <label className="text-xs font-bold text-gray-500">Wallet Balance</label>
                                <input type="number" className="w-full border p-2 rounded" value={editUser.balances.wallet} onChange={e => setEditUser({...editUser, balances: {...editUser.balances, wallet: Number(e.target.value)}})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 text-orange-600">Frozen Balance</label>
                                <input type="number" className="w-full border p-2 rounded bg-orange-50 border-orange-200" value={editUser.balances.frozen || 0} onChange={e => setEditUser({...editUser, balances: {...editUser.balances, frozen: Number(e.target.value)}})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Product Credits (Activation)</label>
                                <input type="number" className="w-full border p-2 rounded" value={editUser.balances.activation} onChange={e => setEditUser({...editUser, balances: {...editUser.balances, activation: Number(e.target.value)}})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Points</label>
                                <input type="number" className="w-full border p-2 rounded" value={editUser.balances.points} onChange={e => setEditUser({...editUser, balances: {...editUser.balances, points: Number(e.target.value)}})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Current Month PV</label>
                                <input type="number" className="w-full border p-2 rounded" value={editUser.currentMonthPv} onChange={e => setEditUser({...editUser, currentMonthPv: Number(e.target.value)})}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500">Upline Sponsor ID</label>
                                <input className="w-full border p-2 rounded" value={editUser.sponsorId || ''} onChange={e => setEditUser({...editUser, sponsorId: e.target.value})}/>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-6">
                            <button onClick={() => { if(editUser) adminUpdateUser(editUser.id, editUser); setEditUser(null); }} className="flex-1 bg-indigo-600 text-white py-2 rounded font-bold">Save Changes</button>
                            <button onClick={() => setEditUser(null)} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded font-bold">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};