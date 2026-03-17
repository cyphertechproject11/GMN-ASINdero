import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, writeBatch, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { User, Product, Order, FinancialRequest, TransactionHistory, SystemSettings, SocialTask, TaskSubmission, Testimony, ProductReview, ActivationCode, CodeRequest, ChatMessage, MarketingTool, SupportTicket, NewsItem, InventoryLog, Notification } from '../types';

// Helper to generate IDs
const generateId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

export const claimManagerBonusBackend = async (userId: string, bonusId: string, lockId: string, amount: number, description: string) => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;
    const user = userSnap.data() as User;

    if (user.receivedManagerBonusIds?.includes(bonusId)) return;

    let frozen = user.balances.frozen || 0;
    let lockedBalances = user.lockedBalances || [];

    if (lockId && lockId !== 'retroactive') {
        lockedBalances = lockedBalances.filter(lb => lb.id !== lockId);
        if (frozen >= amount) frozen -= amount;
        else frozen = 0;
    }

    const batch = writeBatch(db);
    batch.update(userRef, {
        'balances.wallet': (user.balances.wallet || 0) + amount,
        'balances.frozen': frozen,
        totalEarnings: (user.totalEarnings || 0) + amount,
        receivedManagerBonusIds: [...(user.receivedManagerBonusIds || []), bonusId],
        lockedBalances
    });

    const wtRef = doc(collection(db, 'walletHistory'));
    batch.set(wtRef, {
        id: wtRef.id, userId, amount, type: 'MANAGER_BONUS', description: `CLAIMED: ${description}`, createdAt: new Date().toISOString()
    });

    const notifRef = doc(collection(db, 'notifications'));
    batch.set(notifRef, {
        id: notifRef.id, userId, title: "Manager Bonus Claimed!", message: `₱${(amount || 0).toLocaleString()} has been securely added to your wallet!`, type: 'SUCCESS', read: false, createdAt: new Date().toISOString()
    });

    await batch.commit();
};

export const triggerManagerBonusCheck = async (triggerUserId: string) => {
    // Simplified for prototype: skipping complex recursive checks
};

export const activateAccount = async (userId: string, codeString: string) => {
    const codesSnap = await getDocs(query(collection(db, 'activationCodes'), where('code', '==', codeString), where('status', '==', 'UNUSED')));
    if (codesSnap.empty) throw new Error("Invalid or used activation code");
    const codeDoc = codesSnap.docs[0];
    const code = codeDoc.data() as ActivationCode;

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) throw new Error("User not found");
    const user = userSnap.data() as User;

    const batch = writeBatch(db);
    batch.update(codeDoc.ref, { status: 'USED', usedBy: userId, usedAt: new Date().toISOString() });
    batch.update(userRef, { status: 'ACTIVE', 'balances.activation': (user.balances.activation || 0) + code.amount });

    const wtRef = doc(collection(db, 'walletHistory'));
    batch.set(wtRef, { id: wtRef.id, userId, amount: code.amount, type: 'ACTIVATION_BONUS', description: `Product Credits from Activation (${code.code})`, createdAt: new Date().toISOString() });

    const notifRef = doc(collection(db, 'notifications'));
    batch.set(notifRef, { id: notifRef.id, userId, title: "Account Activated!", message: `Your account is now ACTIVE. You received ₱${(code.amount || 0).toLocaleString()} Product Credits.`, type: 'SUCCESS', read: false, createdAt: new Date().toISOString() });

    await batch.commit();
    return true;
};

