import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../services/AppContext';
import { User, OrderStatus } from '../types';
import { Badge, CountdownDisplay } from './SharedUI';
import { getGtrPayUrl } from '../services/AppContext';
import { 
    CheckCircle, Clock, XCircle, Users, ShoppingCart, 
    Truck, Copy, CreditCard, ExternalLink, Eye, X, 
    AlertCircle, Lock, History, ChevronRight, Layout, 
    Star, Award, ShoppingBag, MapPin, Network, Heart, ChevronLeft, ShieldCheck, Coins
} from 'lucide-react';

export const ManagerDashboardPreview: React.FC<{ targetUser: User, onClose: () => void }> = ({ targetUser, onClose }) => {
    const { settings, orders, users, codeRequests, deposits, withdrawals, pointTransactions, pvHistory, walletHistory, taskSubmissions, testimonies } = useApp();

    const [mbTab, setMbTab] = useState<'LIST' | 'CLAIMED'>('LIST');
    const [tick, setTick] = useState(0); 

    const activeDirects = users.filter(u => u.sponsorId === targetUser.id && u.status === 'ACTIVE').length;
    const activeIndirects = users.filter(u => {
        const sponsor = users.find(s => s.id === u.sponsorId);
        return sponsor && sponsor.sponsorId === targetUser.id && u.status === 'ACTIVE';
    }).length;

    const personalSales = orders.filter(o => o.userId === targetUser.id && o.status !== 'PENDING' && o.status !== 'REJECTED').reduce((a, b) => a + b.totalAmount, 0);

    const getAllDownlines = (uid: string): User[] => {
        const dirs = users.filter(u => u.sponsorId === uid);
        let all = [...dirs];
        dirs.forEach(d => { all = [...all, ...getAllDownlines(d.id)]; });
        return all;
    };
    const downlineIds = getAllDownlines(targetUser.id).map(d => d.id);
    const groupSales = personalSales + orders.filter(o => downlineIds.includes(o.userId) && o.status !== 'PENDING' && o.status !== 'REJECTED').reduce((a, b) => a + b.totalAmount, 0);

    const downlineDirects = users.filter(u => u.sponsorId === targetUser.id);
    const downlineIndirects = users.filter(u => {
        const sponsor = users.find(s => s.id === u.sponsorId);
        return sponsor && sponsor.sponsorId === targetUser.id;
    });
    
    const totalWithdrawals = withdrawals.filter(w => w.userId === targetUser.id && w.status === 'APPROVED').reduce((a,b) => a + b.amount, 0);
    
    const totalConvertedPoints = pointTransactions
        .filter(p => p.userId === targetUser.id && p.type === 'CONVERTED')
        .reduce((a,b) => a + Math.abs(b.amount || 0), 0); 
        
    const totalConvertedCash = walletHistory
        .filter(w => w.userId === targetUser.id && w.type === 'CONVERTED')
        .reduce((a,b) => a + (b.amount || 0), 0); 

    const pendingDirects = users.filter(u => u.sponsorId === targetUser.id && u.status === 'PENDING').length;
    const pendingIndirects = users.filter(u => { 
        const sponsor = users.find(s => s.id === u.sponsorId); 
        return sponsor && sponsor.sponsorId === targetUser.id && u.status === 'PENDING'; 
    }).length;
    
    const rankIcon = settings.ranks.find(r => r.name === targetUser.rank)?.badgeIcon;

    const totalPendingBuyCodes = codeRequests.filter(r => r.userId === targetUser.id && r.status === 'PENDING').reduce((a,b) => a + b.quantity, 0); 
    const totalPendingDeposit = deposits.filter(d => d.userId === targetUser.id && d.status === 'PENDING').reduce((a,b) => a + b.amount, 0);
    const totalPendingWithdrawal = withdrawals.filter(w => w.userId === targetUser.id && w.status === 'PENDING').reduce((a,b) => a + b.amount, 0);
    
    const myAllOrders = orders.filter(o => o.userId === targetUser.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const pvPercent = Math.min(100, (targetUser.currentMonthPv / settings.monthlyPvRequirement) * 100);
    const isPvMet = targetUser.currentMonthPv >= settings.monthlyPvRequirement;
    
    const history = useMemo(() => {
        let list: any[] = [];
        const uid = targetUser.id;

        list = list.concat(pvHistory.filter(p => p.userId === uid).map(p => ({ ...p, type: 'PV_EARN', status: 'COMPLETED' })));
        list = list.concat(walletHistory.filter(w => w.userId === uid && w.type !== 'WITHDRAWAL' && w.type !== 'DEPOSIT').map(w => {
            let displayType = w.type;
            const descLower = w.description?.toLowerCase() || '';

            if (w.type === 'REFERRAL_BONUS' || w.type === 'DOWNLINE_BONUS' || w.type === 'PRODUCT_BONUS') {
                if (descLower.includes('self')) { displayType = 'SELF_PRODUCT_BONUS'; } 
                else if (descLower.includes('level 1') || descLower.includes('direct')) { displayType = 'PRODUCT_BONUS LEVEL 1'; } 
                else { displayType = 'PRODUCT_BONUS INDIRECT'; }
            }
            return { ...w, type: displayType, status: 'COMPLETED' };
        })); 

        list = list.concat(pointTransactions.filter(p => p.userId === uid).map(p => ({ ...p, type: p.type === 'EARNED' ? 'POINTS_EARNED' : p.type || 'POINT', status: 'COMPLETED' })));
        list = list.concat(codeRequests.filter(c => c.userId === uid).map(c => ({ id: c.id, userId: c.userId, amount: -c.amount, type: `CODE_REQ_${c.method}`, description: `Code Request: ${c.quantity} codes via ${c.method}`, status: c.status, createdAt: c.createdAt })));
        list = list.concat(deposits.filter(d => d.userId === uid).map(d => ({ ...d, type: 'DEPOSIT', description: `Deposit via ${d.method}`, status: d.status })));
        list = list.concat(withdrawals.filter(w => w.userId === uid).map(w => ({ ...w, type: 'WITHDRAWAL', description: `Withdrawal via ${w.method}`, status: w.status, amount: -w.amount })));
        list = list.concat(taskSubmissions.filter(t => t.userId === uid && t.status === 'REJECTED').map(t => ({ ...t, type: 'TASK_REJECTED', amount: 0, description: `Task Rejected: ${t.description}`, createdAt: t.createdAt })));
        list = list.concat(testimonies.filter(t => t.userId === uid && t.status === 'REJECTED').map(t => ({ id: t.id, userId: t.userId, amount: 0, type: 'TESTIMONY_REJECTED', description: 'Testimony Rejected', status: 'REJECTED', createdAt: t.createdAt })));
        list = list.concat(orders.filter(o => o.userId === uid).map(o => ({ id: o.id, userId: o.userId, amount: -o.totalAmount, type: o.paymentMethod === 'WALLET' ? 'ORDER_WALLET' : `ORDER_${o.paymentMethod}`, description: `Order #${o.id.slice(-6).toUpperCase()} (${o.items?.length || 0} items)`, status: o.status, createdAt: o.createdAt })));
        
        return list.filter(item => item && item.createdAt).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [pvHistory, walletHistory, pointTransactions, deposits, withdrawals, taskSubmissions, codeRequests, testimonies, orders, targetUser.id]);

    const managerBonuses = useMemo(() => {
        const rawBonuses = settings?.managerBonuses || [];
        return rawBonuses.filter((b: any) => {
            const amt = b.rewardAmount || b.amount || 0;
            if (amt === 5000 && (!b.title || b.title === 'Manager Bonus')) return false; 
            return true;
        }).map((bonus: any) => {
            const reqDir = Number(bonus.requiredDirectsActive || 0);
            const reqInd = Number(bonus.requiredIndirectsActive || 0);
            const reqPers = Number(bonus.requiredPersonalSales || 0);
            const reqGrp = Number(bonus.requiredGroupSales || 0);

            const meetsDir = reqDir <= 0 || activeDirects >= reqDir;
            const meetsInd = reqInd <= 0 || activeIndirects >= reqInd;
            const meetsPers = reqPers <= 0 || personalSales >= reqPers;
            const meetsGrp = reqGrp <= 0 || groupSales >= reqGrp;

            const hasReceived = targetUser.receivedManagerBonusIds?.includes(bonus.id);
            const lockedRecord = targetUser.lockedBalances?.find(lb => lb.id.includes(`lock_mb_${bonus.id}`) || lb.description.includes(bonus.name || bonus.title));
            
            const isCurrentlyLocked = !!lockedRecord;

            const enableLock = bonus.enableLockIn || bonus.enableReleaseCountdown || bonus.releaseLockInEnabled;
            const lockType = bonus.lockDurationType || bonus.releaseCountdownType || bonus.lockType;
            const lockDays = Number(bonus.lockDurationDays || bonus.releaseCountdownDays || 30);
            const lockDateStr = bonus.lockEndDate || bonus.releaseCountdownDate || bonus.targetDate;

            let uiTargetDate = lockedRecord?.unlockDate;

            if (!uiTargetDate && enableLock) {
                 let d = new Date();
                 if (lockType && String(lockType).toUpperCase().includes('DATE') && lockDateStr) {
                     d = new Date(lockDateStr);
                 } else {
                     d.setDate(d.getDate() + lockDays);
                 }
                 uiTargetDate = d.toISOString();
            }

            const isAchieved = hasReceived || (meetsDir && meetsInd && meetsPers && meetsGrp);

            return { 
                ...bonus, 
                isAchieved, 
                hasReceived, 
                isCurrentlyLocked, 
                targetDate: uiTargetDate, 
                lockedRecordId: lockedRecord?.id, 
                reqDir, reqInd, reqPers, reqGrp,
                enableLock 
            };
        });
    }, [settings.managerBonuses, activeDirects, activeIndirects, personalSales, groupSales, targetUser.receivedManagerBonusIds, targetUser.lockedBalances, tick]);

    const showManagerCard = targetUser.role === 'MANAGER' && managerBonuses.length > 0;

    return (
        <div className="fixed inset-0 bg-black/60 z-[999999] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in overflow-y-auto">
            <div className="bg-gray-100 rounded-2xl w-full max-w-6xl shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div className="sticky top-0 bg-white p-4 border-b flex justify-between items-center z-10 shadow-sm">
                    <h3 className="font-bold text-lg flex items-center gap-2 text-indigo-900"><Layout size={20}/> Member Dashboard Preview: {targetUser.username}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><X size={20}/></button>
                </div>
                <div className="p-6 space-y-8">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{targetUser.fullName}</h2>
                                <div className="flex items-center gap-2 text-gray-500 mt-1">
                                    Rank: <span className="font-bold text-indigo-600 uppercase">{targetUser.rank}</span>
                                    {rankIcon && <img src={rankIcon} className="w-6 h-6 object-contain" alt="rank" />}
                                    | Status: <Badge color={targetUser.status==='ACTIVE'?'green':'yellow'}>{targetUser.status}</Badge>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="text-right">
                                    <div className="text-sm font-bold text-gray-500 uppercase">Monthly PV</div>
                                    <div className={`text-2xl font-bold ${isPvMet ? 'text-green-600' : 'text-orange-500'}`}>{targetUser.currentMonthPv} / {settings.monthlyPvRequirement}</div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="relative pt-1">
                            <div className="flex mb-2 items-center justify-between">
                                <div><span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-indigo-200">Requirement Progress</span></div>
                                <div className="text-right"><span className="text-xs font-semibold inline-block text-indigo-600">{pvPercent.toFixed(0)}%</span></div>
                            </div>
                            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-100">
                                <div style={{ width: `${pvPercent}%` }} className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${isPvMet ? 'bg-green-50' : 'bg-indigo-500'}`}></div>
                            </div>
                            <div className={`text-xs p-3 rounded-lg border flex items-center gap-2 ${targetUser.status === 'ACTIVE' ? (isPvMet ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200') : 'bg-gray-100 text-gray-500'}`}>
                                {targetUser.status !== 'ACTIVE' ? <Lock size={14}/> : isPvMet ? <CheckCircle size={14}/> : <AlertCircle size={14}/>}
                                {targetUser.status !== 'ACTIVE' ? "Account needs activation to unlock features." : 
                                 isPvMet ? "Requirement Met! Eligible for bonuses and withdrawals this month." : 
                                 "Requirement NOT met. Withdrawals are LOCKED until PV target is reached."}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Wallet Balance</div>
                            <div className="text-3xl font-bold text-gray-800">₱{(targetUser.balances.wallet || 0).toLocaleString()}</div>
                            <div className="mt-3 pt-3 border-t border-dashed border-gray-200 text-xs text-gray-500 space-y-1">
                                <div className="flex justify-between"><span>Product Credits:</span> <span className="font-bold text-green-600">₱{(targetUser.balances.activation || 0).toLocaleString()}</span></div>
                                <div className="flex justify-between"><span>Total Earned:</span> <span className="font-bold text-gray-700">₱{(targetUser.totalEarnings || 0).toLocaleString()}</span></div>
                                <div className="flex justify-between"><span>Total Withdraw:</span> <span className="font-bold text-gray-700">₱{(totalWithdrawals || 0).toLocaleString()}</span></div>
                                <div className="flex justify-between"><span>Frozen Bonuses:</span> <span className="font-bold text-orange-600">₱{(targetUser.balances.frozen || 0).toLocaleString()}</span></div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Points Available</div>
                            <div className="text-3xl font-bold text-purple-600">{(targetUser.balances.points || 0).toLocaleString()}</div>
                                <div className="mt-3 pt-3 border-t border-dashed border-gray-200 text-xs text-gray-500 space-y-1">
                                    <div className="flex justify-between"><span>Total Points Earned:</span> <span className="font-bold text-purple-700">{(targetUser.totalPointsEarned || 0).toLocaleString()}</span></div>
                                    <div className="flex justify-between"><span>Total Points Converted:</span> <span className="font-bold text-purple-700">{(totalConvertedPoints || 0).toLocaleString()}</span></div>
                                </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Referrals</div>
                            <div className="flex justify-between items-end">
                                <div><div className="text-2xl font-bold text-indigo-600">{downlineDirects.length}</div><div className="text-[10px] text-gray-400">Direct</div></div>
                                <div className="text-right"><div className="text-2xl font-bold text-blue-500">{downlineIndirects.length}</div><div className="text-[10px] text-gray-400">Indirect</div></div>
                            </div>
                                <div className="mt-3 pt-3 border-t border-dashed border-gray-200 text-xs text-gray-500 space-y-1">
                                    <div className="flex justify-between"><span>Pending Direct:</span> <span className="font-bold text-gray-700">{pendingDirects}</span></div>
                                    <div className="flex justify-between"><span>Pending Indirect:</span> <span className="font-bold text-gray-700">{pendingIndirects}</span></div>
                                </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pending Actions</div>
                            <div className="space-y-1 text-sm">
                                <div className="flex justify-between"><span>Buy Codes:</span> <span className="font-bold text-blue-600">{totalPendingBuyCodes}</span></div>
                                <div className="flex justify-between"><span>Deposit:</span> <span className="font-bold text-orange-600">₱{(totalPendingDeposit || 0).toLocaleString()}</span></div>
                                <div className="flex justify-between"><span>Withdraw:</span> <span className="font-bold text-red-600">₱{(totalPendingWithdrawal || 0).toLocaleString()}</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {showManagerCard && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 bg-gradient-to-br from-white to-indigo-50/30">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                    <Award className="text-indigo-600" size={18}/> Manager Bonus List
                                </h3>
                            </div>
                            
                            <div className="flex border-b border-gray-200 mb-4">
                                <button onClick={() => setMbTab('LIST')} className={`flex-1 pb-2 text-sm font-bold transition ${mbTab === 'LIST' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>Target List</button>
                                <button onClick={() => setMbTab('CLAIMED')} className={`flex-1 pb-2 text-sm font-bold transition ${mbTab === 'CLAIMED' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>Claimed</button>
                            </div>

                            <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-80 pr-1">
                                {managerBonuses.filter(b => mbTab === 'CLAIMED' ? b.hasReceived : !b.hasReceived).map((bonus: any, idx: number) => {
                                    const displayAmount = bonus.rewardAmount || bonus.amount || 0;
                                    const title = bonus.title || bonus.name || "Manager Bonus";
                                    const now = new Date().getTime();
                                    const unlockTime = bonus.targetDate ? new Date(bonus.targetDate).getTime() : now;
                                    
                                    const isLockActive = (bonus.isCurrentlyLocked || (bonus.isAchieved && bonus.enableLock)) && unlockTime > now;
                                    const canClaim = (bonus.isCurrentlyLocked || bonus.isAchieved) && unlockTime <= now;

                                    return (
                                        <div key={idx} className={`p-4 rounded-xl border shadow-sm transition ${bonus.hasReceived ? 'bg-green-50 border-green-200' : isLockActive ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200 hover:border-indigo-300'}`}>
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex flex-col">
                                                    <span className={`text-sm font-bold ${bonus.hasReceived ? 'text-green-800' : 'text-indigo-900'}`}>{title}</span>
                                                    {displayAmount > 0 && (
                                                        <span className={`text-xs font-bold ${bonus.hasReceived ? 'text-green-600' : 'text-gray-500'}`}>₱{(displayAmount || 0).toLocaleString()} Reward</span>
                                                    )}
                                                </div>
                                                {bonus.hasReceived ? (
                                                    <Badge color="green">Claimed!</Badge>
                                                ) : isLockActive ? (
                                                    <CountdownDisplay targetDate={bonus.targetDate} onExpire={() => setTick(t=>t+1)} />
                                                ) : canClaim ? (
                                                    <button className="bg-indigo-600 text-white px-3 py-1 rounded text-xs font-bold shadow-md cursor-not-allowed opacity-50">
                                                        View Only
                                                    </button>
                                                ) : (
                                                    <Badge color="gray">Locked</Badge>
                                                )}
                                            </div>
                                            {!bonus.hasReceived && !bonus.isCurrentlyLocked && !bonus.isAchieved && (
                                                <div className="space-y-1.5 border-t border-dashed border-gray-200 pt-3">
                                                    {bonus.reqDir > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><Users size={12}/> Directs Active</span> <span className={activeDirects >= bonus.reqDir ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>{activeDirects} / {bonus.reqDir}</span></div>}
                                                    {bonus.reqInd > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><Users size={12}/> Indirects Active</span> <span className={activeIndirects >= bonus.reqInd ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>{activeIndirects} / {bonus.reqInd}</span></div>}
                                                    {bonus.reqPers > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><ShoppingBag size={12}/> Personal Sales</span> <span className={personalSales >= bonus.reqPers ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>₱{(personalSales || 0).toLocaleString()} / ₱{(bonus.reqPers || 0).toLocaleString()}</span></div>}
                                                    {bonus.reqGrp > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><Network size={12}/> Group Sales</span> <span className={groupSales >= bonus.reqGrp ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>₱{(groupSales || 0).toLocaleString()} / ₱{(bonus.reqGrp || 0).toLocaleString()}</span></div>}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                {managerBonuses.filter(b => mbTab === 'CLAIMED' ? b.hasReceived : !b.hasReceived).length === 0 && (
                                    <p className="text-gray-500 italic text-center py-4 text-sm">No records found.</p>
                                )}
                            </div>
                        </div>
                        )}

                        <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${showManagerCard ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-gray-800 flex items-center gap-2"><ShoppingBag size={18}/> Orders List</h3>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4">
                                {myAllOrders.slice(0, 6).map((order) => (
                                    <div key={order.id} className="p-3 border rounded-lg hover:bg-indigo-50 transition cursor-pointer flex justify-between items-center group">
                                        <div className="flex-1 min-w-0 pr-2">
                                            <div className="font-bold text-gray-800 text-xs flex justify-between">
                                                 <span>#{order.id.slice(-6).toUpperCase()}</span>
                                                 <span className="text-xs font-normal text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className="mt-1 space-y-1">
                                                {order.items.slice(0,2).map((item, idx) => (
                                                    <div key={idx} className="text-[10px] text-indigo-700 flex justify-between border-b border-indigo-50 last:border-0 pb-0.5">
                                                        <span className="truncate pr-1">{item.name}</span>
                                                        <span className="font-bold shrink-0">x{item.quantity}</span>
                                                    </div>
                                                ))}
                                                {order.items.length > 2 && <div className="text-[9px] text-gray-400">+{order.items.length - 2} more items</div>}
                                            </div>
                                        </div>
                                        <div className="text-right flex flex-col items-end gap-1 shrink-0">
                                            <Badge color={order.status === 'DELIVERED' ? 'green' : order.status === 'SHIPPED' ? 'blue' : order.status === 'PAID' ? 'teal' : 'yellow'}>{order.status}</Badge>
                                            <span className="text-xs font-bold">₱{(order.totalAmount || 0).toLocaleString()}</span>
                                        </div>
                                    </div>
                                ))}
                                {myAllOrders.length === 0 && <p className="text-gray-500 text-sm italic py-4 text-center w-full col-span-2">No orders found.</p>}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2"><History size={18}/> Transaction History</h3>
                        </div>
                        <div className="overflow-y-auto max-h-80 custom-scrollbar">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 sticky top-0">
                                    <tr><th className="p-3">Date</th><th className="p-3">Description</th><th className="p-3">Type</th><th className="p-3 text-right">Amount</th><th className="p-3 text-center">Status</th></tr>
                                </thead>
                                <tbody className="divide-y">
                                    {history.map((h, i) => {
                                        const amount = typeof h.amount === 'number' ? h.amount : 0;
                                        const isPoints = h.type?.includes('POINT') || h.type === 'EARNED' || h.type === 'CONVERTED' || h.type === 'PV_EARN' || h.type === 'EFFECT_PURCHASE';
                                        const isPositive = amount > 0;
                                        const isNegative = amount < 0;
                                        const isProductBonus = h.type.includes('PRODUCT_BONUS') || h.type.includes('SELF');

                                        return (
                                        <tr key={i} className="hover:bg-gray-50">
                                                <td className="p-3 text-gray-500 text-xs whitespace-nowrap">{new Date(h.createdAt).toLocaleDateString()}</td>
                                                <td className="p-3 font-medium text-gray-700">{h.description}</td>
                                                <td className="p-3"><Badge color={isProductBonus ? 'green' : h.type === 'POINTS_EARNED' ? 'purple' : 'gray'}>{h.type}</Badge></td>
                                                <td className={`p-3 text-right font-bold ${isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'}`}>
                                                    {isPoints ? `${Math.abs(amount)} pts` : `₱${(Math.abs(amount) || 0).toLocaleString()}`}
                                                </td>
                                                <td className="p-3 text-center">
                                                    {(h.status === 'APPROVED' || h.status === 'COMPLETED' || h.status === 'PAID' || h.status === 'DELIVERED') ? <CheckCircle size={16} className="text-green-500 inline"/> : 
                                                    (h.status === 'REJECTED' || h.type?.includes('REJECTED')) ? <XCircle size={16} className="text-red-500 inline"/> : 
                                                    <Clock size={16} className="text-yellow-500 inline"/>}
                                                </td>
                                        </tr>
                                    )})}
                                </tbody>
                            </table>
                            {history.length === 0 && <p className="text-center py-6 text-gray-500 italic">No history records found.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const MemberDashboard: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
   const { currentUser, orders, users, codeRequests, deposits, withdrawals, pvHistory, walletHistory, pointTransactions, taskSubmissions, settings, claimManagerBonus, triggerManagerBonusCheck, testimonies } = useApp();
   
   const [mbTab, setMbTab] = useState<'LIST' | 'CLAIMED'>('LIST');
   const [tick, setTick] = useState(0); 

   useEffect(() => {
       if (currentUser) {
           triggerManagerBonusCheck(currentUser.id);
       }
   }, [currentUser?.id]);

   if (!currentUser) return null;

   const activeDirects = users.filter(u => u.sponsorId === currentUser.id && u.status === 'ACTIVE').length;
   const activeIndirects = users.filter(u => {
       const sponsor = users.find(s => s.id === u.sponsorId);
       return sponsor && sponsor.sponsorId === currentUser.id && u.status === 'ACTIVE';
   }).length;

   const personalSales = orders.filter(o => o.userId === currentUser.id && o.status !== 'PENDING' && o.status !== 'REJECTED').reduce((a, b) => a + b.totalAmount, 0);

   const getAllDownlines = (uid: string): User[] => {
       const dirs = users.filter(u => u.sponsorId === uid);
       let all = [...dirs];
       dirs.forEach(d => { all = [...all, ...getAllDownlines(d.id)]; });
       return all;
   };
   const downlineIds = getAllDownlines(currentUser.id).map(d => d.id);
   const groupSales = personalSales + orders.filter(o => downlineIds.includes(o.userId) && o.status !== 'PENDING' && o.status !== 'REJECTED').reduce((a, b) => a + b.totalAmount, 0);

   const downlineDirects = users.filter(u => u.sponsorId === currentUser.id);
   const downlineIndirects = users.filter(u => {
       const sponsor = users.find(s => s.id === u.sponsorId);
       return sponsor && sponsor.sponsorId === currentUser.id;
   });
   
   const totalWithdrawals = withdrawals.filter(w => w.userId === currentUser.id && w.status === 'APPROVED').reduce((a,b) => a + b.amount, 0);
   
   const totalConvertedPoints = pointTransactions
     .filter(p => p.userId === currentUser.id && p.type === 'CONVERTED')
     .reduce((a,b) => a + Math.abs(b.amount || 0), 0); 
     
   const totalConvertedCash = walletHistory
     .filter(w => w.userId === currentUser.id && w.type === 'CONVERTED')
     .reduce((a,b) => a + (b.amount || 0), 0); 

   const pendingDirects = users.filter(u => u.sponsorId === currentUser.id && u.status === 'PENDING').length;
   const pendingIndirects = users.filter(u => { 
        const sponsor = users.find(s => s.id === u.sponsorId); 
        return sponsor && sponsor.sponsorId === currentUser.id && u.status === 'PENDING'; 
   }).length;
   const rankIcon = settings.ranks.find(r => r.name === currentUser.rank)?.badgeIcon;

   const totalPendingBuyCodes = codeRequests.filter(r => r.userId === currentUser.id && r.status === 'PENDING').reduce((a,b) => a + b.quantity, 0); 
   const totalPendingDeposit = deposits.filter(d => d.userId === currentUser.id && d.status === 'PENDING').reduce((a,b) => a + b.amount, 0);
   const totalPendingWithdrawal = withdrawals.filter(w => w.userId === currentUser.id && w.status === 'PENDING').reduce((a,b) => a + b.amount, 0);
   
   const myAllOrders = orders.filter(o => o.userId === currentUser.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

   const pvPercent = Math.min(100, (currentUser.currentMonthPv / settings.monthlyPvRequirement) * 100);
   const isPvMet = currentUser.currentMonthPv >= settings.monthlyPvRequirement;
   
   const history = useMemo(() => {
       let list: any[] = [];
       const uid = currentUser.id;

       list = list.concat(pvHistory.filter(p => p.userId === uid).map(p => ({ ...p, type: 'PV_EARN', status: 'COMPLETED' })));

       list = list.concat(walletHistory.filter(w => w.userId === uid && w.type !== 'WITHDRAWAL' && w.type !== 'DEPOSIT').map(w => {
            let displayType = w.type;
            const descLower = w.description?.toLowerCase() || '';

            if (w.type === 'REFERRAL_BONUS' || w.type === 'DOWNLINE_BONUS' || w.type === 'PRODUCT_BONUS') {
                if (descLower.includes('self')) {
                    displayType = 'SELF_PRODUCT_BONUS';
                } else if (descLower.includes('level 1') || descLower.includes('direct')) {
                    displayType = 'PRODUCT_BONUS LEVEL 1';
                } else {
                    displayType = 'PRODUCT_BONUS INDIRECT'; 
                }
            }
            return { ...w, type: displayType, status: 'COMPLETED' };
       })); 

       list = list.concat(pointTransactions.filter(p => p.userId === uid).map(p => ({ ...p, type: p.type === 'EARNED' ? 'POINTS_EARNED' : p.type || 'POINT', status: 'COMPLETED' })));
       list = list.concat(codeRequests.filter(c => c.userId === uid).map(c => ({ id: c.id, userId: c.userId, amount: -c.amount, type: `CODE_REQ_${c.method}`, description: `Code Request: ${c.quantity} codes via ${c.method}`, status: c.status, createdAt: c.createdAt })));
       list = list.concat(deposits.filter(d => d.userId === uid).map(d => ({ ...d, type: 'DEPOSIT', description: `Deposit via ${d.method}`, status: d.status })));
       list = list.concat(withdrawals.filter(w => w.userId === uid).map(w => ({ ...w, type: 'WITHDRAWAL', description: `Withdrawal via ${w.method}`, status: w.status, amount: -w.amount })));
       list = list.concat(taskSubmissions.filter(t => t.userId === uid && t.status === 'REJECTED').map(t => ({ ...t, type: 'TASK_REJECTED', amount: 0, description: `Task Rejected: ${t.description}`, createdAt: t.createdAt })));
       list = list.concat(testimonies.filter(t => t.userId === uid && t.status === 'REJECTED').map(t => ({ id: t.id, userId: t.userId, amount: 0, type: 'TESTIMONY_REJECTED', description: 'Testimony Rejected', status: 'REJECTED', createdAt: t.createdAt })));
       list = list.concat(orders.filter(o => o.userId === uid).map(o => ({ id: o.id, userId: o.userId, amount: -o.totalAmount, type: o.paymentMethod === 'WALLET' ? 'ORDER_WALLET' : `ORDER_${o.paymentMethod}`, description: `Order #${o.id.slice(-6).toUpperCase()} (${o.items?.length || 0} items)`, status: o.status, createdAt: o.createdAt })));
       
       return list.filter(item => item && item.createdAt).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
   }, [pvHistory, walletHistory, pointTransactions, deposits, withdrawals, taskSubmissions, codeRequests, testimonies, orders, currentUser.id]);

   const managerBonuses = useMemo(() => {
       const rawBonuses = settings?.managerBonuses || [];
       return rawBonuses.filter((b: any) => {
           const amt = b.rewardAmount || b.amount || 0;
           if (amt === 5000 && (!b.title || b.title === 'Manager Bonus')) return false; 
           return true;
       }).map((bonus: any) => {
           const reqDir = Number(bonus.requiredDirectsActive || 0);
           const reqInd = Number(bonus.requiredIndirectsActive || 0);
           const reqPers = Number(bonus.requiredPersonalSales || 0);
           const reqGrp = Number(bonus.requiredGroupSales || 0);

           const meetsDir = reqDir <= 0 || activeDirects >= reqDir;
           const meetsInd = reqInd <= 0 || activeIndirects >= reqInd;
           const meetsPers = reqPers <= 0 || personalSales >= reqPers;
           const meetsGrp = reqGrp <= 0 || groupSales >= reqGrp;

           const hasReceived = currentUser.receivedManagerBonusIds?.includes(bonus.id);
           const lockedRecord = currentUser.lockedBalances?.find(lb => lb.id.includes(`lock_mb_${bonus.id}`) || lb.description.includes(bonus.name || bonus.title));
           
           const isCurrentlyLocked = !!lockedRecord;

           // STRICT FALLBACK: Evaluate Admin settings to compute accurate targetDate BEFORE showing 'Claim'
           const enableLock = bonus.enableLockIn || bonus.enableReleaseCountdown || bonus.releaseLockInEnabled;
           const lockType = bonus.lockDurationType || bonus.releaseCountdownType || bonus.lockType;
           const lockDays = Number(bonus.lockDurationDays || bonus.releaseCountdownDays || 30);
           const lockDateStr = bonus.lockEndDate || bonus.releaseCountdownDate || bonus.targetDate;

           let uiTargetDate = lockedRecord?.unlockDate;

           // If they achieved it but backend hasn't locked yet, calculate what the lock WILL be
           if (!uiTargetDate && enableLock) {
                let d = new Date();
                if (lockType && String(lockType).toUpperCase().includes('DATE') && lockDateStr) {
                    d = new Date(lockDateStr);
                } else {
                    d.setDate(d.getDate() + lockDays);
                }
                uiTargetDate = d.toISOString();
           }
           
           const isAchieved = hasReceived || (meetsDir && meetsInd && meetsPers && meetsGrp);

           return { 
               ...bonus, 
               isAchieved, 
               hasReceived, 
               isCurrentlyLocked, 
               targetDate: uiTargetDate, 
               lockedRecordId: lockedRecord?.id, 
               reqDir, reqInd, reqPers, reqGrp,
               enableLock 
           };
       });
   }, [settings.managerBonuses, activeDirects, activeIndirects, personalSales, groupSales, currentUser.receivedManagerBonusIds, currentUser.lockedBalances, tick]);

   const showManagerCard = currentUser.role === 'MANAGER' && managerBonuses.length > 0;

   return (
       <div className="space-y-8 animate-in fade-in">
           <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Hello, {currentUser.fullName}</h2>
                        <div className="flex items-center gap-2 text-gray-500">
                            Rank: <span className="font-bold text-indigo-600 uppercase">{currentUser.rank}</span>
                            {rankIcon && <img src={rankIcon} className="w-6 h-6 object-contain" alt="rank" />}
                            | Status: <Badge color={currentUser.status==='ACTIVE'?'green':'yellow'}>{currentUser.status}</Badge>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="text-right">
                            <div className="text-sm font-bold text-gray-500 uppercase">Monthly PV</div>
                            <div className={`text-2xl font-bold ${isPvMet ? 'text-green-600' : 'text-orange-500'}`}>{currentUser.currentMonthPv} / {settings.monthlyPvRequirement}</div>
                        </div>
                    </div>
                </div>
                
                <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                        <div><span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-indigo-200">Requirement Progress</span></div>
                        <div className="text-right"><span className="text-xs font-semibold inline-block text-indigo-600">{pvPercent.toFixed(0)}%</span></div>
                    </div>
                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-100">
                        <div style={{ width: `${pvPercent}%` }} className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${isPvMet ? 'bg-green-50' : 'bg-indigo-500'}`}></div>
                    </div>
                    <div className={`text-xs p-3 rounded-lg border flex items-center gap-2 ${currentUser.status === 'ACTIVE' ? (isPvMet ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200') : 'bg-gray-100 text-gray-500'}`}>
                        {currentUser.status !== 'ACTIVE' ? <Lock size={14}/> : isPvMet ? <CheckCircle size={14}/> : <AlertCircle size={14}/>}
                        {currentUser.status !== 'ACTIVE' ? "Activate your account to unlock features." : 
                         isPvMet ? "Requirement Met! You are eligible for bonuses and withdrawals this month." : 
                         "Requirement NOT met. You can earn bonuses and points, but withdrawals are LOCKED until PV target is reached."}
                    </div>
                </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                   <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Wallet Balance</div>
                   <div className="text-3xl font-bold text-gray-800">₱{(currentUser.balances.wallet || 0).toLocaleString()}</div>
                   <div className="mt-3 pt-3 border-t border-dashed border-gray-200 text-xs text-gray-500 space-y-1">
                       <div className="flex justify-between"><span>Product Credits:</span> <span className="font-bold text-green-600">₱{(currentUser.balances.activation || 0).toLocaleString()}</span></div>
                       <div className="flex justify-between"><span>Total Earned:</span> <span className="font-bold text-gray-700">₱{(currentUser.totalEarnings || 0).toLocaleString()}</span></div>
                       <div className="flex justify-between"><span>Total Withdraw:</span> <span className="font-bold text-gray-700">₱{(totalWithdrawals || 0).toLocaleString()}</span></div>
                       <div className="flex justify-between"><span>Frozen Bonuses:</span> <span className="font-bold text-orange-600">₱{(currentUser.balances.frozen || 0).toLocaleString()}</span></div>
                   </div>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                   <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Total Points Available</div>
                   <div className="text-3xl font-bold text-purple-600">{(currentUser.balances.points || 0).toLocaleString()}</div>
                    <div className="mt-3 pt-3 border-t border-dashed border-gray-200 text-xs text-gray-500 space-y-1">
                        <div className="flex justify-between"><span>Total Points Earned:</span> <span className="font-bold text-purple-700">{(currentUser.totalPointsEarned || 0).toLocaleString()}</span></div>
                        <div className="flex justify-between"><span>Total Points Converted:</span> <span className="font-bold text-purple-700">{(totalConvertedPoints || 0).toLocaleString()}</span></div>
                    </div>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                   <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Referrals</div>
                   <div className="flex justify-between items-end">
                       <div><div className="text-2xl font-bold text-indigo-600">{downlineDirects.length}</div><div className="text-[10px] text-gray-400">Direct</div></div>
                       <div className="text-right"><div className="text-2xl font-bold text-blue-500">{downlineIndirects.length}</div><div className="text-[10px] text-gray-400">Indirect</div></div>
                   </div>
                    <div className="mt-3 pt-3 border-t border-dashed border-gray-200 text-xs text-gray-500 space-y-1">
                        <div className="flex justify-between"><span>Pending Direct:</span> <span className="font-bold text-gray-700">{pendingDirects}</span></div>
                        <div className="flex justify-between"><span>Pending Indirect:</span> <span className="font-bold text-gray-700">{pendingIndirects}</span></div>
                    </div>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                   <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Pending Actions</div>
                   <div className="space-y-1 text-sm">
                       <div className="flex justify-between"><span>Buy Codes:</span> <span className="font-bold text-blue-600">{totalPendingBuyCodes}</span></div>
                       <div className="flex justify-between"><span>Deposit:</span> <span className="font-bold text-orange-600">₱{(totalPendingDeposit || 0).toLocaleString()}</span></div>
                       <div className="flex justify-between"><span>Withdraw:</span> <span className="font-bold text-red-600">₱{(totalPendingWithdrawal || 0).toLocaleString()}</span></div>
                   </div>
               </div>
           </div>
           
            <div className="grid lg:grid-cols-3 gap-6">
                {showManagerCard && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 bg-gradient-to-br from-white to-indigo-50/30">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                            <Award className="text-indigo-600" size={18}/> Manager Bonus List
                        </h3>
                    </div>

                    <div className="flex border-b border-gray-200 mb-4">
                        <button onClick={() => setMbTab('LIST')} className={`flex-1 pb-2 text-sm font-bold transition ${mbTab === 'LIST' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>Target List</button>
                        <button onClick={() => setMbTab('CLAIMED')} className={`flex-1 pb-2 text-sm font-bold transition ${mbTab === 'CLAIMED' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>Claimed</button>
                    </div>

                    <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-80 pr-1">
                        {managerBonuses.filter((b: any) => mbTab === 'CLAIMED' ? b.hasReceived : !b.hasReceived).map((bonus: any, idx: number) => {
                            const displayAmount = bonus.rewardAmount || bonus.amount || 0;
                            const title = bonus.title || bonus.name || "Manager Bonus";
                            const now = new Date().getTime();
                            const unlockTime = bonus.targetDate ? new Date(bonus.targetDate).getTime() : now;
                            
                            // Safe assessment: if locked OR if achieved but supposed to lock
                            const isLockActive = (bonus.isCurrentlyLocked || (bonus.isAchieved && bonus.enableLock)) && unlockTime > now;
                            const canClaim = (bonus.isCurrentlyLocked || bonus.isAchieved) && unlockTime <= now;

                            return (
                                <div key={idx} className={`p-4 rounded-xl border shadow-sm transition ${bonus.hasReceived ? 'bg-green-50 border-green-200' : isLockActive ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200 hover:border-indigo-300'}`}>
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex flex-col">
                                            <span className={`text-sm font-bold ${bonus.hasReceived ? 'text-green-800' : 'text-indigo-900'}`}>{title}</span>
                                            {displayAmount > 0 && (
                                                <span className={`text-xs font-bold ${bonus.hasReceived ? 'text-green-600' : 'text-gray-500'}`}>₱{(displayAmount || 0).toLocaleString()} Reward</span>
                                            )}
                                        </div>
                                        {bonus.hasReceived ? (
                                            <Badge color="green">Claimed!</Badge>
                                        ) : isLockActive ? (
                                            <CountdownDisplay targetDate={bonus.targetDate} onExpire={() => setTick(t=>t+1)} />
                                        ) : canClaim ? (
                                            <button onClick={() => claimManagerBonus(bonus.id, bonus.lockedRecordId || 'retroactive', displayAmount, title)} className="bg-indigo-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-indigo-700 animate-pulse shadow-md">
                                                Claim Bonus
                                            </button>
                                        ) : (
                                            <Badge color="gray">Locked</Badge>
                                        )}
                                    </div>
                                    {!bonus.hasReceived && !bonus.isCurrentlyLocked && !bonus.isAchieved && (
                                        <div className="space-y-1.5 border-t border-dashed border-gray-200 pt-3">
                                            {bonus.reqDir > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><Users size={12}/> Directs Active</span> <span className={activeDirects >= bonus.reqDir ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>{activeDirects} / {bonus.reqDir}</span></div>}
                                            {bonus.reqInd > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><Users size={12}/> Indirects Active</span> <span className={activeIndirects >= bonus.reqInd ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>{activeIndirects} / {bonus.reqInd}</span></div>}
                                            {bonus.reqPers > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><ShoppingBag size={12}/> Personal Sales</span> <span className={personalSales >= bonus.reqPers ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>₱{(personalSales || 0).toLocaleString()} / ₱{(bonus.reqPers || 0).toLocaleString()}</span></div>}
                                            {bonus.reqGrp > 0 && <div className="text-[11px] flex justify-between text-gray-600"><span className="flex items-center gap-1"><Network size={12}/> Group Sales</span> <span className={groupSales >= bonus.reqGrp ? 'text-green-600 font-bold' : 'text-orange-500 font-bold'}>₱{(groupSales || 0).toLocaleString()} / ₱{(bonus.reqGrp || 0).toLocaleString()}</span></div>}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {managerBonuses.filter((b: any) => mbTab === 'CLAIMED' ? b.hasReceived : !b.hasReceived).length === 0 && (
                            <p className="text-gray-500 italic text-center py-4 text-sm">No records found.</p>
                        )}
                    </div>
                </div>
                )}

                <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${showManagerCard ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2"><ShoppingBag size={18}/> My Orders List</h3>
                        <button onClick={() => setView('orders')} className="text-xs text-indigo-600 font-bold hover:underline">View All</button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        {myAllOrders.slice(0, 6).map((order) => (
                            <div 
                                key={order.id} 
                                onClick={() => setView('orders')}
                                className="p-3 border rounded-lg hover:bg-indigo-50 transition cursor-pointer flex justify-between items-center group"
                            >
                                <div className="flex-1 min-w-0 pr-2">
                                    <div className="font-bold text-gray-800 text-xs flex justify-between">
                                         <span>#{order.id.slice(-6).toUpperCase()}</span>
                                         <span className="text-xs font-normal text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="mt-1 space-y-1">
                                        {order.items.slice(0,2).map((item, idx) => (
                                            <div key={idx} className="text-[10px] text-indigo-700 flex justify-between border-b border-indigo-50 last:border-0 pb-0.5">
                                                <span className="truncate pr-1">{item.name}</span>
                                                <span className="font-bold shrink-0">x{item.quantity}</span>
                                            </div>
                                        ))}
                                        {order.items.length > 2 && <div className="text-[9px] text-gray-400">+{order.items.length - 2} more items</div>}
                                    </div>
                                </div>
                                <div className="text-right flex flex-col items-end gap-1 shrink-0">
                                    <Badge color={order.status === 'DELIVERED' ? 'green' : order.status === 'SHIPPED' ? 'blue' : order.status === 'PAID' ? 'teal' : 'yellow'}>{order.status}</Badge>
                                    <span className="text-xs font-bold">₱{(order.totalAmount || 0).toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                        {myAllOrders.length === 0 && <p className="text-gray-500 text-sm italic py-4 text-center w-full col-span-2">No orders found.</p>}
                    </div>
                </div>
            </div>

           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
               <div className="flex justify-between items-center mb-4">
                   <h3 className="font-bold text-gray-800 flex items-center gap-2"><History size={18}/> Transaction History</h3>
               </div>
               <div className="overflow-y-auto max-h-80 custom-scrollbar">
                   <table className="w-full text-sm text-left">
                       <thead className="bg-gray-50 text-gray-500 sticky top-0">
                           <tr><th className="p-3">Date</th><th className="p-3">Description</th><th className="p-3">Type</th><th className="p-3 text-right">Amount</th><th className="p-3 text-center">Status</th></tr>
                       </thead>
                       <tbody className="divide-y">
                           {history.map((h, i) => {
                               const amount = typeof h.amount === 'number' ? h.amount : 0;
                               const isPoints = h.type?.includes('POINT') || h.type === 'EARNED' || h.type === 'CONVERTED' || h.type === 'PV_EARN' || h.type === 'EFFECT_PURCHASE';
                               const isPositive = amount > 0;
                               const isNegative = amount < 0;
                               const isProductBonus = h.type.includes('PRODUCT_BONUS') || h.type.includes('SELF');

                               return (
                               <tr key={i} className="hover:bg-gray-50">
                                       <td className="p-3 text-gray-500 text-xs whitespace-nowrap">{new Date(h.createdAt).toLocaleDateString()}</td>
                                       <td className="p-3 font-medium text-gray-700">{h.description}</td>
                                       <td className="p-3">
                                           <Badge color={isProductBonus ? 'green' : h.type === 'MANAGER_BONUS' ? 'blue' : h.type === 'POINTS_EARNED' ? 'purple' : 'gray'}>{h.type}</Badge>
                                       </td>
                                       <td className={`p-3 text-right font-bold ${isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'}`}>
                                           {isPoints ? `${Math.abs(amount)} pts` : `₱${(Math.abs(amount) || 0).toLocaleString()}`}
                                       </td>
                                       <td className="p-3 text-center">
                                            {(h.status === 'APPROVED' || h.status === 'COMPLETED' || h.status === 'PAID' || h.status === 'DELIVERED') ? <CheckCircle size={16} className="text-green-500 inline"/> : 
                                             (h.status === 'REJECTED' || h.type?.includes('REJECTED')) ? <XCircle size={16} className="text-red-500 inline"/> : 
                                             <Clock size={16} className="text-yellow-500 inline"/>}
                                       </td>
                               </tr>
                           )})}
                       </tbody>
                   </table>
                   {history.length === 0 && <p className="text-center py-6 text-gray-500 italic">No history records found.</p>}
               </div>
           </div>
       </div>
   )
};

export const MemberWalletView: React.FC = () => {
    const { currentUser, deposits, withdrawals, pointTransactions, requestWithdrawal, requestDeposit, convertPoints, settings } = useApp();
    
    const [amount, setAmount] = useState(0);
    const [method, setMethod] = useState<'GCASH'|'MAYA'>('GCASH');
    const [accName, setAccName] = useState(currentUser?.fullName || '');
    const [accNum, setAccNum] = useState(currentUser?.phoneNumber || '');
    const [pin, setPin] = useState('');
    
    const [depAmount, setDepAmount] = useState(0);
    const [depMethod, setDepMethod] = useState<'GCASH'|'MAYA'>('GCASH');
    const [depSender, setDepSender] = useState(currentUser?.fullName || '');
    const [depRef, setDepRef] = useState('');
    const [depNumber, setDepNumber] = useState(currentUser?.phoneNumber || '');

    const [convPoints, setConvPoints] = useState(0);

    const [tab, setTab] = useState<'WITHDRAW' | 'DEPOSIT' | 'CONVERT'>('WITHDRAW');

    useEffect(() => {
        if (currentUser) {
            setAccName(prev => prev || currentUser.fullName);
            setAccNum(prev => prev || currentUser.phoneNumber || '');
            setDepSender(prev => prev || currentUser.fullName);
            setDepNumber(prev => prev || currentUser.phoneNumber || '');
        }
    }, [currentUser]);

    const handleWithdraw = () => {
        const res = requestWithdrawal(amount, method, accName, accNum, pin);
        if(res === 'SUCCESS') { alert("Withdrawal Requested!"); setAmount(0); setPin(''); } else alert(res);
    };

    const handleDeposit = () => {
        if(depAmount <= 0) return alert("Please enter a valid amount.");
        if(!settings.autoPaymentEnabled && (!depSender || !depRef || !depNumber)) return alert("Please fill all fields");
        
        const sender = settings.autoPaymentEnabled ? currentUser?.fullName || 'Auto' : `${depSender} (${depNumber})`;
        const reference = settings.autoPaymentEnabled ? 'AUTO_GTRPAY' : depRef;

        const reqId = requestDeposit(depAmount, depMethod, sender, reference);
        
        if(settings.autoPaymentEnabled && reqId) {
            window.open(getGtrPayUrl(reqId, depAmount), '_blank');
            alert("Redirecting to secure auto payment... Deposit saved as pending.");
        } else {
            alert("Deposit request submitted for manual verification.");
        }
        
        setDepAmount(0); setDepSender(''); setDepRef(''); setDepNumber('');
    };

    const handleConvert = () => {
        if(convertPoints(convPoints)) { alert("Points Converted!"); setConvPoints(0); } else alert("Conversion failed. Check balance.");
    }

    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                 <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
                     <div className="text-indigo-200 text-xs font-bold uppercase mb-2">Wallet Balance</div>
                     <div className="text-4xl font-bold">₱{(currentUser?.balances.wallet || 0).toLocaleString()}</div>
                     <div className="mt-4 text-xs opacity-80 flex flex-col gap-1">
                         <span>Available for withdrawal or purchase</span>
                         {currentUser?.balances.frozen ? <span className="font-bold text-orange-300 bg-black/20 w-fit px-2 py-0.5 rounded">Frozen Lock-in: ₱{(currentUser.balances.frozen || 0).toLocaleString()}</span> : null}
                     </div>
                 </div>
                 <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm">
                     <div className="text-gray-500 text-xs font-bold uppercase mb-2">Reward Points</div>
                     <div className="text-4xl font-bold text-purple-600">{(currentUser?.balances.points || 0).toLocaleString()}</div>
                     <div className="mt-4 text-xs text-gray-400">Convertible to Cash (1 Pt = ₱{settings.pointConversionRate})</div>
                 </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex border-b">
                    <button onClick={()=>setTab('WITHDRAW')} className={`flex-1 py-4 font-bold text-sm ${tab==='WITHDRAW'?'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600':'text-gray-500 hover:bg-gray-50'}`}>Withdraw</button>
                    <button onClick={()=>setTab('DEPOSIT')} className={`flex-1 py-4 font-bold text-sm ${tab==='DEPOSIT'?'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600':'text-gray-500 hover:bg-gray-50'}`}>Deposit</button>
                    <button onClick={()=>setTab('CONVERT')} className={`flex-1 py-4 font-bold text-sm ${tab==='CONVERT'?'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600':'text-gray-500 hover:bg-gray-50'}`}>Convert Points</button>
                </div>
                
                <div className="p-6">
                    {tab === 'WITHDRAW' && (
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <h3 className="font-bold text-lg">Request Payout</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <input type="number" className="border p-2 rounded" placeholder="Amount" value={amount || ''} onChange={e => setAmount(Number(e.target.value))}/>
                                    <select className="border p-2 rounded" value={method} onChange={e => setMethod(e.target.value as any)}>
                                        <option value="GCASH">GCash</option>
                                        <option value="MAYA">Maya</option>
                                    </select>
                                </div>
                                {settings.withdrawalFeeValue ? (
                                    <div className="text-xs text-red-500 font-bold text-right -mt-2">
                                        Note: A {settings.withdrawalFeeType === 'PERCENTAGE' ? `${settings.withdrawalFeeValue}%` : `₱${settings.withdrawalFeeValue}`} withdrawal fee will be deducted from your payout.
                                    </div>
                                ) : null}
                                <input className="w-full border p-2 rounded" placeholder="Account Name" value={accName} onChange={e => setAccName(e.target.value)}/>
                                <input className="w-full border p-2 rounded" placeholder="Account Number" value={accNum} onChange={e => setAccNum(e.target.value)}/>
                                <input type="password" className="w-full border p-2 rounded" placeholder="Security PIN" value={pin} onChange={e => setPin(e.target.value)}/>
                                <button onClick={handleWithdraw} className="bg-red-600 text-white w-full py-3 rounded-lg font-bold hover:bg-red-700 transition shadow-sm">Submit Request</button>
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-bold text-gray-500 text-sm uppercase">Withdrawal History</h3>
                                <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2">
                                    {withdrawals.filter(w => w.userId === currentUser?.id).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(w => (
                                        <div key={w.id} className="text-sm border-b pb-2 flex justify-between items-center">
                                            <div>
                                                <div className="font-bold">₱{(w.amount || 0).toLocaleString()} <span className="text-xs font-normal text-green-600 ml-1">(Net: ₱{((w.netAmount !== undefined ? w.netAmount : w.amount) || 0).toLocaleString()})</span></div>
                                                <div className="text-xs text-gray-400">{new Date(w.createdAt).toLocaleDateString()} via {w.method}</div>
                                            </div>
                                            <Badge color={w.status==='APPROVED'?'green':w.status==='REJECTED'?'red':'yellow'}>{w.status}</Badge>
                                        </div>
                                    ))}
                                    {withdrawals.filter(w => w.userId === currentUser?.id).length === 0 && <p className="text-gray-400 text-sm italic">No records.</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {tab === 'DEPOSIT' && (
                        <div className="grid md:grid-cols-2 gap-8">
                             <div className="space-y-4">
                                <h3 className="font-bold text-lg">Add Funds</h3>
                                
                                {!settings.autoPaymentEnabled ? (
                                    <>
                                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg text-sm text-blue-800 flex flex-col md:flex-row gap-4 items-center">
                                            <div className="flex-1">
                                                <div className="font-bold mb-1 flex items-center gap-2"><CreditCard size={14}/> Send Payment To:</div>
                                                <div className="font-mono whitespace-pre-wrap">{settings.depositDetails}</div>
                                            </div>
                                            {depMethod === 'GCASH' && settings.manualPaymentQrCodeGcash && <img src={settings.manualPaymentQrCodeGcash} className="w-24 h-24 object-contain border rounded-lg bg-white shadow-sm" alt="GCash QR Code"/>}
                                            {depMethod === 'MAYA' && settings.manualPaymentQrCodeMaya && <img src={settings.manualPaymentQrCodeMaya} className="w-24 h-24 object-contain border rounded-lg bg-white shadow-sm" alt="Maya QR Code"/>}
                                        </div>
                                    </>
                                ) : (
                                    <div className="bg-green-50 border border-green-100 p-4 rounded-lg text-sm text-green-800 mb-4">
                                        <div className="font-bold mb-1 flex items-center gap-2"><ShieldCheck size={16}/> Auto Payment Enabled</div>
                                        <p>Enter the amount and select a method. You will be securely redirected to GTRPay to complete your deposit.</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-3">
                                    <input type="number" className="border p-2 rounded" placeholder="Amount" value={depAmount || ''} onChange={e => setDepAmount(Number(e.target.value))}/>
                                    <select className="border p-2 rounded" value={depMethod} onChange={e => setDepMethod(e.target.value as any)}>
                                        <option value="GCASH">GCash</option>
                                        <option value="MAYA">Maya</option>
                                    </select>
                                </div>

                                {!settings.autoPaymentEnabled && (
                                    <>
                                        <input className="w-full border p-2 rounded" placeholder="Sender Full Name" value={depSender} onChange={e => setDepSender(e.target.value)}/>
                                        {depMethod === 'GCASH' && (
                                            <input className="w-full border p-2 rounded" placeholder="GCash Number (e.g., 09xxxxxxxxx)" value={depNumber} onChange={e => setDepNumber(e.target.value)}/>
                                        )}
                                        {depMethod === 'MAYA' && (
                                            <input className="w-full border p-2 rounded" placeholder="Maya Number (e.g., 09xxxxxxxxx)" value={depNumber} onChange={e => setDepNumber(e.target.value)}/>
                                        )}
                                        <input className="w-full border p-2 rounded" placeholder="Reference Number" value={depRef} onChange={e => setDepRef(e.target.value)}/>
                                    </>
                                )}

                                <button onClick={handleDeposit} className="bg-green-600 text-white w-full py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-sm">
                                    {settings.autoPaymentEnabled ? 'Pay securely via GTRPay' : 'Submit Manual Deposit'}
                                </button>
                             </div>
                             <div className="space-y-2">
                                <h3 className="font-bold text-gray-500 text-sm uppercase">Deposit History</h3>
                                <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2">
                                    {deposits.filter(d => d.userId === currentUser?.id).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(d => (
                                        <div key={d.id} className="text-sm border-b pb-2 flex justify-between items-center">
                                            <div>
                                                <div className="font-bold">₱{(d.amount || 0).toLocaleString()}</div>
                                                <div className="text-xs text-gray-400">{d.referenceNumber === 'AUTO_GTRPAY' ? 'Via GTRPay' : `Ref: ${d.referenceNumber}`}</div>
                                            </div>
                                            <Badge color={d.status==='APPROVED'?'green':d.status==='REJECTED'?'red':'yellow'}>{d.status}</Badge>
                                        </div>
                                    ))}
                                    {deposits.filter(d => d.userId === currentUser?.id).length === 0 && <p className="text-gray-400 text-sm italic">No records.</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {tab === 'CONVERT' && (
                        <div className="grid md:grid-cols-2 gap-8">
                             <div className="space-y-4">
                                 <h3 className="font-bold text-lg">Convert Points to Cash</h3>
                                 <div className="bg-purple-50 text-purple-800 p-4 rounded-lg text-sm border border-purple-100">
                                     Current Rate: <span className="font-bold">1 Point = ₱{settings.pointConversionRate}</span>
                                 </div>
                                 <input type="number" className="w-full border p-2 rounded" placeholder="Points to Convert" value={convPoints || ''} onChange={e => setConvPoints(Number(e.target.value))}/>
                                 <div className="text-right font-bold text-gray-600">Equivalent: ₱{((convPoints * settings.pointConversionRate) || 0).toLocaleString()}</div>
                                 <button onClick={handleConvert} className="bg-purple-600 text-white w-full py-3 rounded-lg font-bold hover:bg-purple-700 transition shadow-sm">Convert Now</button>
                             </div>
                             <div className="space-y-2">
                                <h3 className="font-bold text-gray-500 text-sm uppercase">Conversion History</h3>
                                <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2">
                                    {pointTransactions.filter(p => p.userId === currentUser?.id && p.type === 'CONVERTED').sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).map(p => (
                                        <div key={p.id} className="text-sm border-b pb-2 flex justify-between items-center">
                                            <div>
                                                <div className="font-bold text-purple-600">{Math.abs(p.amount)} Pts</div>
                                                <div className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</div>
                                            </div>
                                            <Badge color="green">COMPLETED</Badge>
                                        </div>
                                    ))}
                                    {pointTransactions.filter(p => p.userId === currentUser?.id && p.type === 'CONVERTED').length === 0 && <p className="text-gray-400 text-sm italic">No records.</p>}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const MemberOrdersView: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
    const { currentUser, orders, submitReview, reviews } = useApp();
    const myOrders = orders.filter(o => o.userId === currentUser?.id).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const [reviewModal, setReviewModal] = useState<{productId: string, name: string} | null>(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    
    const [expandedTracking, setExpandedTracking] = useState<string | null>(null);

    const getStatusPercent = (status: OrderStatus) => {
        if(status === 'PENDING') return 10;
        if(status === 'PAID') return 30;
        if(status === 'PROCESSING') return 50;
        if(status === 'SHIPPED') return 80;
        if(status === 'DELIVERED') return 100;
        return 0;
    };

    const getTrackUrl = (courierName: string, trackingNum: string) => {
        if(!trackingNum) return '#';
        const c = courierName.toLowerCase();
        
        if(c.includes('j&t') || c.includes('jnt') || c.includes('j and t') || c === 'j') {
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

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-800">My Orders</h2>
            {myOrders.map(order => {
                const grandTotal = order.totalAmount + (order.shippingFee || 0);
                
                const cLower = (order.courier || '').toLowerCase();
                const blocksIframe = cLower.includes('j&t') || cLower.includes('jnt') || cLower.includes('lbc') || cLower.includes('spx') || cLower.includes('shopee') || cLower.includes('ninja') || cLower.includes('flash') || cLower.includes('jrs');

                return (
                <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-4">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="flex gap-4">
                             <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                                 <img src={order.items[0]?.image} className="w-full h-full object-cover"/>
                             </div>
                             <div>
                                <div className="flex items-center gap-3 mb-1">
                                     <span className="font-bold text-lg">Order #{order.id.slice(-6).toUpperCase()}</span>
                                     <Badge color={order.status === 'DELIVERED' ? 'green' : order.status === 'SHIPPED' ? 'blue' : order.status === 'PAID' ? 'teal' : 'yellow'}>{order.status}</Badge>
                                </div>
                                <div className="text-sm text-gray-500 mb-2">{new Date(order.createdAt).toLocaleString()}</div>
                                <div className="text-sm text-gray-700 font-medium space-y-2">
                                    {order.items.map(i => {
                                        const productReviews = reviews.filter(r => r.productId === i.productId && r.status === 'APPROVED');
                                        const ratingSum = productReviews.reduce((a,b) => a + b.rating, 0);
                                        const avgRating = productReviews.length ? ratingSum / productReviews.length : 0;
                                        return (
                                        <div key={i.productId} className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <span>{i.name} (x{i.quantity})</span>
                                                <div className="flex items-center gap-0.5">
                                                    {[1,2,3,4,5].map(s => <Star key={s} size={10} className={s <= avgRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />)}
                                                    <span className="text-[10px] text-gray-400">({productReviews.length})</span>
                                                </div>
                                            </div>
                                            {order.status === 'DELIVERED' && (
                                                <button 
                                                    onClick={() => setReviewModal({productId: i.productId, name: i.name})}
                                                    className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100 hover:bg-indigo-100 font-bold w-fit"
                                                >
                                                    Write Review
                                                </button>
                                            )}
                                        </div>
                                    )})}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                             <div className="font-bold text-xl text-indigo-600">Total: ₱{(grandTotal || 0).toLocaleString()}</div>
                             <div className="text-xs text-gray-400">Products: ₱{(order.totalAmount || 0).toLocaleString()}</div>
                             {order.shippingFee !== undefined && <div className="text-xs text-orange-600 font-bold">+ Shipping: ₱{(order.shippingFee || 0).toLocaleString()}</div>}
                             <div className="text-xs text-gray-500 mt-1">{order.paymentMethod}</div>
                        </div>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2 mt-2">
                        <div className={`bg-indigo-600 h-2.5 rounded-full`} style={{width: `${getStatusPercent(order.status)}%`}}></div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg flex flex-col gap-4 text-sm border border-gray-100 transition-all duration-300">
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                            <div>
                                <div className="font-bold text-gray-700 flex items-center gap-2"><MapPin size={14}/> Shipping Address</div>
                                <div className="text-gray-600 ml-6">{order.shippingAddress}</div>
                                <div className="text-gray-600 ml-6 text-xs mt-1 font-bold">{order.shippingContact}</div>
                            </div>
                            
                            {order.trackingNumber ? (
                                <div className="bg-white border border-gray-200 p-3 rounded shadow-sm min-w-[280px]">
                                    <div className="font-bold text-indigo-700 flex items-center justify-between mb-2">
                                        <span className="flex items-center gap-2"><Truck size={14}/> Shipment Info</span>
                                        <Badge color={order.status === 'DELIVERED' ? 'green' : 'blue'}>{order.status}</Badge>
                                    </div>
                                    <div className="font-mono text-lg">{order.trackingNumber}</div>
                                    <div className="text-gray-500 text-xs uppercase tracking-wider font-bold mb-3">{order.courier}</div>
                                    <div className="flex gap-2">
                                        <button onClick={() => { navigator.clipboard.writeText(order.trackingNumber!); alert("Copied!"); }} className="flex-1 bg-gray-100 py-2 rounded text-xs font-bold hover:bg-gray-200 transition flex items-center justify-center gap-1 text-gray-700"><Copy size={12} className="inline"/> Copy</button>
                                        <button onClick={() => setExpandedTracking(expandedTracking === order.id ? null : order.id)} className="flex-1 bg-indigo-600 text-white py-2 rounded text-xs font-bold hover:bg-indigo-700 transition shadow-sm flex items-center justify-center gap-1">
                                            {expandedTracking === order.id ? 'Close Tracking' : 'Track Order'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center text-gray-400 italic gap-2 bg-white p-3 rounded shadow-sm border border-gray-100 min-w-[280px] justify-center"><Clock size={14}/> Shipment details pending...</div>
                            )}
                        </div>

                        {expandedTracking === order.id && order.trackingNumber && (
                            <div className="mt-2 border-t border-gray-200 pt-4 animate-in slide-in-from-top-4 duration-300">
                                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Network size={16}/> Tracking Status & Timeline</h4>
                                
                                <div className="mb-6 relative ml-2">
                                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                                    <div className="space-y-4 relative z-10">
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0 border-2 border-white shadow-sm"><CheckCircle size={16}/></div>
                                            <div>
                                                <div className="font-bold text-sm text-gray-800">Order Placed</div>
                                                <div className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString()}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 border-white shadow-sm ${(order.status === 'PROCESSING' || order.status === 'SHIPPED' || order.status === 'DELIVERED') ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                {(order.status === 'PROCESSING' || order.status === 'SHIPPED' || order.status === 'DELIVERED') ? <CheckCircle size={16}/> : <Clock size={16}/>}
                                            </div>
                                            <div>
                                                <div className={`font-bold text-sm ${(order.status === 'PROCESSING' || order.status === 'SHIPPED' || order.status === 'DELIVERED') ? 'text-gray-800' : 'text-gray-400'}`}>Processing</div>
                                                <div className="text-xs text-gray-500">Preparing to ship package</div>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 border-white shadow-sm ${(order.status === 'SHIPPED' || order.status === 'DELIVERED') ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                                                {(order.status === 'SHIPPED' || order.status === 'DELIVERED') ? <Truck size={16}/> : <Clock size={16}/>}
                                            </div>
                                            <div>
                                                <div className={`font-bold text-sm ${(order.status === 'SHIPPED' || order.status === 'DELIVERED') ? 'text-gray-800' : 'text-gray-400'}`}>Shipped</div>
                                                <div className="text-xs text-gray-500">Handed over to {order.courier}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 border-white shadow-sm ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                {order.status === 'DELIVERED' ? <CheckCircle size={16}/> : <Clock size={16}/>}
                                            </div>
                                            <div>
                                                <div className={`font-bold text-sm ${order.status === 'DELIVERED' ? 'text-gray-800' : 'text-gray-400'}`}>Delivered</div>
                                                <div className="text-xs text-gray-500">Package arrived successfully</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-inner">
                                    <div className="bg-gray-50 p-3 text-xs text-gray-600 border-b border-gray-200 flex justify-between items-center">
                                        <span>Tracking Page via <strong>{order.courier}</strong></span>
                                        <a href={getTrackUrl(order.courier || '', order.trackingNumber)} target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-bold hover:underline flex items-center gap-1 bg-white px-2 py-1 rounded shadow-sm border border-gray-200">
                                            <ExternalLink size={12}/> Open in New Tab
                                        </a>
                                    </div>
                                    <div className="w-full h-[450px] bg-gray-100 flex items-center justify-center relative p-6">
                                        {blocksIframe ? (
                                            <div className="text-center flex flex-col items-center gap-4 bg-white p-8 rounded-xl shadow-sm border border-gray-200 z-20">
                                                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center"><ExternalLink size={32}/></div>
                                                <div>
                                                    <h4 className="font-bold text-gray-800 text-lg">External Tracking Required</h4>
                                                    <p className="text-sm text-gray-500 max-w-xs mt-2"><strong>{order.courier}</strong> does not allow their tracking page to be embedded inside other applications for security reasons.</p>
                                                </div>
                                                <a href={getTrackUrl(order.courier || '', order.trackingNumber)} target="_blank" rel="noopener noreferrer" className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md flex items-center gap-2 mt-2">
                                                    <Truck size={18}/> Track on {order.courier} Website
                                                </a>
                                            </div>
                                        ) : (
                                            <>
                                                <iframe 
                                                    src={getTrackUrl(order.courier || '', order.trackingNumber)} 
                                                    className="w-full h-full absolute inset-0 z-10 border-0 bg-white"
                                                    title="Order Tracking"
                                                    sandbox="allow-scripts allow-same-origin allow-forms"
                                                ></iframe>
                                                <div className="text-gray-400 flex flex-col items-center gap-2 pointer-events-none absolute z-0">
                                                    <Clock className="animate-spin-slow opacity-50" size={32}/>
                                                    <span className="text-sm font-bold text-center px-4">Loading Courier Tracker...<br/>If the page remains blank, the courier has blocked embedding.</span>
                                                    <span className="text-[10px] opacity-70">Click "Open in New Tab" above to view safely.</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )})}
            {myOrders.length === 0 && <div className="text-center py-12 text-gray-500">No orders placed yet. <button onClick={() => setView('shop')} className="text-indigo-600 font-bold hover:underline">Go to Shop</button></div>}

            {reviewModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg">Review Product</h3>
                            <button onClick={() => setReviewModal(null)} className="text-gray-500 hover:text-gray-800"><X size={20}/></button>
                        </div>
                        <div className="mb-4">
                            <div className="font-bold text-indigo-600 mb-2">{reviewModal.name}</div>
                            <div className="flex justify-center gap-2 mb-4">
                                {[1,2,3,4,5].map(s => (
                                    <Star 
                                        key={s} 
                                        size={32} 
                                        className={`cursor-pointer transition ${s <= rating ? "text-yellow-400 fill-yellow-400 scale-110" : "text-gray-300"}`}
                                        onClick={() => setRating(s)}
                                    />
                                ))}
                            </div>
                            <textarea 
                                className="w-full border p-3 rounded-lg text-sm" 
                                rows={4} 
                                placeholder="Write your experience..." 
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => { if(comment) { submitReview(reviewModal.productId, rating, comment); setReviewModal(null); setComment(''); setRating(5); alert("Review Submitted!"); } else alert("Please write a comment."); }} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-bold">Submit Review</button>
                            <button onClick={() => setReviewModal(null)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-bold">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export const MemberWishlistView: React.FC<{ setView: (v: string) => void }> = ({ setView }) => {
    const { currentUser, products, toggleWishlist, addToCart, reviews } = useApp();
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);

    if (!currentUser) return null;
    const wishlistedProducts = products.filter(p => (currentUser.wishlist || []).includes(p.id));

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold flex items-center gap-2"><Heart className="text-red-500" fill="currentColor"/> My Wishlist</h2>
                <button onClick={() => setView('shop')} className="text-indigo-600 font-bold hover:underline text-sm flex items-center gap-1"><ChevronLeft size={16}/> Back to Shop</button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistedProducts.map(p => {
                     const productReviews = reviews.filter(r => r.productId === p.id && r.status === 'APPROVED');
                     const ratingSum = productReviews.reduce((a,b) => a + b.rating, 0);
                     const avgRating = productReviews.length ? ratingSum / productReviews.length : 0;

                     return (
                     <div key={p.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
                        <div className="h-48 bg-gray-100 relative overflow-hidden">
                             <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition duration-500"/>
                             <button onClick={() => toggleWishlist(p.id)} className="absolute top-2 right-2 bg-white text-red-500 p-2 rounded-full shadow-md hover:scale-110 transition"><Heart size={16} fill="currentColor"/></button>
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold text-gray-800">{p.name}</h3>
                            <div className="flex items-center gap-1 mt-1 mb-1">
                                {[1,2,3,4,5].map(s => <Star key={s} size={12} className={s <= avgRating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />)}
                                <span className="text-xs text-gray-400">({productReviews.length})</span>
                            </div>
                            <div className="text-indigo-600 font-bold mt-1">₱{((currentUser.status === 'ACTIVE' ? p.memberPrice : p.price) || 0).toLocaleString()}</div>
                            <button onClick={() => { addToCart(p, 1); setShowCheckoutModal(true); }} className="mt-3 w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 transition flex items-center justify-center gap-2">
                                <ShoppingCart size={16}/> Add to Cart
                            </button>
                        </div>
                     </div>
                )})}
                {wishlistedProducts.length === 0 && (
                    <div className="col-span-3 text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4"><Heart size={32}/></div>
                        <p className="text-gray-500 italic mb-4">No items in your wishlist.</p>
                        <button onClick={() => setView('shop')} className="bg-indigo-600 text-white px-6 py-2 rounded-full font-bold hover:bg-indigo-700 transition">Go Shopping</button>
                    </div>
                )}
            </div>
            
            {showCheckoutModal && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in zoom-in-95 duration-200">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-sm text-center shadow-2xl relative">
                        <button onClick={() => setShowCheckoutModal(false)} className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 text-gray-500 transition"><X size={20}/></button>
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle size={32} strokeWidth={3}/>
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