import React, { useState, useMemo } from 'react';
import { useApp } from '../services/AppContext';
import { Product, SocialTask, RankSetting, ChatEffectSetting } from '../types';
import { Badge } from './SharedUI';
import { 
    UserCheck, UserX, Users, AlertCircle, ShoppingBag, CheckCircle, 
    Clock, XCircle, Check, X, Package, FileText, RefreshCw, PlusCircle, 
    Edit, Trash2, ExternalLink, Award, Video, MonitorPlay, Star, Sparkles, Copy
} from 'lucide-react';

export const AdminDashboard: React.FC<{ setView?: (v: string) => void }> = ({ setView }) => {
    const { users, orders, walletHistory, deposits, withdrawals, codeRequests, products, pointTransactions, activationCodes, settings } = useApp();
    
    const activatedMembers = users.filter(u => u.status === 'ACTIVE').length;
    const pendingMembers = users.filter(u => u.status === 'PENDING').length;

    const productSalesWallet = orders.filter(o => o.status !== 'PENDING' && o.paymentMethod === 'WALLET').reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    const productSalesGateway = orders.filter(o => o.status !== 'PENDING' && o.paymentMethod !== 'WALLET').reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    const totalProductSales = productSalesWallet + productSalesGateway;

    const codeSalesWallet = activationCodes.filter(c => c.createdBy === 'SYSTEM').reduce((acc, c) => acc + (c.amount || 0), 0);
    const codeSalesGateway = codeRequests.filter(c => c.status === 'APPROVED').reduce((acc, c) => acc + (c.amount || 0), 0);
    const totalCodeSales = codeSalesWallet + codeSalesGateway;
    
    const totalAllSales = totalProductSales + totalCodeSales;

    const approvedDepositsVal = deposits.filter(d => d.status === 'APPROVED').reduce((a,b)=>a+(b.amount || 0),0);
    const totalCashIn = productSalesGateway + codeSalesGateway + approvedDepositsVal;

    const totalWithdrawApproved = withdrawals.filter(w => w.status === 'APPROVED').reduce((sum, w) => sum + (w.amount || 0), 0);
    const companyHold = totalProductSales - totalWithdrawApproved;

    const pendingDeposits = deposits.filter(d => d.status === 'PENDING');
    const pendingCodes = codeRequests.filter(c => c.status === 'PENDING');
    const pendingWithdrawals = withdrawals.filter(w => w.status === 'PENDING');
    const pendingOrders = orders.filter(o => o.status === 'PENDING');

    const approvedWithdrawalsVal = withdrawals.filter(w => w.status === 'APPROVED').reduce((a,b)=>a+(b.amount || 0),0);
    const approvedCodesVal = codeRequests.filter(c => c.status === 'APPROVED').reduce((a,b)=>a+(b.amount || 0),0);
    
    const pointsEarned = pointTransactions.filter(t => t.type === 'EARNED').reduce((a,b)=>a+(b.amount || 0),0);
    const pointsConverted = pointTransactions.filter(t => t.type === 'CONVERTED').reduce((a,b)=>a+Math.abs(b.amount || 0),0);

    const productCounts: {[key: string]: number} = {};
    orders.filter(o => o.status === 'DELIVERED').forEach(o => o.items.forEach(i => productCounts[i.name] = (productCounts[i.name] || 0) + (i.quantity || 0)));
    const topProducts = Object.entries(productCounts).sort((a,b) => b[1] - a[1]).slice(0, 3);

    const topRestock = products
        .filter(p => {
            const stock = typeof p.stock === 'number' ? p.stock : Number(p.stock || 0);
            const level = (p.reorderLevel !== undefined && p.reorderLevel !== null) ? Number(p.reorderLevel) : 5;
            return stock <= level;
        })
        .sort((a,b) => Number(a.stock || 0) - Number(b.stock || 0))
        .slice(0, 3);
    
    const reqEarnings = Number(settings.hallOfFameMinEarnings ?? 0);
    const reqDirects = Number(settings.hallOfFameMinDirects ?? 0);
    const topLeaders = [...users]
        .filter(u => u.role !== 'ADMIN')
        .filter(u => {
             const directCount = users.filter(s => s.sponsorId === u.id).length;
             return (u.totalEarnings || 0) >= reqEarnings && directCount >= reqDirects;
        })
        .sort((a,b) => (b.totalEarnings || 0) - (a.totalEarnings || 0))
        .slice(0, 3);

    const allHistory = useMemo(() => {
        let list: any[] = [];
        list = list.concat(walletHistory.map(w => ({ ...w, category: 'WALLET', status: 'COMPLETED' })));
        list = list.concat(pointTransactions.map(p => ({ ...p, type: `POINT_${p.type}`, category: 'POINTS', status: 'COMPLETED' })));
        list = list.concat(orders.map(o => ({ id: o.id, userId: o.userId, amount: o.totalAmount, type: `ORDER_${o.paymentMethod}`, description: `Order #${o.id.slice(-6).toUpperCase()} (${o.items.length} items)`, createdAt: o.createdAt, category: 'SALES', status: o.status })));
        list = list.concat(codeRequests.map(c => ({ id: c.id, userId: c.userId, amount: c.amount, type: `CODE_REQ_${c.method}`, description: `Code Purchase (${c.quantity})`, createdAt: c.createdAt, category: 'SALES', status: c.status })));
        list = list.concat(activationCodes.filter(c => c.createdBy === 'SYSTEM').map(c => ({ id: c.id, userId: c.ownerId, amount: c.amount, type: 'CODE_WALLET', description: `Code Bought via Wallet (${c.code})`, createdAt: c.generatedAt, category: 'SALES', status: 'COMPLETED' })));
        list = list.concat(deposits.map(d => ({ id: d.id, userId: d.userId, amount: d.amount, type: `DEPOSIT_${d.method}`, description: `Deposit via ${d.method}`, createdAt: d.createdAt, category: 'FINANCE', status: d.status })));
        list = list.concat(withdrawals.map(w => ({ id: w.id, userId: w.userId, amount: -w.amount, type: `WITHDRAW_${w.method}`, description: `Withdrawal via ${w.method}`, createdAt: w.createdAt, category: 'FINANCE', status: w.status })));
        return list.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [walletHistory, pointTransactions, orders, codeRequests, activationCodes, deposits, withdrawals]);

    return (
        <div className="space-y-6 animate-in fade-in">
             <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                 <div>
                     <h2 className="text-2xl font-bold text-gray-800">Admin Overview</h2>
                     <p className="text-sm text-gray-500">Welcome back. Here's what's happening today.</p>
                 </div>
                 <div className="flex gap-2 mt-4 md:mt-0">
                     <button onClick={() => setView && setView('admin_financial')} className="bg-orange-50 text-orange-600 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-orange-100 transition"><AlertCircle size={16}/> {pendingWithdrawals.length} Pending Payouts</button>
                     <button onClick={() => setView && setView('admin_orders')} className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-blue-100 transition"><Package size={16}/> {pendingOrders.length} New Orders</button>
                 </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div><div className="text-gray-500 text-xs font-bold uppercase">Active Members</div><div className="text-2xl font-bold text-green-600">{activatedMembers}</div></div>
                    <UserCheck className="text-green-200" size={32}/>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div><div className="text-gray-500 text-xs font-bold uppercase">Not Activated</div><div className="text-2xl font-bold text-orange-500">{pendingMembers}</div></div>
                    <UserX className="text-orange-200" size={32}/>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div><div className="text-gray-500 text-xs font-bold uppercase">Total Users</div><div className="text-2xl font-bold text-gray-800">{users.length}</div></div>
                    <Users className="text-gray-200" size={32}/>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                 <div className="bg-indigo-600 p-6 rounded-xl shadow-lg text-white md:col-span-1">
                     <div className="text-indigo-200 text-xs font-bold uppercase">Total All Sales</div>
                     <div className="text-3xl font-bold mt-1">₱{(totalAllSales || 0).toLocaleString()}</div>
                     <div className="mt-4 text-xs space-y-1 opacity-80">
                         <div className="flex justify-between"><span>Product Sales:</span> <span>₱{(totalProductSales || 0).toLocaleString()}</span></div>
                         <div className="flex justify-between"><span>Code Sales:</span> <span>₱{(totalCodeSales || 0).toLocaleString()}</span></div>
                     </div>
                 </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-1">
                     <div className="text-gray-500 text-xs font-bold uppercase">Product Sales Breakdown</div>
                     <div className="text-2xl font-bold text-gray-800 mt-1">₱{(totalProductSales || 0).toLocaleString()}</div>
                     <div className="mt-2 text-xs text-gray-500 space-y-1">
                         <div className="flex justify-between"><span>Via Wallet:</span> <span className="font-bold">₱{(productSalesWallet || 0).toLocaleString()}</span></div>
                         <div className="flex justify-between"><span>Via Gateway/COD:</span> <span className="font-bold">₱{(productSalesGateway || 0).toLocaleString()}</span></div>
                     </div>
                 </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-1">
                     <div className="text-gray-500 text-xs font-bold uppercase">Total Cash In</div>
                     <div className="text-2xl font-bold text-green-700 mt-1">₱{(totalCashIn || 0).toLocaleString()}</div>
                     <div className="mt-2 text-xs text-gray-500 space-y-1">
                         <div className="flex justify-between"><span>Prod/Code (Gate):</span> <span className="font-bold">₱{((productSalesGateway || 0) + (codeSalesGateway || 0)).toLocaleString()}</span></div>
                         <div className="flex justify-between"><span>Deposits:</span> <span className="font-bold">₱{(approvedDepositsVal || 0).toLocaleString()}</span></div>
                     </div>
                 </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-1 border-l-4 border-l-purple-500">
                     <div className="text-gray-500 text-xs font-bold uppercase">Company Net Hold</div>
                     <div className="text-2xl font-bold text-purple-700 mt-1">₱{(companyHold || 0).toLocaleString()}</div>
                     <div className="text-[10px] text-gray-400">Total Product Sales - Approved Withdrawals</div>
                 </div>
             </div>

             <div className="grid md:grid-cols-3 gap-6">
                 <div className="bg-white p-6 rounded-xl border border-red-100 shadow-sm">
                     <h4 className="font-bold text-red-800 mb-4 flex items-center gap-2"><AlertCircle size={18}/> Pending Requests</h4>
                     <div className="space-y-3 text-sm">
                         <div className="flex justify-between border-b pb-2"><span>Deposits:</span> <span className="font-bold">{pendingDeposits.length} (₱{(pendingDeposits.reduce((a,b)=>a+(b.amount || 0),0)).toLocaleString()})</span></div>
                         <div className="flex justify-between border-b pb-2"><span>Buy Codes:</span> <span className="font-bold">{pendingCodes.length} (₱{(pendingCodes.reduce((a,b)=>a+(b.amount || 0),0)).toLocaleString()})</span></div>
                         <div className="flex justify-between"><span>Withdrawals:</span> <span className="font-bold">{pendingWithdrawals.length} (₱{(pendingWithdrawals.reduce((a,b)=>a+(b.amount || 0),0)).toLocaleString()})</span></div>
                     </div>
                 </div>

                 <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm flex flex-col">
                     <h4 className="font-bold text-blue-800 mb-4 flex items-center gap-2"><ShoppingBag size={18}/> Pending Product Orders</h4>
                     <div className="flex-1 overflow-y-auto max-h-32 custom-scrollbar space-y-2">
                         {pendingOrders.map(o => (
                             <div 
                                key={o.id} 
                                onClick={() => { if(setView) setView('admin_orders'); }}
                                className="flex justify-between items-center text-sm p-2 bg-blue-50 rounded cursor-pointer hover:bg-blue-100 transition group"
                             >
                                 <div>
                                     <div className="font-bold text-xs group-hover:text-blue-700">#{o.id.slice(-6).toUpperCase()}</div>
                                     <div className="text-[10px] text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</div>
                                 </div>
                                 <span className="font-bold text-indigo-600">₱{(o.totalAmount || 0).toLocaleString()}</span>
                             </div>
                         ))}
                         {pendingOrders.length === 0 && <p className="text-gray-400 text-sm italic text-center my-auto">No pending orders.</p>}
                     </div>
                     {pendingOrders.length > 0 && <div className="text-center text-xs text-blue-500 mt-2 font-bold animate-pulse">Click item to view</div>}
                 </div>

                 <div className="bg-white p-6 rounded-xl border border-green-100 shadow-sm">
                     <h4 className="font-bold text-green-800 mb-4 flex items-center gap-2"><CheckCircle size={18}/> Approved Totals</h4>
                     <div className="space-y-3 text-sm">
                         <div className="flex justify-between border-b pb-2"><span>Deposits:</span> <span className="font-bold">₱{(approvedDepositsVal || 0).toLocaleString()}</span></div>
                         <div className="flex justify-between border-b pb-2"><span>Code Requests:</span> <span className="font-bold">₱{(approvedCodesVal || 0).toLocaleString()}</span></div>
                         <div className="flex justify-between"><span>Withdrawals:</span> <span className="font-bold">₱{(approvedWithdrawalsVal || 0).toLocaleString()}</span></div>
                     </div>
                 </div>
             </div>

             <div className="grid lg:grid-cols-3 gap-6">
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                     <h4 className="font-bold mb-4">Points Overview</h4>
                     <div className="space-y-4">
                         <div className="p-4 bg-purple-50 rounded-lg text-center"><div className="text-xs font-bold text-purple-400 uppercase">Total Earned</div><div className="text-2xl font-bold text-purple-700">{(pointsEarned || 0).toLocaleString()}</div></div>
                         <div className="p-4 bg-gray-50 rounded-lg text-center"><div className="text-xs font-bold text-gray-400 uppercase">Total Converted</div><div className="text-2xl font-bold text-gray-700">{(pointsConverted || 0).toLocaleString()}</div></div>
                     </div>
                 </div>
                 
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
                     <h4 className="font-bold mb-4">Top 3 Community Leaders (Hall of Fame)</h4>
                     <div className="grid md:grid-cols-3 gap-4">
                         {topLeaders.map((u, i) => (
                             <div key={u.id} className="border p-4 rounded-xl flex items-center gap-3 bg-gray-50">
                                 <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${i===0?'bg-yellow-500':i===1?'bg-gray-400':'bg-orange-500'}`}>#{i+1}</div>
                                 <div><div className="font-bold text-sm truncate w-32">{u.fullName}</div><div className="text-xs text-indigo-600 font-bold">₱{(u.totalEarnings || 0).toLocaleString()}</div></div>
                             </div>
                         ))}
                         {topLeaders.length === 0 && <p className="col-span-3 text-gray-500 text-sm italic">No leaders meet the Hall of Fame requirements.</p>}
                     </div>
                 </div>
             </div>

             <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-xl border shadow-sm">
                      <h4 className="font-bold mb-4">Top 3 Sold Products</h4>
                      {topProducts.map(([name, qty], i) => (
                           <div key={i} className="flex justify-between border-b pb-2 mb-2 last:border-0 last:mb-0"><span>{name}</span><span className="font-bold">{qty} sold</span></div>
                      ))}
                  </div>
                  <div className="bg-white p-6 rounded-xl border shadow-sm">
                      <h4 className="font-bold mb-4 text-orange-700">Top 3 Re-stock Needed</h4>
                      {topRestock.map(p => (
                           <div key={p.id} className="flex justify-between border-b pb-2 mb-2 last:border-0 last:mb-0">
                               <span className="text-sm">{p.name}</span>
                               <span className="font-bold text-red-600">{p.stock} units</span>
                           </div>
                      ))}
                      {topRestock.length === 0 && <p className="text-gray-500 text-sm italic">All products are well stocked.</p>}
                  </div>
             </div>

             <div className="bg-white p-6 rounded-xl border shadow-sm">
                 <h3 className="font-bold mb-4">All Transaction History</h3>
                 <div className="overflow-y-auto max-h-80 custom-scrollbar">
                     <table className="w-full text-sm text-left">
                         <thead className="bg-gray-50 text-gray-500 sticky top-0">
                             <tr><th className="p-2">Date</th><th className="p-2">Type</th><th className="p-2">Description</th><th className="p-2 text-right">Amount</th><th className="p-2 text-center">Status</th></tr>
                         </thead>
                         <tbody className="divide-y">
                             {allHistory.slice(0, 100).map((h, i) => (
                                 <tr key={i} className="hover:bg-gray-50">
                                     <td className="p-2 text-gray-500 text-xs whitespace-nowrap">{new Date(h.createdAt).toLocaleDateString()}</td>
                                     <td className="p-2"><Badge color="gray">{h.type}</Badge></td>
                                     <td className="p-2">{h.description}</td>
                                     <td className={`p-2 text-right font-bold ${h.amount > 0 ? 'text-green-600' : h.amount < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                                         {h.amount !== undefined && h.amount !== null ? `₱${Math.abs(h.amount).toLocaleString()}` : '-'}
                                     </td>
                                     <td className="p-2 text-center">
                                         {h.status === 'COMPLETED' || h.status === 'APPROVED' || h.status === 'DELIVERED' ? <CheckCircle size={14} className="text-green-500 inline"/> : 
                                          h.status === 'PENDING' ? <Clock size={14} className="text-yellow-500 inline"/> : <XCircle size={14} className="text-red-500 inline"/>}
                                     </td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </div>
             </div>
        </div>
    );
};

export const AdminFinancialRequestModule: React.FC = () => {
    const { withdrawals, deposits, codeRequests, activationCodes, users, processWithdrawal, processDeposit, processCodeRequest, confirmAction, adminGenerateCodes } = useApp();
    const [view, setView] = useState<'WITHDRAWAL' | 'DEPOSIT' | 'CODE' | 'CODE_GENERATOR'>('WITHDRAWAL');
    const [genQty, setGenQty] = useState(1);

    const handleGenerateCodes = async () => {
        if (await confirmAction(`Generate ${genQty} new activation codes?`)) {
            adminGenerateCodes(genQty);
            setGenQty(1);
        }
    };

    const CopyButton = ({ text }: { text: string }) => {
        const [copied, setCopied] = useState(false);
        return (
            <button 
                onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }} 
                className="ml-2 text-gray-400 hover:text-indigo-600 transition"
                title="Copy to clipboard"
            >
                {copied ? <Check size={14} className="text-green-500"/> : <Copy size={14}/>}
            </button>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-4 border-b overflow-x-auto custom-scrollbar">
                <button onClick={() => setView('WITHDRAWAL')} className={`pb-2 font-bold whitespace-nowrap ${view==='WITHDRAWAL'?'text-indigo-600 border-b-2 border-indigo-600':'text-gray-400'}`}>Withdrawals <span className="ml-1 bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full text-xs">{withdrawals.filter(x=>x.status==='PENDING').length}</span></button>
                <button onClick={() => setView('DEPOSIT')} className={`pb-2 font-bold whitespace-nowrap ${view==='DEPOSIT'?'text-indigo-600 border-b-2 border-indigo-600':'text-gray-400'}`}>Deposits <span className="ml-1 bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full text-xs">{deposits.filter(x=>x.status==='PENDING').length}</span></button>
                <button onClick={() => setView('CODE')} className={`pb-2 font-bold whitespace-nowrap ${view==='CODE'?'text-indigo-600 border-b-2 border-indigo-600':'text-gray-400'}`}>Code Requests <span className="ml-1 bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full text-xs">{codeRequests.filter(x=>x.status==='PENDING').length}</span></button>
                <button onClick={() => setView('CODE_GENERATOR')} className={`pb-2 font-bold whitespace-nowrap ${view==='CODE_GENERATOR'?'text-indigo-600 border-b-2 border-indigo-600':'text-gray-400'}`}>Code Generator</button>
            </div>
            
            {view === 'WITHDRAWAL' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                            <tr>
                                <th className="p-4">User</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Fee</th>
                                <th className="p-4">Net Payout</th>
                                <th className="p-4">Method & Details</th>
                                <th className="p-4">Date</th>
                                <th className="p-4 text-center">Status/Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {withdrawals.sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(r => (
                                <tr key={r.id} className="hover:bg-gray-50">
                                    <td className="p-4 font-bold text-gray-800">@{r.username}</td>
                                    <td className="p-4 font-bold text-gray-800">₱{(r.amount || 0).toLocaleString()}</td>
                                    <td className="p-4 text-red-500 font-medium">- ₱{(r.fee || 0).toLocaleString()}</td>
                                    <td className="p-4 font-bold text-green-600">₱{(r.netAmount !== undefined ? r.netAmount : (r.amount || 0)).toLocaleString()}</td>
                                    <td className="p-4">
                                        <div className="font-bold text-indigo-600">{r.method}</div>
                                        <div className="text-xs text-gray-500 flex items-center">{r.accountName}</div>
                                        <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded mt-1 inline-flex items-center">
                                            {r.accountNumber} <CopyButton text={r.accountNumber || ''} />
                                        </div>
                                    </td>
                                    <td className="p-4 text-xs text-gray-500">{new Date(r.createdAt).toLocaleString()}</td>
                                    <td className="p-4 text-center">
                                        {r.status === 'PENDING' ? (
                                            <div className="flex gap-2 justify-center">
                                                <button onClick={async () => { if(await confirmAction("Approve this withdrawal?")) processWithdrawal(r.id, true); }} className="bg-green-50 text-green-600 px-3 py-1 rounded text-xs font-bold hover:bg-green-100 flex items-center gap-1"><CheckCircle size={14}/> Approve</button>
                                                <button onClick={async () => { if(await confirmAction("Are you sure you want to reject this withdrawal?")) { const reason = prompt("Rejection reason (optional):"); if(reason !== null) processWithdrawal(r.id, false, reason); } }} className="bg-red-50 text-red-600 px-3 py-1 rounded text-xs font-bold hover:bg-red-100 flex items-center gap-1"><XCircle size={14}/> Reject</button>
                                            </div>
                                        ) : <Badge color={r.status==='APPROVED'?'green':'red'}>{r.status}</Badge>}
                                    </td>
                                </tr>
                            ))}
                            {withdrawals.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-500 italic">No withdrawal requests found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {view === 'DEPOSIT' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                            <tr><th className="p-4">User</th><th className="p-4">Amount</th><th className="p-4">Method & Details</th><th className="p-4">Date</th><th className="p-4 text-center">Status/Actions</th></tr>
                        </thead>
                        <tbody className="divide-y">
                            {deposits.sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(r => (
                                <tr key={r.id} className="hover:bg-gray-50">
                                    <td className="p-4 font-bold text-gray-800">@{r.username}</td>
                                    <td className="p-4 font-bold text-green-600">₱{(r.amount || 0).toLocaleString()}</td>
                                    <td className="p-4">
                                        <div className="font-bold text-indigo-600">{r.method}</div>
                                        <div className="text-xs text-gray-500">Sender: {r.accountName}</div>
                                        <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded mt-1 inline-flex items-center">
                                            Ref: {r.referenceNumber} <CopyButton text={r.referenceNumber || ''} />
                                        </div>
                                    </td>
                                    <td className="p-4 text-xs text-gray-500">{new Date(r.createdAt).toLocaleString()}</td>
                                    <td className="p-4 text-center">
                                        {r.status === 'PENDING' ? (
                                            <div className="flex gap-2 justify-center">
                                                <button onClick={async () => { if(await confirmAction("Approve this deposit?")) processDeposit(r.id, true); }} className="bg-green-50 text-green-600 px-3 py-1 rounded text-xs font-bold hover:bg-green-100 flex items-center gap-1"><CheckCircle size={14}/> Approve</button>
                                                <button onClick={async () => { if(await confirmAction("Are you sure you want to reject this deposit?")) { const reason = prompt("Rejection reason (optional):"); if(reason !== null) processDeposit(r.id, false, reason); } }} className="bg-red-50 text-red-600 px-3 py-1 rounded text-xs font-bold hover:bg-red-100 flex items-center gap-1"><XCircle size={14}/> Reject</button>
                                            </div>
                                        ) : <Badge color={r.status==='APPROVED'?'green':'red'}>{r.status}</Badge>}
                                    </td>
                                </tr>
                            ))}
                            {deposits.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-gray-500 italic">No deposit requests found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}
            
            {view === 'CODE' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                            <tr><th className="p-4">User</th><th className="p-4">Quantity / Amount</th><th className="p-4">Method & Details</th><th className="p-4">Date</th><th className="p-4 text-center">Status/Actions</th></tr>
                        </thead>
                        <tbody className="divide-y">
                            {codeRequests.sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(r => (
                                <tr key={r.id} className="hover:bg-gray-50">
                                    <td className="p-4 font-bold text-gray-800">@{r.username}</td>
                                    <td className="p-4">
                                        <div className="font-bold text-indigo-600">{r.quantity} Codes</div>
                                        <div className="text-xs text-gray-500">₱{(r.amount || 0).toLocaleString()}</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-bold text-gray-700">{r.method}</div>
                                        <div className="text-xs text-gray-500">Sender: {r.senderName} ({r.senderAccount})</div>
                                        <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded mt-1 inline-flex items-center">
                                            Ref: {r.referenceNumber} <CopyButton text={r.referenceNumber || ''} />
                                        </div>
                                    </td>
                                    <td className="p-4 text-xs text-gray-500">{new Date(r.createdAt).toLocaleString()}</td>
                                    <td className="p-4 text-center">
                                        {r.status === 'PENDING' ? (
                                            <div className="flex gap-2 justify-center">
                                                <button onClick={async () => { if(await confirmAction(`Approve and generate ${r.quantity} codes?`)) processCodeRequest(r.id, true); }} className="bg-green-50 text-green-600 px-3 py-1 rounded text-xs font-bold hover:bg-green-100 flex items-center gap-1"><CheckCircle size={14}/> Approve</button>
                                                <button onClick={async () => { if(await confirmAction("Are you sure you want to reject this code request?")) { const reason = prompt("Rejection reason (optional):"); if(reason !== null) processCodeRequest(r.id, false, reason); } }} className="bg-red-50 text-red-600 px-3 py-1 rounded text-xs font-bold hover:bg-red-100 flex items-center gap-1"><XCircle size={14}/> Reject</button>
                                            </div>
                                        ) : <Badge color={r.status==='APPROVED'?'green':'red'}>{r.status}</Badge>}
                                    </td>
                                </tr>
                            ))}
                            {codeRequests.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-gray-500 italic">No code requests found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {view === 'CODE_GENERATOR' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b flex flex-col md:flex-row gap-4 items-end bg-gray-50">
                        <div>
                            <label className="text-xs font-bold text-gray-500 block mb-1">Quantity to Generate</label>
                            <input type="number" min="1" max="100" value={genQty} onChange={e=>setGenQty(Math.max(1, Number(e.target.value)))} className="border p-2 rounded-lg w-full md:w-32 focus:ring-2 focus:ring-indigo-500 outline-none" />
                        </div>
                        <button onClick={handleGenerateCodes} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-indigo-700 transition flex items-center gap-2">
                            <PlusCircle size={18}/> Generate Codes
                        </button>
                    </div>
                    <div className="overflow-x-auto max-h-[600px] custom-scrollbar">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-gray-100 text-gray-500 uppercase text-xs sticky top-0 shadow-sm z-10">
                                <tr>
                                    <th className="p-4">Code</th>
                                    <th className="p-4">Amount</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Created By</th>
                                    <th className="p-4">Owner</th>
                                    <th className="p-4">Used By</th>
                                    <th className="p-4">Dates</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {activationCodes.sort((a,b)=>new Date(b.generatedAt).getTime()-new Date(a.generatedAt).getTime()).map(c => {
                                    const usedByUser = users.find(u => u.id === c.usedBy);
                                    const ownerUser = users.find(u => u.id === c.ownerId);
                                    return (
                                    <tr key={c.id} className="hover:bg-gray-50">
                                        <td className="p-4 font-mono font-bold text-indigo-600 flex items-center">{c.code} <CopyButton text={c.code} /></td>
                                        <td className="p-4 font-bold text-gray-700">₱{(c.amount || 0).toLocaleString()}</td>
                                        <td className="p-4"><Badge color={c.status==='UNUSED'?'green':'gray'}>{c.status}</Badge></td>
                                        <td className="p-4 font-bold text-xs text-gray-500">{c.createdBy}</td>
                                        <td className="p-4 text-xs font-bold text-blue-600">{ownerUser ? `@${ownerUser.username}` : c.ownerId ? c.ownerId : 'System (Unassigned)'}</td>
                                        <td className="p-4 text-xs font-bold text-orange-600">{c.status === 'USED' ? (usedByUser ? `@${usedByUser.username}` : c.usedBy) : '-'}</td>
                                        <td className="p-4 text-xs text-gray-500">
                                            <div className="font-bold text-gray-600">Gen: {new Date(c.generatedAt).toLocaleDateString()}</div>
                                            {c.usedAt && <div className="text-orange-500 font-bold">Used: {new Date(c.usedAt).toLocaleDateString()}</div>}
                                        </td>
                                    </tr>
                                )})}
                                {activationCodes.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-500 italic">No codes generated yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export const AdminProductsModule: React.FC = () => {
    const { products, addProduct, updateProduct, deleteProduct, adjustStock, inventoryLogs, confirmAction } = useApp();
    const [view, setView] = useState<'LIST' | 'REPORTS'>('LIST');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isStockModalOpen, setIsStockModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [formData, setFormData] = useState<Partial<Product>>({ name: '', price: 0, memberPrice: 0, pv: 0, rewardPoints: 0, stock: 0, reorderLevel: 5, category: 'General' });
    const [stockForm, setStockForm] = useState({ productId: '', type: 'STOCK_IN' as 'STOCK_IN' | 'STOCK_OUT', quantity: 0, reason: '' });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingProduct) updateProduct(editingProduct.id, formData);
        else addProduct(formData);
        setIsModalOpen(false);
        setEditingProduct(null);
        setFormData({ name: '', price: 0, memberPrice: 0, pv: 0, rewardPoints: 0, stock: 0, reorderLevel: 5, category: 'General' });
    };

    const handleStockUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (stockForm.productId && stockForm.quantity > 0) {
            adjustStock(stockForm.productId, stockForm.quantity, stockForm.type, stockForm.reason || 'Manual Adjustment');
            setIsStockModalOpen(false);
            setStockForm({ productId: '', type: 'STOCK_IN', quantity: 0, reason: '' });
            alert("Stock Updated Successfully!");
        } else alert("Please select a product and enter a valid quantity.");
    };

    const openEdit = (p: Product) => {
        setEditingProduct(p);
        setFormData(p);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if(await confirmAction()) {
            deleteProduct(id);
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 gap-4">
                <div className="flex gap-4">
                    <button onClick={() => setView('LIST')} className={`font-bold flex items-center gap-2 px-4 py-2 rounded-lg transition ${view === 'LIST' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <Package size={20}/> Product Management
                    </button>
                    <button onClick={() => setView('REPORTS')} className={`font-bold flex items-center gap-2 px-4 py-2 rounded-lg transition ${view === 'REPORTS' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <FileText size={20}/> Product Reports
                    </button>
                </div>
                
                {view === 'LIST' && (
                    <div className="flex gap-2">
                        <button onClick={() => setIsStockModalOpen(true)} className="bg-orange-100 text-orange-700 px-4 py-2 rounded-lg hover:bg-orange-200 flex items-center gap-2 text-sm font-bold transition">
                            <RefreshCw size={18}/> Update Stock
                        </button>
                        <button onClick={() => { setEditingProduct(null); setFormData({ name: '', price: 0, memberPrice: 0, pv: 0, rewardPoints: 0, stock: 0, reorderLevel: 5, category: 'General' }); setIsModalOpen(true); }} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2 text-sm font-bold shadow-md transform hover:scale-105 transition">
                            <PlusCircle size={18}/> Add Product
                        </button>
                    </div>
                )}
            </div>

            {view === 'LIST' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-xs">
                                <tr>
                                    <th className="p-4">Product Name</th>
                                    <th className="p-4">Category</th>
                                    <th className="p-4">Price</th>
                                    <th className="p-4">Member Price</th>
                                    <th className="p-4">PV / Pts</th>
                                    <th className="p-4">Stock</th>
                                    <th className="p-4">Re-order Lvl</th>
                                    <th className="p-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {products.map(p => {
                                    const stock = Number(p.stock || 0);
                                    const level = Number(p.reorderLevel ?? 5);
                                    return (
                                    <tr key={p.id} className="hover:bg-gray-50 transition">
                                        <td className="p-4 font-bold text-gray-700">{p.name}</td>
                                        <td className="p-4"><Badge color="blue">{p.category}</Badge></td>
                                        <td className="p-4">₱{(p.price || 0).toLocaleString()}</td>
                                        <td className="p-4 text-indigo-600 font-bold">₱{(p.memberPrice || 0).toLocaleString()}</td>
                                        <td className="p-4 text-xs">
                                            <div className="text-purple-600 font-bold">{p.pv} PV</div>
                                            <div className="text-orange-600">{p.rewardPoints} Pts</div>
                                        </td>
                                        <td className="p-4">
                                            <Badge color={stock <= level ? 'red' : 'green'}>{stock} units</Badge>
                                        </td>
                                        <td className="p-4 text-gray-500">{level}</td>
                                        <td className="p-4 flex justify-center gap-2">
                                            <button onClick={() => openEdit(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit size={16}/></button>
                                            <button onClick={() => handleDelete(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                                        </td>
                                    </tr>
                                )})}
                                {products.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-gray-400 italic">No products found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {view === 'REPORTS' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-700">Stock Movement History</h3>
                        <div className="text-xs text-gray-500">Total Records: {inventoryLogs.length}</div>
                    </div>
                    <div className="overflow-x-auto max-h-[600px] custom-scrollbar">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-xs sticky top-0">
                                <tr>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Product</th>
                                    <th className="p-4">Type</th>
                                    <th className="p-4 text-right">Qty</th>
                                    <th className="p-4 text-right">New Stock</th>
                                    <th className="p-4">Reason / Description</th>
                                    <th className="p-4">By</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {inventoryLogs.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(log => (
                                    <tr key={log.id} className="hover:bg-gray-50 transition">
                                        <td className="p-4 text-gray-500 text-xs whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                                        <td className="p-4 font-bold text-gray-700">{log.productName}</td>
                                        <td className="p-4">
                                            <Badge color={log.type === 'STOCK_IN' ? 'green' : log.type === 'STOCK_OUT' || log.type === 'SOLD' ? 'red' : 'blue'}>
                                                {log.type}
                                            </Badge>
                                        </td>
                                        <td className={`p-4 text-right font-bold ${log.type === 'STOCK_IN' ? 'text-green-600' : 'text-red-600'}`}>
                                            {log.type === 'STOCK_IN' ? '+' : '-'}{log.quantity}
                                        </td>
                                        <td className="p-4 text-right font-bold text-gray-800">{log.newStock}</td>
                                        <td className="p-4 text-gray-600 text-xs">{log.reason}</td>
                                        <td className="p-4 text-xs text-indigo-600 font-bold uppercase">{log.performedBy}</td>
                                    </tr>
                                ))}
                                {inventoryLogs.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-400 italic">No movement history found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-xl font-bold mb-4">{editingProduct ? 'Edit Product' : 'New Product'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Product Name</label><input className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-indigo-500" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}/></div>
                            <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category</label><input className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Health" required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}/></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">SRP</label><input type="number" className="w-full border p-2 rounded" required value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})}/></div>
                                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Member Price</label><input type="number" className="w-full border p-2 rounded" required value={formData.memberPrice} onChange={e => setFormData({...formData, memberPrice: Number(e.target.value)})}/></div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">PV</label><input type="number" className="w-full border p-2 rounded" required value={formData.pv} onChange={e => setFormData({...formData, pv: Number(e.target.value)})}/></div>
                                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reward Pts</label><input type="number" className="w-full border p-2 rounded" required value={formData.rewardPoints} onChange={e => setFormData({...formData, rewardPoints: Number(e.target.value)})}/></div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Stock</label><input type="number" className="w-full border p-2 rounded" required value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})}/></div>
                                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Re-order Lvl</label><input type="number" className="w-full border p-2 rounded" required value={formData.reorderLevel} onChange={e => setFormData({...formData, reorderLevel: Number(e.target.value)})}/></div>
                            </div>
                            <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Image URL</label><input className="w-full border p-2 rounded" value={formData.image || ''} onChange={e => setFormData({...formData, image: e.target.value})}/></div>
                            <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Description</label><textarea className="w-full border p-2 rounded h-24" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})}/></div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-bold hover:bg-gray-200">Cancel</button>
                                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700">Save Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isStockModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><RefreshCw size={20} className="text-orange-600"/> Update Inventory Stock</h3>
                        <form onSubmit={handleStockUpdate} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Product</label>
                                <select className="w-full border p-3 rounded-lg bg-gray-50 outline-none focus:ring-2 focus:ring-orange-500" required value={stockForm.productId} onChange={e => setStockForm({...stockForm, productId: e.target.value})}>
                                    <option value="">-- Choose Product --</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Current: {p.stock})</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Action</label>
                                    <select className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 font-bold" value={stockForm.type} onChange={e => setStockForm({...stockForm, type: e.target.value as any})}>
                                        <option value="STOCK_IN">Stock In (+)</option>
                                        <option value="STOCK_OUT">Stock Out (-)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quantity</label>
                                    <input type="number" min="1" className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 font-bold text-lg" required value={stockForm.quantity || ''} onChange={e => setStockForm({...stockForm, quantity: Number(e.target.value)})}/>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reason / Description</label>
                                <textarea className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-orange-500" rows={3} placeholder="e.g. New shipment arrived..." value={stockForm.reason} onChange={e => setStockForm({...stockForm, reason: e.target.value})}/>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsStockModalOpen(false)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200">Cancel</button>
                                <button type="submit" className={`flex-1 text-white py-3 rounded-xl font-bold shadow-lg transition ${stockForm.type === 'STOCK_IN' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
                                    {stockForm.type === 'STOCK_IN' ? 'Add Stock' : 'Deduct Stock'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export const AdminTasksModule: React.FC = () => {
    const { socialTasks, addSocialTask, deleteSocialTask, taskSubmissions, processTaskSubmission, confirmAction } = useApp();
    const [newTask, setNewTask] = useState<Partial<SocialTask>>({});
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');

    const filteredSubmissions = useMemo(() => {
        if (statusFilter === 'ALL') return taskSubmissions;
        return taskSubmissions.filter(s => s.status === statusFilter);
    }, [taskSubmissions, statusFilter]);

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold mb-4">Manage Tasks</h3>
                <div className="flex flex-col md:flex-row gap-2 mb-4">
                    <input className="border p-2 rounded flex-1" placeholder="Description" value={newTask.description || ''} onChange={e => setNewTask({...newTask, description: e.target.value})}/>
                    <input className="border p-2 rounded flex-1" placeholder="Task Link (URL)" value={newTask.link || ''} onChange={e => setNewTask({...newTask, link: e.target.value})}/>
                    <input className="border p-2 rounded w-24" placeholder="Points" type="number" value={newTask.rewardPoints || ''} onChange={e => setNewTask({...newTask, rewardPoints: Number(e.target.value)})}/>
                    <select className="border p-2 rounded" value={newTask.platform || 'FACEBOOK'} onChange={e => setNewTask({...newTask, platform: e.target.value as any})}>
                        <option value="FACEBOOK">Facebook</option>
                        <option value="YOUTUBE">YouTube</option>
                        <option value="TIKTOK">TikTok</option>
                        <option value="INSTAGRAM">Instagram</option>
                    </select>
                    <button onClick={() => { if(newTask.description && newTask.link) { addSocialTask(newTask as any); setNewTask({}); }}} className="bg-indigo-600 text-white px-4 rounded font-bold">Add</button>
                </div>
                <div className="space-y-2">
                    {socialTasks.map(t => (
                        <div key={t.id} className="flex justify-between items-center border-b pb-2">
                            <div>
                                <span className="font-bold">[{t.platform}]</span> {t.description} <span className="text-xs text-gray-500">({t.rewardPoints} pts)</span>
                                {t.link && <div className="text-xs text-blue-500 truncate max-w-md"><a href={t.link} target="_blank" rel="noopener noreferrer" className="hover:underline">{t.link}</a></div>}
                            </div>
                            <button onClick={async () => { if(await confirmAction()) deleteSocialTask(t.id); }} className="text-red-600 text-xs flex items-center gap-1 hover:text-red-800"><Trash2 size={12}/> Delete</button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold">Task Submissions History</h3>
                    <div className="flex gap-2">
                         {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
                             <button key={f} onClick={() => setStatusFilter(f as any)} className={`px-3 py-1 rounded text-xs font-bold ${statusFilter === f ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-100 text-gray-500'}`}>{f}</button>
                         ))}
                    </div>
                </div>
                
                <div className="space-y-4">
                    {filteredSubmissions.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(s => (
                        <div key={s.id} className="border-b pb-4 mb-4 flex justify-between items-start last:border-0 last:mb-0">
                            <div>
                                <div className="font-bold">{s.description} <Badge color={s.status === 'APPROVED' ? 'green' : s.status === 'REJECTED' ? 'red' : 'yellow'}>{s.status}</Badge></div>
                                <div className="text-sm text-gray-500">User: {s.username} | Plat: {s.platform} | Points: {s.rewardPoints}</div>
                                <div className="text-xs text-gray-400 mb-1">{new Date(s.createdAt).toLocaleString()}</div>
                                <a href={s.proofUrl} target="_blank" className="text-blue-600 text-xs underline flex items-center gap-1"><ExternalLink size={12}/> View Proof</a>
                            </div>
                            {s.status === 'PENDING' && (
                                <div className="flex gap-2">
                                    <button onClick={async () => { if(await confirmAction("Approve this task submission?")) processTaskSubmission(s.id, true); }} className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition">Approve</button>
                                    <button onClick={async () => { if(await confirmAction("Are you sure you want to reject this submission?")) { const reason = prompt("Rejection reason (optional):"); if (reason !== null) processTaskSubmission(s.id, false, reason); } }} className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition">Reject</button>
                                </div>
                            )}
                        </div>
                    ))}
                    {filteredSubmissions.length === 0 && <p className="text-gray-500 italic text-center py-6">No {statusFilter.toLowerCase()} submissions found.</p>}
                </div>
            </div>
        </div>
    );
};

export const AdminRankSettingsModule: React.FC = () => {
    const { settings, addRank, deleteRank, confirmAction } = useApp();
    const [newRank, setNewRank] = useState<Partial<RankSetting>>({});

    const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if(e.target.files?.[0]) {
            const reader = new FileReader();
            reader.onloadend = () => setNewRank({...newRank, badgeIcon: reader.result as string});
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold mb-4">Rank Configuration</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 items-end">
                    <div className="lg:col-span-2">
                        <label className="text-xs font-bold text-gray-500">Rank Name</label>
                        <input className="w-full border p-2 rounded" placeholder="e.g. Diamond" value={newRank.name || ''} onChange={e => setNewRank({...newRank, name: e.target.value})}/>
                    </div>
                    <div>
                         <label className="text-xs font-bold text-gray-500">Icon Badge</label>
                         <div className="flex items-center gap-2">
                             {newRank.badgeIcon && newRank.badgeIcon.startsWith('data:') ? <img src={newRank.badgeIcon} className="w-8 h-8 object-contain"/> : null}
                             <label className="cursor-pointer bg-gray-100 text-xs px-2 py-2 rounded hover:bg-gray-200 block text-center flex-1">
                                 Upload <input type="file" className="hidden" accept="image/*" onChange={handleIconUpload}/>
                             </label>
                         </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500">Req Directs</label>
                        <input type="number" className="w-full border p-2 rounded" placeholder="0" value={newRank.requiredDirects || ''} onChange={e => setNewRank({...newRank, requiredDirects: Number(e.target.value)})}/>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500">Req Indirects</label>
                        <input type="number" className="w-full border p-2 rounded" placeholder="0" value={newRank.requiredIndirects || ''} onChange={e => setNewRank({...newRank, requiredIndirects: Number(e.target.value)})}/>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500">Req Total Self Purchase (₱)</label>
                        <input type="number" className="w-full border p-2 rounded" placeholder="0" value={newRank.requiredPersonalSales || ''} onChange={e => setNewRank({...newRank, requiredPersonalSales: Number(e.target.value)})}/>
                    </div>
                    <div className="lg:col-span-2 flex items-center justify-between border p-2 rounded bg-indigo-50">
                        <label className="text-sm font-bold text-indigo-900 cursor-pointer flex-1 flex items-center gap-2">
                            <input type="checkbox" className="accent-indigo-600 w-5 h-5" checked={newRank.upgradeToManager || false} onChange={e => setNewRank({...newRank, upgradeToManager: e.target.checked})}/>
                            Upgrade Role to Manager?
                        </label>
                        <button onClick={() => { if(newRank.name) { addRank(newRank as any); setNewRank({}); }}} className="bg-indigo-600 text-white px-4 py-2 rounded font-bold h-10">Add Rank</button>
                    </div>
                </div>
                
                <div className="space-y-3 mt-8">
                    <h4 className="font-bold text-gray-700">Active Ranks</h4>
                    {settings.ranks.map(r => (
                        <div key={r.id} className="flex justify-between items-center border p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition shadow-sm">
                             <div className="flex items-center gap-4">
                                 {r.badgeIcon && r.badgeIcon.startsWith('data:') ? <img src={r.badgeIcon} className="w-10 h-10 object-contain drop-shadow-sm"/> : <Award className="text-purple-600" size={32}/>}
                                 <div>
                                    <div className="font-bold text-indigo-900 text-lg flex items-center gap-2">
                                        {r.name} 
                                        {r.upgradeToManager && <Badge color="purple">Manager Role</Badge>}
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1 text-xs text-gray-600 mt-1">
                                        <span><strong className="text-gray-800">{r.requiredDirects}</strong> Directs</span>
                                        <span><strong className="text-gray-800">{r.requiredIndirects || 0}</strong> Indirects</span>
                                        <span><strong className="text-gray-800">₱{(r.requiredPersonalSales || 0).toLocaleString()}</strong> Self Purch.</span>
                                    </div>
                                 </div>
                             </div>
                             <button onClick={async () => { if(await confirmAction()) deleteRank(r.id); }} className="text-red-600 bg-white p-2 rounded-full shadow-sm hover:bg-red-50 transition"><Trash2 size={18}/></button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const AdminLiveStudioSettingsModule: React.FC = () => {
    const { settings, updateSettings } = useApp();
    const [videoUrl, setVideoUrl] = useState(settings.liveStudioVideoUrl || '');
    const [announcement, setAnnouncement] = useState(settings.liveStudioAnnouncement || '');
    
    const [wteEnabled, setWteEnabled] = useState(settings.watchToEarnEnabled || false);
    const [wtePts, setWtePts] = useState(settings.watchToEarnPoints || 10);
    const [wteInterval, setWteInterval] = useState(settings.watchToEarnInterval || 5);
    const [wteIntervalType, setWteIntervalType] = useState<'MINUTES'|'HOURS'>(settings.watchToEarnIntervalType || 'MINUTES');

    const save = () => {
        updateSettings({ 
            liveStudioVideoUrl: videoUrl, 
            liveStudioAnnouncement: announcement,
            watchToEarnEnabled: wteEnabled,
            watchToEarnPoints: wtePts,
            watchToEarnInterval: wteInterval,
            watchToEarnIntervalType: wteIntervalType
        });
        alert("Live Studio Settings Saved!");
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-xl mb-4 flex items-center gap-2 text-indigo-900"><Video/> Live Studio Settings</h3>
                <div className="space-y-6">
                    <div>
                        <label className="font-bold text-sm text-gray-700 block mb-1">YouTube Live / Recorded Video URL</label>
                        <input className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" placeholder="https://www.youtube.com/watch?v=..." value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
                        <p className="text-xs text-gray-500 mt-1">This video will auto-play in the member's Live Studio view.</p>
                    </div>
                    <div>
                        <label className="font-bold text-sm text-gray-700 block mb-1">Pinned Chat Announcement</label>
                        <textarea className="w-full border p-3 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Important announcement..." value={announcement} onChange={e => setAnnouncement(e.target.value)} />
                        <p className="text-xs text-gray-500 mt-1">This will stay at the top of the Live Studio Community Chat as a scrolling Marquee.</p>
                    </div>
                    
                    <div className={`p-5 rounded-xl border transition-all ${wteEnabled ? 'bg-orange-50 border-orange-200' : 'bg-gray-50 border-gray-200'}`}>
                        <div className="flex items-center justify-between mb-4 border-b pb-2 border-black/5">
                            <h4 className={`font-bold flex items-center gap-2 ${wteEnabled ? 'text-orange-800' : 'text-gray-500'}`}><Star size={18}/> Watch-To-Earn System</h4>
                            <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-1 rounded-full shadow-sm">
                                <input type="checkbox" className="accent-orange-600 w-4 h-4" checked={wteEnabled} onChange={e => setWteEnabled(e.target.checked)}/>
                                <span className="font-bold text-sm text-gray-700">{wteEnabled ? 'Enabled' : 'Disabled'}</span>
                            </label>
                        </div>
                        
                        <div className={`grid md:grid-cols-3 gap-4 ${!wteEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Points to Reward</label>
                                <input type="number" className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 font-bold" value={wtePts} onChange={e => setWtePts(Number(e.target.value))}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Interval Duration</label>
                                <input type="number" className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 font-bold" value={wteInterval} onChange={e => setWteInterval(Number(e.target.value))}/>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Interval Type</label>
                                <select className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-orange-500 font-bold" value={wteIntervalType} onChange={e => setWteIntervalType(e.target.value as any)}>
                                    <option value="MINUTES">Minutes</option>
                                    <option value="HOURS">Hours</option>
                                </select>
                            </div>
                        </div>
                        <p className={`text-xs mt-3 font-medium ${wteEnabled ? 'text-orange-700' : 'text-gray-500'}`}>
                            Users watching the Live Studio will earn exactly <strong className="text-lg">{wtePts}</strong> points every <strong>{wteInterval} {wteIntervalType.toLowerCase()}</strong> automatically.
                        </p>
                    </div>

                    <button onClick={save} className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md">Save Settings</button>
                </div>
            </div>
        </div>
    );
};

export const AdminEffectShopSettingsModule: React.FC = () => {
    const { settings, updateSettings, confirmAction } = useApp();
    const [effects, setEffects] = useState<ChatEffectSetting[]>(settings.chatEffects || []);
    
    const [newEffect, setNewEffect] = useState<Partial<ChatEffectSetting>>({
        className: 'animate-pulse',
        style: {},
        price: 10,
        durationDays: 30
    });
    const [customStyle, setCustomStyle] = useState('{"color": "#ff0000"}');

    const handleAddEffect = () => {
        if (!newEffect.name || !newEffect.price) return alert("Please provide a name and price.");
        try {
            const parsedStyle = JSON.parse(customStyle);
            const effect: ChatEffectSetting = {
                id: `effect_${Date.now()}`,
                name: newEffect.name,
                className: newEffect.className || '',
                style: parsedStyle,
                price: Number(newEffect.price),
                durationDays: Number(newEffect.durationDays || 30)
            };
            const updated = [...effects, effect];
            setEffects(updated);
            updateSettings({ chatEffects: updated });
            setNewEffect({ className: 'animate-pulse', price: 10, durationDays: 30, name: '' });
        } catch (e) {
            alert("Invalid JSON format for CSS Styles.");
        }
    };

    const handleDelete = async (id: string) => {
        if (await confirmAction()) {
            const updated = effects.filter(e => e.id !== id);
            setEffects(updated);
            updateSettings({ chatEffects: updated });
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in">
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
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-xl mb-4 flex items-center gap-2 text-indigo-900"><Sparkles/> Effect Shop Settings</h3>
                
                <div className="grid md:grid-cols-2 gap-6 mb-8 bg-gray-50 p-6 rounded-xl border border-gray-200">
                    <div className="space-y-3">
                        <h4 className="font-bold text-sm uppercase text-gray-500">Create New Effect</h4>
                        <div><label className="text-xs font-bold text-gray-500">Effect Name</label><input className="w-full border p-2 rounded" placeholder="e.g. Golden Aura" value={newEffect.name || ''} onChange={e => setNewEffect({...newEffect, name: e.target.value})}/></div>
                        <div className="grid grid-cols-2 gap-2">
                            <div><label className="text-xs font-bold text-gray-500">Price (Points)</label><input type="number" className="w-full border p-2 rounded" value={newEffect.price} onChange={e => setNewEffect({...newEffect, price: Number(e.target.value)})}/></div>
                            <div><label className="text-xs font-bold text-gray-500">Duration (Days)</label><input type="number" className="w-full border p-2 rounded" value={newEffect.durationDays} onChange={e => setNewEffect({...newEffect, durationDays: Number(e.target.value)})}/></div>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-end">
                            <label className="text-xs font-bold text-gray-500">CSS Styles (JSON format)</label>
                            <span className="text-[10px] text-gray-400">React CSS-in-JS syntax</span>
                        </div>
                        <textarea className="w-full border p-2 rounded font-mono text-xs h-20" value={customStyle} onChange={e => setCustomStyle(e.target.value)} />
                        <div><label className="text-xs font-bold text-gray-500">Tailwind/Custom Class (Optional)</label><input className="w-full border p-2 rounded text-xs" placeholder="animate-bounce" value={newEffect.className || ''} onChange={e => setNewEffect({...newEffect, className: e.target.value})}/></div>
                        <button onClick={handleAddEffect} className="w-full bg-indigo-600 text-white py-2 rounded font-bold hover:bg-indigo-700">Add Effect</button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {effects.map(e => (
                        <div key={e.id} className="border-2 p-4 rounded-xl relative group bg-white hover:border-indigo-300 transition shadow-sm flex flex-col justify-between">
                            <button onClick={() => handleDelete(e.id)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 p-1 bg-gray-100 rounded-full z-10"><Trash2 size={14}/></button>
                            <div className="h-16 flex items-center justify-center bg-gray-100 rounded-lg mb-4 overflow-hidden px-2 mt-2">
                                <span className={`text-lg font-bold ${e.className || ''}`} style={e.style}>{e.name}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm font-bold text-gray-700 border-t pt-2 mt-auto">
                                <span className="text-indigo-600">{e.price} Pts</span>
                                <span className="text-gray-400 font-medium text-xs bg-gray-100 px-2 py-0.5 rounded">{e.durationDays} Days</span>
                            </div>
                        </div>
                    ))}
                    {effects.length === 0 && <div className="col-span-full text-center text-gray-400 italic py-8">No effects in shop. Add one above!</div>}
                </div>
            </div>
        </div>
    );
};