export const register = async (userData: any) => {
    const username = (userData.username || userData.name || userData.email || `user${Date.now()}`).toString().trim();
    const usersSnap = await getDocs(query(collection(db, 'users'), where('username', '==', username)));
    if (!usersSnap.empty) throw new Error("Username already exists.");

    const newUserId = `u_${Date.now()}`;
    const newUser: User = {
        id: newUserId, role: 'MEMBER', status: 'PENDING', username,
        passwordHash: userData.passwordHash || userData.password || '123456',
        fullName: userData.fullName || username, email: userData.email || `${username}@asindero.com`,
        phoneNumber: userData.phoneNumber || '', address: userData.address || '',
        sponsorId: userData.sponsorId || null, rank: 'Seedling',
        balances: { wallet: 0, activation: 0, points: 0, frozen: 0 },
        totalEarnings: 0, totalPointsEarned: 0, currentMonthPv: 0,
        joinedAt: new Date().toISOString(), lastPvCheck: new Date().toISOString(),
        claimedTaskIds: [], wishlist: [], receivedManagerBonusIds: [], lockedBalances: []
    };

    await setDoc(doc(db, 'users', newUserId), newUser);
    return newUser;
};

export const processPurchaseDeduction = async (userId: string, amount: number, description: string) => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;
    const user = userSnap.data() as User;

    let remaining = amount;
    let activationDeducted = 0;
    let walletDeducted = 0;

    if (user.balances.activation > 0) {
        if (user.balances.activation >= remaining) {
            activationDeducted = remaining;
            remaining = 0;
        } else {
            activationDeducted = user.balances.activation;
            remaining -= activationDeducted;
        }
    }

    if (remaining > 0) {
        walletDeducted = remaining > user.balances.wallet ? user.balances.wallet : remaining;
    }

    const batch = writeBatch(db);
    batch.update(userRef, {
        'balances.activation': user.balances.activation - activationDeducted,
        'balances.wallet': user.balances.wallet - walletDeducted
    });

    if (activationDeducted > 0) {
        const wtRef1 = doc(collection(db, 'walletHistory'));
        batch.set(wtRef1, { id: wtRef1.id, userId, amount: -activationDeducted, type: 'PURCHASE', description: `${description} (Used Product Credits)`, createdAt: new Date().toISOString() });
    }
    if (walletDeducted > 0) {
        const wtRef2 = doc(collection(db, 'walletHistory'));
        batch.set(wtRef2, { id: wtRef2.id, userId, amount: -walletDeducted, type: 'PURCHASE', description: `${description} (Used Wallet)`, createdAt: new Date().toISOString() });
    }

    await batch.commit();
};

export const addWalletTransaction = async (userId: string, amount: number, type: any, description: string) => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;
    const user = userSnap.data() as User;

    const batch = writeBatch(db);
    batch.update(userRef, { 'balances.wallet': user.balances.wallet + amount });
    
    const wtRef = doc(collection(db, 'walletHistory'));
    batch.set(wtRef, { id: wtRef.id, userId, amount, type, description, createdAt: new Date().toISOString() });
    await batch.commit();
};

export const addOrder = async (orderData: Partial<Order>) => {
    const orderId = orderData.id || generateId('ord');
    const newOrder = { ...orderData, id: orderId, createdAt: new Date().toISOString() };
    await setDoc(doc(db, 'orders', orderId), newOrder);
};

export const updateOrderStatus = async (id: string, status: any, trackingNumber?: string, courier?: string, shippingFee?: number, shippingFeeMethod?: any) => {
    const updates: any = { status };
    if (trackingNumber !== undefined) updates.trackingNumber = trackingNumber;
    if (courier !== undefined) updates.courier = courier;
    if (shippingFee !== undefined) updates.shippingFee = shippingFee;
    if (shippingFeeMethod !== undefined) updates.shippingFeeMethod = shippingFeeMethod;
    await updateDoc(doc(db, 'orders', id), updates);
};

export const processTaskSubmission = async (id: string, approve: boolean, reason?: string) => {
    const subRef = doc(db, 'taskSubmissions', id);
    const subSnap = await getDoc(subRef);
    if (!subSnap.exists()) return;
    const sub = subSnap.data() as TaskSubmission;

    if (sub.status === 'PENDING') {
        const batch = writeBatch(db);
        batch.update(subRef, { status: approve ? 'APPROVED' : 'REJECTED', description: reason || sub.description });

        if (approve) {
            const userRef = doc(db, 'users', sub.userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const user = userSnap.data() as User;
                const reward = sub.rewardPoints || 0;
                batch.update(userRef, { 'balances.points': (user.balances.points || 0) + reward, totalPointsEarned: (user.totalPointsEarned || 0) + reward });
                
                const ptRef = doc(collection(db, 'pointTransactions'));
                batch.set(ptRef, { id: ptRef.id, userId: sub.userId, amount: reward, type: 'EARNED', description: `Task Approved: ${sub.platform}`, createdAt: new Date().toISOString() });
            }
        }
        await batch.commit();
    }
};

