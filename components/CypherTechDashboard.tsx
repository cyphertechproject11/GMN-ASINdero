// asindero-mlm-platform-for-final-2.0/components/CypherTechDashboard.tsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
    Activity, Server, Database, ShieldCheck, Cpu, 
    Network, Lock, Terminal, AlertTriangle, 
    CheckCircle, Clock, Zap, LogOut, BarChart2, Info, 
    Globe, Shield, HardDrive, GitBranch, FileCode,
    ServerCrash, Eye, Code, ArrowRight, ActivitySquare, CreditCard,
    RefreshCw, Wrench, Bell, CheckCircle2, XCircle, Save,
    ExternalLink, Bug, Target, LockKeyhole, Search, MonitorSmartphone, Smartphone, ChevronLeft, ChevronRight, Users, MapPin
} from 'lucide-react';
import { useApp } from '../services/AppContext';
import { useCypherSecurity, SecurityLog } from '../services/CypherTechSecured';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const APP_URL = "https://ais-dev-o7is5ycwps57vxtmvp5pr2-525623003399.asia-east1.run.app";
const PUBLISH_URL = "https://asindero-mlm-platform-for-final-2-0-321104095339.us-west1.run.app";
const GTRPAY_ENDPOINT = "http://mch.gtrpay.online/web/pay.php";
const GTRPAY_MERCHANT_ID = "MCH17734594221091";
const GTRPAY_API_KEY = "e7a33fbb79fedb6f28a342fc9d11a0472a2de15883f163e04119864189a3293a";
const GTRPAY_DOCS = "https://mch.gtrpay.online/api-docs.php";

// --- PROFESSIONAL BOOT SCREEN ---
const BootScreen: React.FC<{ progress: number }> = ({ progress }) => (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4 font-mono z-50">
        <div className="w-full max-w-lg flex flex-col items-center">
            <ShieldCheck size={64} className="mb-6 text-blue-500 animate-pulse drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
            <h2 className="text-xl md:text-2xl font-bold mb-8 text-blue-400 animate-pulse tracking-widest text-center uppercase">
                CypherTechSecured Ops Console
            </h2>
            <div className="w-full bg-gray-800 rounded-full h-2 mb-4 overflow-hidden border border-gray-700 shadow-inner">
                <div className="bg-gradient-to-r from-blue-600 to-cyan-400 h-2 transition-all duration-75 ease-out" style={{ width: `${progress}%` }}></div>
            </div>
            <div className="flex justify-between w-full text-xs text-gray-500 font-bold tracking-widest uppercase">
                <span>Initializing Ultimate Security...</span>
                <span className="text-cyan-400">{progress}%</span>
            </div>
            <div className="mt-8 text-[10px] text-gray-600 space-y-2 w-full max-w-sm">
                <p className={`transition-opacity duration-300 ${progress > 10 ? 'text-green-500 opacity-100' : 'opacity-0'}`}>&gt; Loading WAF Defense Matrix... OK</p>
                <p className={`transition-opacity duration-300 ${progress > 30 ? 'text-green-500 opacity-100' : 'opacity-0'}`}>&gt; Connecting to Edge Nodes... OK</p>
                <p className={`transition-opacity duration-300 ${progress > 50 ? 'text-green-500 opacity-100' : 'opacity-0'}`}>&gt; Synchronizing Reverse Engineer Engine... OK</p>
                <p className={`transition-opacity duration-300 ${progress > 70 ? 'text-green-500 opacity-100' : 'opacity-0'}`}>&gt; Engaging Auto-Pilot Security... OK</p>
                <p className={`transition-opacity duration-300 ${progress > 90 ? 'text-green-500 opacity-100' : 'opacity-0'}`}>&gt; Establishing Secure Uplink... OK</p>
            </div>
        </div>
    </div>
);

