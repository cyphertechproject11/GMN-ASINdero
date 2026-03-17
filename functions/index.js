const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.gtrpayWebhook = functions.https.onRequest(async (req, res) => {
    // Read payload from GTRPay webhook
    const payload = req.body;
    
    const orderId = payload.order_id;
    const status = payload.status; 

    // Process only if payment is completely successful
    if (status === 'success' && orderId) {
        try {
            // ----------------------------------------------------
            // 1. AUTO APPROVE: ACTIVATION CODE REQUESTS (Starts with cr_)
            // ----------------------------------------------------
            if (orderId.startsWith('cr_')) {
                const crRef = admin.firestore().collection('codeRequests').doc(orderId);
                const crSnap = await crRef.get();
                
                if (crSnap.exists && crSnap.data().status === 'PENDING') {
                    const cr = crSnap.data();
                    const batch = admin.firestore().batch();
                    
                    // Approve the pending request
                    batch.update(crRef, { status: 'APPROVED' });
                    
                    // Generate the codes and assign them to the buyer via ownerId
                    const codeAmount = (cr.totalAmount && cr.quantity) ? (cr.totalAmount / cr.quantity) : 500;
                    for (let i = 0; i < cr.quantity; i++) {
                        const acId = `ac_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
                        const code = Math.random().toString(36).substring(2, 10).toUpperCase();
                        const acRef = admin.firestore().collection('activationCodes').doc(acId);
                        
                        batch.set(acRef, { 
                            id: acId, code, amount: codeAmount, status: 'UNUSED', 
                            generatedBy: 'SYSTEM', usedBy: '', ownerId: cr.userId, 
                            createdAt: new Date().toISOString() 
                        });
                    }
                    await batch.commit();
                }
            } 
            // ----------------------------------------------------
            // 2. AUTO APPROVE: DEPOSIT REQUESTS (Starts with d_)
            // ----------------------------------------------------
            else if (orderId.startsWith('d_')) {
                const dRef = admin.firestore().collection('deposits').doc(orderId);
                const dSnap = await dRef.get();
                
                if (dSnap.exists && dSnap.data().status === 'PENDING') {
                    const d = dSnap.data();
                    const batch = admin.firestore().batch();
                    
                    // Approve the deposit request
                    batch.update(dRef, { status: 'APPROVED' });
                    
                    // Add funds directly to the user's wallet
                    const userRef = admin.firestore().collection('users').doc(d.userId);
                    const userSnap = await userRef.get();
                    if (userSnap.exists) {
                        const user = userSnap.data();
                        batch.update(userRef, { 'balances.wallet': (user.balances.wallet || 0) + d.amount });
                        
                        // Record wallet history transaction
                        const whRef = admin.firestore().collection('walletHistory').doc(`wh_${Date.now()}`);
                        batch.set(whRef, {
                            id: whRef.id, userId: d.userId, amount: d.amount, 
                            type: 'DEPOSIT', description: `Deposit via AutoPayment (GTRPay)`, 
                            createdAt: new Date().toISOString()
                        });
                    }
                    await batch.commit();
                }
            }
        } catch (error) {
            console.error("Webhook processing error:", error);
            return res.status(500).send("Server Error processing Webhook");
        }
    }
    
    // Always return HTTP 200 OK to GTRPay to acknowledge receipt of the webhook
    res.status(200).send("OK");
});