export const processTestimony = async (id: string, approve: boolean, reason?: string) => {
    const testRef = doc(db, 'testimonies', id);
    const testSnap = await getDoc(testRef);
    if (!testSnap.exists()) return;
    const test = testSnap.data() as Testimony;

    if (test.status === 'PENDING') {
        const batch = writeBatch(db);
        batch.update(testRef, { status: approve ? 'APPROVED' : 'REJECTED' });

        if (approve) {
            const userRef = doc(db, 'users', test.userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const user = userSnap.data() as User;
                const reward = 50; // default
                batch.update(userRef, { 'balances.points': (user.balances.points || 0) + reward, totalPointsEarned: (user.totalPointsEarned || 0) + reward });
                
                const ptRef = doc(collection(db, 'pointTransactions'));
                batch.set(ptRef, { id: ptRef.id, userId: test.userId, amount: reward, type: 'EARNED', description: `Testimony Approved`, createdAt: new Date().toISOString() });
            }
        }
        await batch.commit();
    }
};

export const convertPoints = async (userId: string, points: number, cashValue: number) => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;
    const user = userSnap.data() as User;

    if (user.balances.points >= points) {
        const batch = writeBatch(db);
        batch.update(userRef, {
            'balances.points': user.balances.points - points,
            'balances.wallet': user.balances.wallet + cashValue
        });

        const ptRef = doc(collection(db, 'pointTransactions'));
        batch.set(ptRef, { id: ptRef.id, userId, amount: -points, type: 'CONVERTED', description: 'Points Converted to Cash', createdAt: new Date().toISOString() });

        const wtRef = doc(collection(db, 'walletHistory'));
        batch.set(wtRef, { id: wtRef.id, userId, amount: cashValue, type: 'CONVERTED', description: 'Cash from Points Conversion', createdAt: new Date().toISOString() });

        await batch.commit();
    }
};

export const createNotification = async (userId: string, title: string, message: string, type: 'INFO'|'SUCCESS'|'WARNING'|'ERROR' = 'INFO') => {
    const notifRef = doc(collection(db, 'notifications'));
    await setDoc(notifRef, { id: notifRef.id, userId, title, message, type, read: false, createdAt: new Date().toISOString() });
};

export const updateUser = async (id: string, data: Partial<User>) => {
    await updateDoc(doc(db, 'users', id), data);
};

export const addProduct = async (data: Partial<Product>) => {
    const id = generateId('p');
    await setDoc(doc(db, 'products', id), { ...data, id });
};

export const updateProduct = async (id: string, data: Partial<Product>) => {
    await updateDoc(doc(db, 'products', id), data);
};

export const deleteProduct = async (id: string) => {
    await deleteDoc(doc(db, 'products', id));
};

export const adjustStock = async (id: string, qty: number, type: any, reason: string, user: string) => {
    const pRef = doc(db, 'products', id);
    const pSnap = await getDoc(pRef);
    if (pSnap.exists()) {
        const p = pSnap.data() as Product;
        const batch = writeBatch(db);
        batch.update(pRef, { stock: p.stock + (type === 'STOCK_IN' ? qty : -qty) });
        
        const logRef = doc(collection(db, 'inventoryLogs'));
        batch.set(logRef, { id: logRef.id, productId: id, productName: p.name, type, quantity: qty, reason, performedBy: user, date: new Date().toISOString() });
        await batch.commit();
    }
};

export const requestWithdrawal = async (userId: string, username: string, amount: number, method: string, accountName: string, accountNumber: string) => {
    const id = generateId('w');
    await setDoc(doc(db, 'withdrawals', id), { id, userId, username, amount, fee: 0, netAmount: amount, type: 'WITHDRAWAL', status: 'PENDING', method, accountName, accountNumber, createdAt: new Date().toISOString() });
};