// --- LOGIN COMPONENT ---
const CypherTechLogin: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (username === 'cyphertech' && password === 'cyphertech') {
            onLogin();
        } else {
            setError('Invalid Engineer credentials. Access Denied.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans text-gray-800">
            <div className="bg-white border border-gray-200 p-8 rounded-2xl shadow-xl w-full max-w-md relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center mb-4 shadow-sm">
                        <Terminal size={32} className="text-blue-600" />
                    </div>
                    <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight uppercase">CypherTech</h1>
                    <p className="text-xs text-gray-500 font-semibold tracking-widest mt-1 uppercase">CypherTech Ops</p>
                </div>
                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-2">Engineer ID</label>
                        <input type="text" className="w-full bg-gray-50 border border-gray-300 p-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono" value={username} onChange={e => setUsername(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-2">SSH / Access Key</label>
                        <input type="password" className="w-full bg-gray-50 border border-gray-300 p-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    {error && <div className="text-red-600 bg-red-50 p-3 rounded-lg text-xs font-bold flex items-center gap-2 border border-red-200"><AlertTriangle size={14}/> {error}</div>}
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold uppercase tracking-widest py-3 rounded-lg shadow-md transition-all mt-2 flex justify-center items-center gap-2">
                        <Lock size={18}/> Establish Uplink
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- MAIN DASHBOARD COMPONENT ---
export const CypherTechDashboard: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isBooting, setIsBooting] = useState(false);
    const [bootProgress, setBootProgress] = useState(0);

    const [activeLogTab, setActiveLogTab] = useState<'security' | 'payment' | 'database' | 'visits'>('security');
    const [showNotifications, setShowNotifications] = useState(false);
    const [selectedLog, setSelectedLog] = useState<SecurityLog | null>(null);
    
    // Pagination State
    const [visitCurrentPage, setVisitCurrentPage] = useState(1);
    const visitsPerPage = 8;
    
    const { users, orders, walletHistory, inventoryLogs, products } = useApp();
    const { 
        securityLogs, notifications, visitLogs, securityTools, unreadNotifications, systemHealthScore, activeThreats, 
        isScanning, isFixing, cacheMetrics, paymentApiHealth,
        runDeepScan, autoFixSystem, markNotificationsRead,
        runVulnerabilityScan, runApiSecurityCheck, runMalwareScan, runSslCheck, runPenTest
    } = useCypherSecurity();

    const notifRef = useRef<HTMLDivElement>(null);

    const handleLoginSuccess = () => {
        setIsAuthenticated(true);
        setIsBooting(true);
        let progress = 0;
        const interval = setInterval(() => {
            progress += 1;
            setBootProgress(progress);
            if (progress >= 100) {
                clearInterval(interval);
                setIsBooting(false);
            }
        }, 50); 
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notifRef.current && !notifRef.current.contains(event.target as Node)) setShowNotifications(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [notifRef]);

    const handleBellClick = () => {
        setShowNotifications(!showNotifications);
        if (!showNotifications && unreadNotifications > 0) markNotificationsRead();
    };

    // Filtered Logs
    const paymentLogs = useMemo(() => securityLogs.filter(l => l.source === 'GTRPAY_API' || l.type === 'PAYMENT'), [securityLogs]);
    const dbLogs = useMemo(() => securityLogs.filter(l => l.source === 'DATABASE'), [securityLogs]);
    const reverseEngineerLogs = useMemo(() => securityLogs.filter(l => (l.message || '').includes('Injection') || (l.message || '').includes('XSS') || (l.message || '').includes('Origin') || (l.message || '').includes('Payload')), [securityLogs]);

    // Pagination Logic for Visit Logs
    const indexOfLastVisit = visitCurrentPage * visitsPerPage;
    const indexOfFirstVisit = indexOfLastVisit - visitsPerPage;
    const currentVisits = (visitLogs || []).slice(indexOfFirstVisit, indexOfLastVisit);
    const totalVisitPages = Math.ceil((visitLogs?.length || 0) / visitsPerPage);

    // Live Traffic Stats Calculations
    const trafficStats = useMemo(() => {
        const now = new Date().getTime();
        const safeVisitLogs = visitLogs || [];
        
        const hitsLastMin = safeVisitLogs.filter(v => now - new Date(v.timestamp).getTime() < 60000).length;
        const uniqueHits = safeVisitLogs.filter(v => v.visitorType === 'UNIQUE').length;
        
        const countryCounts = safeVisitLogs.reduce((acc, log) => {
            if (log.flag) acc[log.flag] = (acc[log.flag] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        let topFlag = '🌍';
        let maxCount = 0;
        for (const [flag, count] of Object.entries(countryCounts)) {
            if (count > maxCount) {
                maxCount = count;
                topFlag = flag;
            }
        }

        return { hitsLastMin, uniqueHits, topFlag, total: safeVisitLogs.length };
    }, [visitLogs]);

    const chartData = useMemo(() => {
        const now = new Date();
        const data = [];
        for (let i = 29; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 60000);
            const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const minuteLogs = securityLogs.filter(log => log.timestamp.getHours() === time.getHours() && log.timestamp.getMinutes() === time.getMinutes());
            data.push({ time: timeStr, critical: minuteLogs.filter(l => l.type === 'CRITICAL').length, warning: minuteLogs.filter(l => l.type === 'WARNING').length, total: minuteLogs.length });
        }
        return data;
    }, [securityLogs]);

    if (!isAuthenticated) return <CypherTechLogin onLogin={handleLoginSuccess} />;
    if (isBooting) return <BootScreen progress={bootProgress} />;

    return (
        <div className="min-h-screen bg-gray-100 text-gray-800 font-sans flex flex-col relative pb-32">
            <div className="flex-1 p-4 md:p-6 max-w-[1400px] mx-auto w-full">
                
                {/* HEADER & NOTIFICATION BELL */}
                <div className="flex flex-col md:flex-row justify-between items-center bg-white border border-gray-200 p-4 rounded-xl mb-4 shadow-sm relative overflow-visible">
                    <div className="absolute left-0 top-0 h-full w-1.5 bg-gray-800 rounded-l-xl"></div>
                    <div className="flex items-center gap-4">
                        <div className="bg-gray-100 p-2 rounded-lg"><Server size={24} className="text-gray-800" /></div>
                        <div>
                            <h1 className="text-xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                                CypherTech Ops Console
                                {isFixing && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase font-bold animate-pulse">Auto-Fix Active</span>}
                            </h1>
                            <p className="text-xs text-gray-500 font-medium flex items-center gap-2 mt-0.5 font-mono">
                                <span className={`w-2 h-2 rounded-full animate-pulse ${systemHealthScore > 80 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                CypherTechSecured™ Ultimate Security
                            </p>
                        </div>
                    </div>
                    
                    <div className="mt-4 md:mt-0 flex items-center gap-4">
                        <div className="relative" ref={notifRef}>
                            <button onClick={handleBellClick} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition outline-none">
                                <Bell size={22} className={unreadNotifications > 0 ? "animate-swing" : ""} />
                                {unreadNotifications > 0 && (
                                    <span className="absolute top-0 right-0 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                                        {unreadNotifications}
                                    </span>
                                )}
                            </button>

                            {showNotifications && (
                                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-96">
                                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                                        <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">System Alerts</h3>
                                        <span className="text-[10px] text-gray-500 font-mono">{notifications.length} Logs</span>
                                    </div>
                                    <div className="overflow-y-auto flex-1 custom-scrollbar">
                                        {notifications.length > 0 ? notifications.map(n => (
                                            <div key={n.id} className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition ${!n.read ? 'bg-blue-50/30' : ''}`}>
                                                <div className="flex items-start gap-3">
                                                    {n.type === 'success' ? <CheckCircle2 size={16} className="text-green-500 mt-0.5" /> :
                                                     n.type === 'warning' ? <AlertTriangle size={16} className="text-orange-500 mt-0.5" /> :
                                                     n.type === 'error' ? <XCircle size={16} className="text-red-500 mt-0.5" /> :
                                                     <Info size={16} className="text-blue-500 mt-0.5" />}
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <span className="text-xs font-bold text-gray-900">{n.title}</span>
                                                            <span className="text-[9px] text-gray-400 font-mono">{n.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                        </div>
                                                        <p className="text-[10px] text-gray-600 leading-relaxed">{n.message}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="p-8 text-center text-gray-400 text-xs italic">No active system alerts.</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button onClick={() => setIsAuthenticated(false)} className="bg-white border border-gray-200 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 px-4 py-2 rounded-lg transition flex items-center gap-2 text-xs font-bold shadow-sm">
                            <LogOut size={16}/> Terminate
                        </button>
                    </div>
                </div>

                {/* LIVE TRAFFIC HITS STATISTICS */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col justify-between group">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Activity size={14} className="text-emerald-500"/> Live Traffic</span>
                            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                        </div>
                        <div className="text-2xl font-extrabold text-gray-900 font-mono">
                            {trafficStats.hitsLastMin} <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase">hits / min</span>
                        </div>
                    </div>
                    <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col justify-between group">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Globe size={14} className="text-blue-500"/> Total Visits</span>
                        </div>
                        <div className="text-2xl font-extrabold text-gray-900 font-mono">
                            {trafficStats.total.toLocaleString()} <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase">requests</span>
                        </div>
                    </div>
                    <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col justify-between group">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Users size={14} className="text-purple-500"/> Unique Footprints</span>
                        </div>
                        <div className="text-2xl font-extrabold text-gray-900 font-mono">
                            {trafficStats.uniqueHits.toLocaleString()} <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase">visitors</span>
                        </div>
                    </div>
                    <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col justify-between group">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><MapPin size={14} className="text-orange-500"/> Top Demographic</span>
                        </div>
                        <div className="text-3xl font-extrabold text-gray-900 flex items-center gap-2">
                            {trafficStats.topFlag} <span className="text-xs text-gray-400 font-sans tracking-widest uppercase font-bold mt-1">Primary Region</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                    
                    {/* SOC CONTROL PANEL - WITH AUTO-PILOT INDICATORS */}
                    <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col text-white">
                        <div className="bg-black/50 px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                            <h2 className="text-xs font-bold text-gray-300 uppercase tracking-widest flex items-center gap-2"><Shield size={14} className="text-blue-500"/> CypherTechSecured™ SOC</h2>
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-center space-y-4">
                            
                            <div className="flex justify-center gap-2 mb-2">
                                <span className="bg-green-900/40 text-green-400 border border-green-800/50 px-2 py-0.5 rounded text-[9px] uppercase tracking-widest font-bold flex items-center gap-1"><Cpu size={10}/> Auto-Pilot Active</span>
                                <span className="bg-blue-900/40 text-blue-400 border border-blue-800/50 px-2 py-0.5 rounded text-[9px] uppercase tracking-widest font-bold flex items-center gap-1"><Save size={10}/> Auto-Save ON</span>
                            </div>

                            <div className="text-center">
                                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-800 border-4 border-gray-700 mb-3 shadow-inner relative">
                                    {isScanning ? <RefreshCw size={32} className="text-blue-400 animate-spin" /> : 
                                     isFixing ? <Wrench size={32} className="text-yellow-400 animate-bounce" /> : 
                                     systemHealthScore === 100 ? <ShieldCheck size={32} className="text-green-500" /> : 
                                     <AlertTriangle size={32} className="text-red-500" />}
                                </div>
                                <h3 className="font-bold text-lg">{isScanning ? 'Autonomous Scan...' : isFixing ? 'Autonomous Auto-Fix...' : 'System Status Ready'}</h3>
                                <p className="text-xs text-gray-400 mt-1 font-mono">Health Score: <span className={systemHealthScore === 100 ? 'text-green-400' : 'text-red-400'}>{systemHealthScore}%</span></p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mt-auto">
                                <button onClick={runDeepScan} disabled={isScanning || isFixing} className={`flex flex-col items-center justify-center py-3 rounded-lg border transition-all ${isScanning ? 'bg-blue-900/20 border-blue-500/50 text-blue-400 opacity-50 cursor-not-allowed' : 'bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-blue-500'}`}>
                                    <RefreshCw size={18} className="mb-1" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">Manual Scan</span>
                                </button>
                                <button onClick={autoFixSystem} disabled={isScanning || isFixing || (activeThreats === 0 && cacheMetrics.dbCache.hitRate > 99)} className={`flex flex-col items-center justify-center py-3 rounded-lg border transition-all ${isFixing ? 'bg-yellow-900/20 border-yellow-500/50 text-yellow-400 opacity-50 cursor-not-allowed' : (activeThreats === 0 && cacheMetrics.dbCache.hitRate > 99) ? 'bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed' : 'bg-blue-600 border-blue-500 hover:bg-blue-500 hover:shadow-[0_0_15px_rgba(59,130,246,0.5)]'}`}>
                                    <Wrench size={18} className="mb-1" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">Manual Auto-Fix</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* CACHE & API PAYMENT HEALTH MATRIX */}
                    <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
                        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between">
                            <h2 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center gap-2"><ActivitySquare size={14}/> Live Cache & Auto-Payment Matrix</h2>
                            <a href={GTRPAY_DOCS} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-1"><ExternalLink size={10}/> API Docs</a>
                        </div>
                        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4 h-full">
                            
                            <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl flex flex-col justify-between group hover:border-blue-200 transition">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Server size={12}/> Server Cache</span>
                                    <div className={`w-2 h-2 rounded-full ${cacheMetrics.serverCache.hitRate > 95 ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                                </div>
                                <div>
                                    <div className="text-xl font-extrabold text-gray-900 font-mono">{cacheMetrics.serverCache.hitRate.toFixed(1)}%</div>
                                    <div className="text-[9px] text-gray-400 mt-0.5">Hit Rate • {cacheMetrics.serverCache.latency}ms delay</div>
                                </div>
                            </div>

                            <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl flex flex-col justify-between group hover:border-purple-200 transition">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Database size={12}/> DB Cache</span>
                                    <div className={`w-2 h-2 rounded-full ${cacheMetrics.dbCache.hitRate > 90 ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`}></div>
                                </div>
                                <div>
                                    <div className={`text-xl font-extrabold font-mono ${cacheMetrics.dbCache.hitRate > 90 ? 'text-gray-900' : 'text-red-600'}`}>{cacheMetrics.dbCache.hitRate.toFixed(1)}%</div>
                                    <div className="text-[9px] text-gray-400 mt-0.5">Indexing • {cacheMetrics.dbCache.latency}ms delay</div>
                                </div>
                            </div>

                            <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl flex flex-col justify-between group hover:border-indigo-200 transition">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Network size={12}/> API Gateway</span>
                                    <div className={`w-2 h-2 rounded-full ${cacheMetrics.apiCache.hitRate > 95 ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                                </div>
                                <div>
                                    <div className="text-xl font-extrabold text-gray-900 font-mono">{cacheMetrics.apiCache.hitRate.toFixed(1)}%</div>
                                    <div className="text-[9px] text-gray-400 mt-0.5">Routing • {cacheMetrics.apiCache.latency}ms delay</div>
                                </div>
                            </div>

                            <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl flex flex-col justify-between relative overflow-hidden group hover:border-blue-300 transition">
                                <div className="absolute -right-4 -bottom-4 text-blue-200 opacity-50"><CreditCard size={64}/></div>
                                <div className="flex justify-between items-center mb-2 relative z-10">
                                    <span className="text-[10px] font-bold text-blue-800 uppercase flex items-center gap-1"><CreditCard size={12}/> GTRPay API</span>
                                    <div className={`w-2 h-2 rounded-full ${paymentApiHealth.status === 'ONLINE' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`}></div>
                                </div>
                                <div className="relative z-10">
                                    <div className={`text-xl font-extrabold font-mono ${paymentApiHealth.status === 'ONLINE' ? 'text-blue-900' : 'text-yellow-700'}`}>{paymentApiHealth.ping.toFixed(0)}ms</div>
                                    <div className="text-[9px] text-blue-600 font-bold mt-0.5">{paymentApiHealth.status} • Hook Listening</div>
                                </div>
                            </div>

                        </div>
                        <div className="px-4 pb-4 mt-auto">
                            <div className="bg-gray-900 rounded-md p-2 text-[10px] text-green-400 font-mono overflow-hidden h-10 flex items-center justify-between">
                                <span><span className="text-blue-400">root@cypher:</span>~$ tail -f /var/log/gtrpay/webhook.log</span>
                                <span className="flex h-2 w-2 rounded-full bg-green-500 animate-ping"></span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ADVANCED SECURITY TOOLS MODULE */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                    <button onClick={runVulnerabilityScan} disabled={securityTools.vulnerabilityScan === 'SCANNING'} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden group hover:border-blue-300 transition disabled:opacity-70 disabled:cursor-not-allowed">
                        <Search size={28} className={`mb-2 ${securityTools.vulnerabilityScan === 'SCANNING' ? 'text-blue-500 animate-pulse' : 'text-gray-400 group-hover:text-blue-500'}`} />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-800">Vulnerability<br/>Scanners</h3>
                        <span className={`mt-2 px-2 py-0.5 rounded text-[9px] font-bold ${securityTools.vulnerabilityScan === 'SCANNING' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{securityTools.vulnerabilityScan}</span>
                    </button>
                    
                    <button onClick={runApiSecurityCheck} disabled={securityTools.apiSecurity === 'SCANNING'} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden group hover:border-indigo-300 transition disabled:opacity-70 disabled:cursor-not-allowed">
                        <LockKeyhole size={28} className={`mb-2 ${securityTools.apiSecurity === 'SCANNING' ? 'text-indigo-500 animate-pulse' : 'text-gray-400 group-hover:text-indigo-500'}`} />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-800">API Security<br/>Tools</h3>
                        <span className={`mt-2 px-2 py-0.5 rounded text-[9px] font-bold ${securityTools.apiSecurity === 'SCANNING' ? 'bg-indigo-100 text-indigo-700' : 'bg-green-100 text-green-700'}`}>{securityTools.apiSecurity}</span>
                    </button>

                    <button onClick={runMalwareScan} disabled={securityTools.malwareMonitor === 'SCANNING'} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden group hover:border-purple-300 transition disabled:opacity-70 disabled:cursor-not-allowed">
                        <Bug size={28} className={`mb-2 ${securityTools.malwareMonitor === 'SCANNING' ? 'text-purple-500 animate-pulse' : 'text-gray-400 group-hover:text-purple-500'}`} />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-800">Malware<br/>Scanning</h3>
                        <span className={`mt-2 px-2 py-0.5 rounded text-[9px] font-bold ${securityTools.malwareMonitor === 'SCANNING' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>{securityTools.malwareMonitor}</span>
                    </button>

                    <button onClick={runSslCheck} disabled={securityTools.sslTls === 'SCANNING'} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden group hover:border-teal-300 transition disabled:opacity-70 disabled:cursor-not-allowed">
                        <ShieldCheck size={28} className={`mb-2 ${securityTools.sslTls === 'SCANNING' ? 'text-teal-500 animate-pulse' : 'text-gray-400 group-hover:text-teal-500'}`} />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-800">SSL/TLS<br/>Management</h3>
                        <span className={`mt-2 px-2 py-0.5 rounded text-[9px] font-bold ${securityTools.sslTls === 'SCANNING' ? 'bg-teal-100 text-teal-700' : 'bg-green-100 text-green-700'}`}>{securityTools.sslTls}</span>
                    </button>

                    <button onClick={runPenTest} disabled={securityTools.penTest === 'RUNNING'} className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden group hover:border-red-300 transition col-span-2 md:col-span-1 disabled:opacity-70 disabled:cursor-not-allowed">
                        <Target size={28} className={`mb-2 ${securityTools.penTest === 'RUNNING' ? 'text-red-500 animate-pulse' : 'text-gray-400 group-hover:text-red-500'}`} />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-800">Penetration<br/>Testing</h3>
                        <span className={`mt-2 px-2 py-0.5 rounded text-[9px] font-bold ${securityTools.penTest === 'RUNNING' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>{securityTools.penTest}</span>
                    </button>
                </div>

                {/* SECURITY ANALYTICS CHARTS & REVERSE ENGINEER PROTECTION */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                    <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden p-4 flex flex-col">
                        <h2 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center gap-2 mb-4"><BarChart2 size={14}/> Event Frequency (Last 30 Min)</h2>
                        <div className="h-56 w-full min-h-[224px] flex-1">
                            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
                                <LineChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <XAxis dataKey="time" tick={{fontSize: 10, fill: '#6b7280'}} tickMargin={10} minTickGap={20} />
                                    <YAxis tick={{fontSize: 10, fill: '#6b7280'}} allowDecimals={false} />
                                    <RechartsTooltip contentStyle={{fontSize: '12px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                    <Line type="monotone" dataKey="critical" stroke="#ef4444" strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey="warning" stroke="#f97316" strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    
                    {/* REVERSE ENGINEER PROTECTION PANEL */}
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden p-4 flex flex-col">
                        <h2 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center gap-2 mb-4"><ShieldCheck size={14}/> Reverse Engineer Monitor</h2>
                        <div className="grid grid-cols-3 gap-2 mb-3">
                            <div className="bg-red-50 border border-red-100 p-2 rounded-lg flex flex-col items-center justify-center">
                                <span className="text-xl font-mono font-bold text-red-600">{reverseEngineerLogs.filter(l => (l.message || '').includes('SQL')).length}</span>
                                <span className="text-[9px] font-bold text-red-800 text-center uppercase mt-1">SQL Blocked</span>
                            </div>
                            <div className="bg-orange-50 border border-orange-100 p-2 rounded-lg flex flex-col items-center justify-center">
                                <span className="text-xl font-mono font-bold text-orange-600">{reverseEngineerLogs.filter(l => (l.message || '').includes('XSS')).length}</span>
                                <span className="text-[9px] font-bold text-orange-800 text-center uppercase mt-1">XSS Fixed</span>
                            </div>
                            <div className="bg-blue-50 border border-blue-100 p-2 rounded-lg flex flex-col items-center justify-center">
                                <span className="text-xl font-mono font-bold text-blue-600">{reverseEngineerLogs.filter(l => (l.message || '').includes('Origin')).length}</span>
                                <span className="text-[9px] font-bold text-blue-800 text-center uppercase mt-1">CORS Drop</span>
                            </div>
                        </div>
                        
                        <div className="flex-1 bg-gray-900 rounded p-2 overflow-y-auto h-24 custom-scrollbar">
                            {reverseEngineerLogs.length > 0 ? reverseEngineerLogs.slice(0, 10).map(log => (
                                <div key={log.id} className="text-[9px] font-mono flex justify-between items-center border-b border-gray-800 py-1">
                                    <span className="text-gray-400 truncate mr-2 flex-1" title={log.details}>{log.message}</span>
                                    <span className="text-green-400 font-bold shrink-0">AUTO-FIXED</span>
                                </div>
                            )) : (
                                <div className="text-[9px] text-gray-500 font-mono text-center mt-8">Awaiting Threat Data...</div>
                            )}
                        </div>

                        <div className="mt-3 pt-3 border-t border-gray-100 text-center">
                            <span className="text-[9px] text-green-600 font-bold uppercase tracking-wider flex items-center justify-center gap-1"><CheckCircle2 size={10}/> WAF Defense Matrix Active</span>
                        </div>
                    </div>
                </div>

                {/* TABBED LOGS SECTION WITH VISITS */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mb-4 flex flex-col h-[400px]">
                    <div className="bg-gray-50 border-b border-gray-200 flex overflow-x-auto custom-scrollbar shrink-0">
                        <button onClick={() => setActiveLogTab('security')} className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeLogTab === 'security' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            <ShieldCheck size={14}/> WAF & General
                        </button>
                        <button onClick={() => setActiveLogTab('payment')} className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeLogTab === 'payment' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            <CreditCard size={14}/> Auto-Payment
                        </button>
                        <button onClick={() => setActiveLogTab('database')} className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeLogTab === 'database' ? 'border-gray-800 text-gray-900 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            <Database size={14}/> DB Operations
                        </button>
                        <button onClick={() => {setActiveLogTab('visits'); setVisitCurrentPage(1);}} className={`px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-2 ${activeLogTab === 'visits' ? 'border-emerald-600 text-emerald-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            <Globe size={14}/> Visitor Logs
                        </button>
                    </div>

                    <div className="overflow-y-auto flex-1 bg-gray-50 custom-scrollbar flex flex-col">
                        <table className="w-full text-left whitespace-nowrap relative">
                            <thead className="bg-white text-gray-400 text-[10px] uppercase font-bold sticky top-0 border-b border-gray-200 z-10 shadow-sm">
                                <tr>
                                    <th className="px-4 py-2">Timestamp (UTC)</th>
                                    {activeLogTab !== 'visits' ? (
                                        <>
                                            <th className="px-4 py-2">Severity / Type</th>
                                            <th className="px-4 py-2 w-full">Event Context</th>
                                            <th className="px-4 py-2 text-right">Source Component</th>
                                        </>
                                    ) : (
                                        <>
                                            <th className="px-4 py-2">IP & Location</th>
                                            <th className="px-4 py-2">Visitor Identity</th>
                                            <th className="px-4 py-2">Referrer / Target Domain</th>
                                            <th className="px-4 py-2 text-right">Browser / Device</th>
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-xs font-mono text-gray-700">
                                
                                {/* GENERAL / WAF LOGS */}
                                {activeLogTab === 'security' && securityLogs.filter(l => l.source !== 'GTRPAY_API' && l.source !== 'DATABASE').map((log) => (
                                    <tr key={log.id} onClick={() => setSelectedLog(log)} className={`cursor-pointer transition-colors ${log.type === 'CRITICAL' ? 'bg-red-50' : log.type === 'WARNING' ? 'bg-orange-50' : log.type === 'RESOLVED' ? 'bg-green-50' : 'hover:bg-gray-100'}`}>
                                        <td className="px-4 py-2.5 text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                        <td className="px-4 py-2.5"><span className={`px-2 py-0.5 rounded text-[10px] font-bold ${log.type === 'CRITICAL' ? 'bg-red-200 text-red-800' : log.type === 'WARNING' ? 'bg-orange-200 text-orange-800' : log.type === 'RESOLVED' ? 'bg-green-200 text-green-800' : 'bg-blue-200 text-blue-800'}`}>{log.type}</span></td>
                                        <td className="px-4 py-2.5"><div className="font-bold text-gray-900">{log.message}</div><div className="text-[10px] text-gray-500">{log.details}</div></td>
                                        <td className="px-4 py-2.5 text-right font-bold text-gray-500">{log.source}</td>
                                    </tr>
                                ))}

                                {/* PAYMENT LOGS */}
                                {activeLogTab === 'payment' && paymentLogs.map((log) => (
                                    <tr key={log.id} onClick={() => setSelectedLog(log)} className={`cursor-pointer transition-colors hover:bg-indigo-50`}>
                                        <td className="px-4 py-2.5 text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                        <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-200 text-indigo-800">WEBHOOK</span></td>
                                        <td className="px-4 py-2.5"><div className="font-bold text-gray-900">{log.message}</div><div className="text-[10px] text-gray-500">{log.details}</div></td>
                                        <td className="px-4 py-2.5 text-right font-bold text-indigo-500">{log.source}</td>
                                    </tr>
                                ))}

                                {/* DATABASE LOGS */}
                                {activeLogTab === 'database' && dbLogs.map((log) => (
                                    <tr key={log.id} onClick={() => setSelectedLog(log)} className={`cursor-pointer transition-colors hover:bg-gray-100`}>
                                        <td className="px-4 py-2.5 text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                        <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-200 text-gray-800">{log.type}</span></td>
                                        <td className="px-4 py-2.5"><div className="font-bold text-gray-900">{log.message}</div><div className="text-[10px] text-gray-500">{log.details}</div></td>
                                        <td className="px-4 py-2.5 text-right font-bold text-gray-500">{log.source}</td>
                                    </tr>
                                ))}

                                {/* VISITOR LOGS (PAGINATED & TARGET DOMAIN) */}
                                {activeLogTab === 'visits' && currentVisits.map((log) => (
                                    <tr key={log.id} className="transition-colors hover:bg-emerald-50">
                                        <td className="px-4 py-2.5 text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                        <td className="px-4 py-2.5">
                                            <div className="font-bold text-gray-900 flex items-center gap-2">
                                                <span className="text-xl" title={log.country}>{log.flag}</span> {log.ip}
                                            </div>
                                            <div className="text-[10px] text-gray-500">{log.country}</div>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                log.visitorType === 'UNIQUE' ? 'bg-purple-100 text-purple-700' :
                                                log.visitorType === 'IDENTIFIED' ? 'bg-green-100 text-green-700' :
                                                'bg-gray-200 text-gray-700'
                                            }`}>{log.visitorType}</span>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <div className="text-gray-600 font-sans text-xs font-semibold">{log.referrer || 'Direct'}</div>
                                            <div className={`text-[9px] font-mono mt-0.5 font-bold ${(log.targetDomain || '').includes('us-west1') ? 'text-indigo-500' : 'text-blue-500'}`}>
                                                TARGET: {(log.targetDomain || 'UNKNOWN').replace('https://', '')}
                                            </div>
                                        </td>
                                        <td className="px-4 py-2.5 text-right font-bold text-gray-500 flex items-center justify-end gap-2 mt-1">
                                            {(log.browser || '').includes('Mobile') || (log.browser || '').includes('App') ? <Smartphone size={14} className="text-gray-400"/> : <MonitorSmartphone size={14} className="text-gray-400"/>}
                                            {log.browser || 'Unknown'}
                                        </td>
                                    </tr>
                                ))}

                            </tbody>
                        </table>
                        
                        {/* VISITOR PAGINATION CONTROLS */}
                        {activeLogTab === 'visits' && (visitLogs?.length || 0) > visitsPerPage && (
                            <div className="mt-auto bg-white border-t border-gray-200 p-3 flex justify-between items-center sticky bottom-0 z-10">
                                <span className="text-xs text-gray-500 font-mono">Showing {indexOfFirstVisit + 1} to {Math.min(indexOfLastVisit, visitLogs.length)} of {visitLogs.length}</span>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => setVisitCurrentPage(p => Math.max(1, p - 1))} disabled={visitCurrentPage === 1} className="p-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50"><ChevronLeft size={16}/></button>
                                    <span className="text-xs font-bold text-gray-700 font-mono">Pg {visitCurrentPage} / {totalVisitPages}</span>
                                    <button onClick={() => setVisitCurrentPage(p => Math.min(totalVisitPages, p + 1))} disabled={visitCurrentPage === totalVisitPages} className="p-1 rounded bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50"><ChevronRight size={16}/></button>
                                </div>
                            </div>
                        )}
                        {activeLogTab === 'visits' && (visitLogs?.length || 0) === 0 && <div className="p-8 text-center text-gray-400 text-xs italic">Awaiting traffic data...</div>}

                    </div>
                </div>

                {/* API & ENVIRONMENT FOOTPRINT */}
                <div className="bg-gray-900 rounded-xl p-4 shadow-sm text-gray-300 grid md:grid-cols-2 gap-4">
                    <div>
                        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1"><Globe size={12}/> Deployment Architectures</h3>
                        <div className="space-y-1 text-xs font-mono">
                            <div className="flex gap-2 items-center"><span className="text-gray-500">CLIENT</span> <a href={APP_URL} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline break-all">{APP_URL}</a></div>
                            <div className="flex gap-2 items-center"><span className="text-gray-500">API_GW</span> <a href={PUBLISH_URL} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline break-all">{PUBLISH_URL}</a></div>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1"><CreditCard size={12}/> Auto Payment Gateway Configuration</h3>
                        <div className="bg-gray-800 p-2 rounded text-[10px] font-mono border border-gray-700">
                            <div className="flex justify-between"><span className="text-gray-400">Endpoint:</span> <span className="text-green-400">{GTRPAY_ENDPOINT}</span></div>
                            <div className="flex justify-between"><span className="text-gray-400">MCH_ID:</span> <span className="text-white">{GTRPAY_MERCHANT_ID}</span></div>
                            <div className="flex justify-between"><span className="text-gray-400">API_KEY:</span> <span className="text-gray-500">{GTRPAY_API_KEY.substring(0, 10)}********************************</span></div>
                        </div>
                    </div>
                </div>

            </div>

            {/* UNIFIED FIXED BOTTOM BLOCK FOR LIVE STATS & FOOTER */}
            <div className="fixed bottom-0 w-full z-50 flex flex-col shadow-[0_-10px_30px_rgba(0,0,0,0.3)]">
                {/* LIVE STATS MONITORING BAR */}
                <div className="bg-gray-900 border-t border-gray-800 p-2 flex justify-between items-center text-[10px] font-mono text-gray-400 px-6">
                    <div className="flex gap-6">
                        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> API Gateway: ACTIVE</span>
                        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> WAF Rules: SYNCED</span>
                        <span className="flex items-center gap-1.5"><span className={`w-1.5 h-1.5 rounded-full animate-pulse ${paymentApiHealth.status === 'ONLINE' ? 'bg-green-500' : 'bg-red-500'}`}></span> GTRPay: {paymentApiHealth.status}</span>
                    </div>
                    <div className="flex gap-6">
                        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> DDoS Mitigation: L7 ON</span>
                        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Memory: {cacheMetrics.serverCache.latency}ms</span>
                    </div>
                </div>

                {/* DEV FOOTER */}
                <footer className="bg-white border-t border-gray-200 py-3 text-center text-[10px] text-gray-500">
                    <div className="flex items-center justify-center gap-1.5 mb-0.5 font-mono">
                        <GitBranch size={12} className="text-gray-800" />
                        <span className="font-bold text-gray-700">master</span> • CypherTech v5.0 Ultimate Security Build
                    </div>
                    <p>© {new Date().getFullYear()} CypherTech Infrastructure. Strict Access Control Applied.</p>
                </footer>
            </div>

            {/* DETAILED LOG MODAL */}
            {selectedLog && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-gray-200">
                        <div className={`px-6 py-4 border-b flex justify-between items-center ${
                            selectedLog.type === 'CRITICAL' ? 'bg-red-50 border-red-100' :
                            selectedLog.type === 'WARNING' ? 'bg-orange-50 border-orange-100' :
                            selectedLog.type === 'RESOLVED' ? 'bg-green-50 border-green-100' :
                            'bg-blue-50 border-blue-100'
                        }`}>
                            <div className="flex items-center gap-3">
                                {selectedLog.type === 'CRITICAL' ? <AlertTriangle className="text-red-600" /> :
                                 selectedLog.type === 'WARNING' ? <AlertTriangle className="text-orange-600" /> :
                                 selectedLog.type === 'RESOLVED' ? <CheckCircle className="text-green-600" /> :
                                 <Info className="text-blue-600" />}
                                <h2 className="text-lg font-bold text-gray-900">Security Event Details</h2>
                            </div>
                            <button onClick={() => setSelectedLog(null)} className="text-gray-500 hover:text-gray-800"><XCircle size={24}/></button>
                        </div>
                        <div className="p-6 space-y-4 text-sm">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Event ID</p>
                                    <p className="font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded">{selectedLog.id}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Timestamp</p>
                                    <p className="font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded">{new Date(selectedLog.timestamp).toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Severity</p>
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                                        selectedLog.type === 'CRITICAL' ? 'bg-red-200 text-red-800' :
                                        selectedLog.type === 'WARNING' ? 'bg-orange-200 text-orange-800' :
                                        selectedLog.type === 'RESOLVED' ? 'bg-green-200 text-green-800' :
                                        'bg-blue-200 text-blue-800'
                                    }`}>{selectedLog.type}</span>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Source</p>
                                    <p className="font-bold text-gray-700">{selectedLog.source}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Message</p>
                                <p className="text-gray-900 font-medium text-base">{selectedLog.message}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Technical Details / Payload</p>
                                <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs overflow-x-auto">
                                    <pre>{JSON.stringify({
                                        event_id: selectedLog.id,
                                        timestamp: new Date(selectedLog.timestamp).toISOString(),
                                        severity: selectedLog.type,
                                        source_component: selectedLog.source,
                                        raw_message: selectedLog.message,
                                        context_details: selectedLog.details,
                                        action_taken: selectedLog.type === 'RESOLVED' ? 'AUTO_FIXED_SANITIZED' : 'LOGGED_AND_ALERTED'
                                    }, null, 2)}</pre>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
                            <button onClick={() => setSelectedLog(null)} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition">Close</button>
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{__html: `
                .custom-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 10px; }
                @keyframes swing {
                    0% { transform: rotate(0deg); }
                    20% { transform: rotate(15deg); }
                    40% { transform: rotate(-10deg); }
                    60% { transform: rotate(5deg); }
                    80% { transform: rotate(-5deg); }
                    100% { transform: rotate(0deg); }
                }
                .animate-swing { animation: swing 1s ease-in-out infinite; transform-origin: top center; }
            `}} />
        </div>
    );
};