export const processWithdrawal = async (id: string, approve: boolean, reason?: string) => {
    const wRef = doc(db, 'withdrawals', id);
    const wSnap = await getDoc(wRef);
    if (!wSnap.exists()) return;
    const w = wSnap.data() as FinancialRequest;

    if (w.status === 'PENDING') {
        const batch = writeBatch(db);
        batch.update(wRef, { status: approve ? 'APPROVED' : 'REJECTED' });

        if (approve) {
            const userRef = doc(db, 'users', w.userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const user = userSnap.data() as User;
                const actualAmount = user.balances.wallet < w.amount ? user.balances.wallet : w.amount;
                batch.update(userRef, { 'balances.wallet': user.balances.wallet - actualAmount });
                
                const wtRef = doc(collection(db, 'walletHistory'));
                batch.set(wtRef, { id: wtRef.id, userId: w.userId, amount: -actualAmount, type: 'WITHDRAWAL', description: `Withdrawal via ${w.method}`, createdAt: new Date().toISOString() });
            }
        }
        await batch.commit();
    }
};

export const requestDeposit = async (userId: string, username: string, amount: number, method: string, senderName: string, referenceNumber: string) => {
    const id = generateId('d');
    await setDoc(doc(db, 'deposits', id), { id, userId, username, amount, type: 'DEPOSIT', status: 'PENDING', method, accountName: senderName, referenceNumber, createdAt: new Date().toISOString() });
    return id;
};

export const processDeposit = async (id: string, approve: boolean, reason?: string) => {
    const dRef = doc(db, 'deposits', id);
    const dSnap = await getDoc(dRef);
    if (!dSnap.exists()) return;
    const d = dSnap.data() as FinancialRequest;

    if (d.status === 'PENDING') {
        const batch = writeBatch(db);
        batch.update(dRef, { status: approve ? 'APPROVED' : 'REJECTED' });

        if (approve) {
            const userRef = doc(db, 'users', d.userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const user = userSnap.data() as User;
                batch.update(userRef, { 'balances.wallet': user.balances.wallet + d.amount });
                
                const wtRef = doc(collection(db, 'walletHistory'));
                batch.set(wtRef, { id: wtRef.id, userId: d.userId, amount: d.amount, type: 'DEPOSIT', description: `Deposit via ${d.method}`, createdAt: new Date().toISOString() });
            }
        }
        await batch.commit();
    }
};

export const addSocialTask = async (data: SocialTask) => {
    const id = generateId('st');
    await setDoc(doc(db, 'socialTasks', id), { ...data, id });
};

export const deleteSocialTask = async (id: string) => {
    await deleteDoc(doc(db, 'socialTasks', id));
};

export const submitTask = async (userId: string, username: string, taskId: string, platform: string, description: string, proofUrl: string, rewardPoints: number) => {
    const id = generateId('ts');
    await setDoc(doc(db, 'taskSubmissions', id), { id, userId, username, taskId, platform, description, proofUrl, rewardPoints, status: 'PENDING', createdAt: new Date().toISOString() });
};

export const addTestimony = async (userId: string, username: string, content: string, videoUrl?: string) => {
    const id = generateId('tst');
    await setDoc(doc(db, 'testimonies', id), { id, userId, username, content, videoUrl, status: 'PENDING', createdAt: new Date().toISOString() });
};

export const addReview = async (productId: string, userId: string, username: string, rating: number, comment: string) => {
    const id = generateId('rev');
    await setDoc(doc(db, 'reviews', id), { id, productId, userId, username, rating, comment, status: 'PENDING', createdAt: new Date().toISOString() });
};

export const processReview = async (id: string, approve: boolean) => {
    await updateDoc(doc(db, 'reviews', id), { status: approve ? 'APPROVED' : 'REJECTED' });
};

export const deleteReview = async (id: string) => {
    await deleteDoc(doc(db, 'reviews', id));
};

// FIX: Added `ownerId` parameter for proper generation
export const generateActivationCode = async (generatedBy: string, usedBy: string = '', ownerId: string = '') => {
    const id = generateId('ac');
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    await setDoc(doc(db, 'activationCodes', id), { id, code, amount: 500, status: 'UNUSED', generatedBy, usedBy, ownerId, createdAt: new Date().toISOString() });
};

export const requestCode = async (userId: string, username: string, quantity: number, totalAmount: number, method: string, senderName: string, senderAccount: string, referenceNumber: string) => {
    const id = generateId('cr');
    await setDoc(doc(db, 'codeRequests', id), { id, userId, username, quantity, totalAmount, method, senderName, senderAccount, referenceNumber, status: 'PENDING', createdAt: new Date().toISOString() });
    return id;
};

export const processCodeRequest = async (id: string, approve: boolean, reason?: string) => {
    const crRef = doc(db, 'codeRequests', id);
    const crSnap = await getDoc(crRef);
    if (!crSnap.exists()) return;
    const cr = crSnap.data() as CodeRequest;

    if (cr.status === 'PENDING') {
        const batch = writeBatch(db);
        batch.update(crRef, { status: approve ? 'APPROVED' : 'REJECTED' });

        if (approve) {
            // FIX: Retrieve exact per-code amount and set the ownerId correctly
            const codeAmount = (cr.totalAmount && cr.quantity) ? (cr.totalAmount / cr.quantity) : 500;
            
            for (let i = 0; i < cr.quantity; i++) {
                const acId = generateId(`ac_${i}`);
                const code = Math.random().toString(36).substring(2, 10).toUpperCase();
                const acRef = doc(db, 'activationCodes', acId);
                batch.set(acRef, { id: acId, code, amount: codeAmount, status: 'UNUSED', generatedBy: 'SYSTEM', usedBy: '', ownerId: cr.userId, createdAt: new Date().toISOString() });
            }
        }
        await batch.commit();
    }
};

export const sendChatMessage = async (userId: string, username: string, text: string, type: 'TEAM' | 'LIVE' = 'TEAM', effect?: string) => {
    const id = generateId('msg');
    await setDoc(doc(db, 'chatMessages', id), {
        id, userId, username, text, type, effect, timestamp: new Date().toISOString()
    });
};

export const buyChatEffect = async (userId: string, effectId: string, cost: number) => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return false;
    const user = userSnap.data() as User;

    if (user.balances.points >= cost) {
        const batch = writeBatch(db);
        batch.update(userRef, {
            'balances.points': user.balances.points - cost
        });
        
        const ptRef = doc(collection(db, 'pointTransactions'));
        batch.set(ptRef, {
            id: ptRef.id, userId, amount: -cost, type: 'SPENT', description: `Bought Chat Effect: ${effectId}`, createdAt: new Date().toISOString()
        });
        await batch.commit();
        return true;
    }
    return false;
};

export const addMarketingTool = async (data: Partial<MarketingTool>) => {
    const id = generateId('mt');
    await setDoc(doc(db, 'marketingTools', id), { ...data, id, createdAt: new Date().toISOString() });
};

export const deleteMarketingTool = async (id: string) => {
    await deleteDoc(doc(db, 'marketingTools', id));
};

export const createTicket = async (userId: string, username: string, subject: string, message: string, imageUrl?: string) => {
    const id = generateId('tkt');
    await setDoc(doc(db, 'tickets', id), {
        id, userId, username, subject, status: 'OPEN',
        messages: [{ id: generateId('msg'), senderId: userId, senderName: username, senderRole: 'USER', message, imageUrl, timestamp: new Date().toISOString() }],
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    });
};

export const replyTicket = async (id: string, message: string, senderRole: 'USER' | 'ADMIN', imageUrl?: string) => {
    const tRef = doc(db, 'tickets', id);
    const tSnap = await getDoc(tRef);
    if (!tSnap.exists()) return;
    const ticket = tSnap.data() as SupportTicket;

    const newMessage = {
        id: generateId('msg'), senderId: senderRole === 'ADMIN' ? 'admin' : ticket.userId, senderName: senderRole === 'ADMIN' ? 'Admin' : ticket.username,
        senderRole, message, imageUrl, timestamp: new Date().toISOString()
    };

    await updateDoc(tRef, {
        messages: [...ticket.messages, newMessage],
        status: senderRole === 'ADMIN' ? 'ANSWERED' : 'OPEN',
        updatedAt: new Date().toISOString()
    });
};

export const closeTicket = async (id: string) => {
    await updateDoc(doc(db, 'tickets', id), { status: 'CLOSED', updatedAt: new Date().toISOString() });
};

export const addNews = async (data: Partial<NewsItem>) => {
    const id = generateId('news');
    await setDoc(doc(db, 'news', id), { ...data, id, date: new Date().toISOString() });
};

export const deleteNews = async (id: string) => {
    await deleteDoc(doc(db, 'news', id));
};

export const markNotificationsAsRead = async (userId: string) => {
    const notifsSnap = await getDocs(query(collection(db, 'notifications'), where('userId', '==', userId), where('read', '==', false)));
    const batch = writeBatch(db);
    notifsSnap.forEach(doc => {
        batch.update(doc.ref, { read: true });
    });
    await batch.commit();
};

export const resetTransactions = async () => {
    const collectionsToClear = ['orders', 'deposits', 'withdrawals', 'pointTransactions', 'walletHistory', 'pvHistory', 'taskSubmissions', 'codeRequests', 'inventoryLogs'];
    
    for (const coll of collectionsToClear) {
        const snap = await getDocs(collection(db, coll));
        const batch = writeBatch(db);
        snap.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
    }

    const usersSnap = await getDocs(collection(db, 'users'));
    const userBatch = writeBatch(db);
    usersSnap.forEach(docSnap => {
        const u = docSnap.data() as User;
        if (u.role !== 'ADMIN') {
            userBatch.update(docSnap.ref, {
                balances: { wallet: 0, activation: 0, points: 0, frozen: 0 },
                totalEarnings: 0, totalPointsEarned: 0, currentMonthPv: 0,
                claimedTaskIds: [], receivedManagerBonusIds: [], lockedBalances: []
            });
        }
    });
    await userBatch.commit();
};

export const earnWatchPoints = async (userId: string, pts: number) => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;
    const user = userSnap.data() as User;

    const batch = writeBatch(db);
    batch.update(userRef, {
        'balances.points': (user.balances.points || 0) + pts,
        totalPointsEarned: (user.totalPointsEarned || 0) + pts
    });

    const ptRef = doc(collection(db, 'pointTransactions'));
    batch.set(ptRef, {
        id: ptRef.id, userId, amount: pts, type: 'EARNED', description: `Earned Points by Watching at Live Studio`, createdAt: new Date().toISOString()
    });

    const notifRef = doc(collection(db, 'notifications'));
    batch.set(notifRef, {
        id: notifRef.id, userId, title: "Earned Points by Watching at Live Studio", message: `You successfully claimed ${pts} points for actively watching the Live Studio!`, type: 'SUCCESS', read: false, createdAt: new Date().toISOString()
    });

    await batch.commit();
};

export const updateSettings = async (settings: Partial<SystemSettings>) => {
    await updateDoc(doc(db, 'settings', 'system'), settings);
};

export const resetSystem = async () => {
    const collectionsToClear = ['users', 'products', 'orders', 'deposits', 'withdrawals', 'pointTransactions', 'walletHistory', 'pvHistory', 'socialTasks', 'taskSubmissions', 'testimonies', 'reviews', 'activationCodes', 'codeRequests', 'chatMessages', 'marketingTools', 'tickets', 'news', 'inventoryLogs', 'notifications'];
    
    for (const coll of collectionsToClear) {
        const snap = await getDocs(collection(db, coll));
        const batch = writeBatch(db);
        snap.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
    }
};

export const redeemCode = async (codeString: string, targetUserId: string) => {
    try {
        await activateAccount(targetUserId, codeString);
        return 'SUCCESS';
    } catch (e) {
        return 'FAILED';
    }
};