import { collection, doc, getDoc, getDocs, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import { User, SystemSettings } from '../types';

const INITIAL_SETTINGS: SystemSettings = {
  companyName: "GMN ASINdero",
  companyLogo: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
  companyIcon: "https://via.placeholder.com/32",
  seoDescription: "Premium MLM E-Commerce Platform offering health and wealth opportunities.",
  seoTags: "mlm, ecommerce, health, wealth, business",
  monthlyPvRequirement: 500,
  pointConversionRate: 1.0,
  activationCodePrice: 500,
  autoPaymentEnabled: false,
  manualPaymentQrCodeGcash: '',
  manualPaymentQrCodeMaya: '',
  withdrawalFeeType: 'FIXED',
  withdrawalFeeValue: 0,
  depositDetails: "GCash: 0912-345-6789 (Juan Dela Cruz) | Maya: 0912-345-6789 (Juan Dela Cruz)",
  billMessage: "Thank you for supporting GMN ASINdero! Health is Wealth.",
  maxDirectReferrals: 10,
  enableAutoSpillover: true,
  productComPlan: {
      selfBonusPercent: 5,             
      directReferralBonusPercent: 10,  
      indirectBonusPercent: [3, 2, 1, 1, 1] 
  },
  ranks: [
      { id: 'r1', name: 'Seedling', badgeIcon: 'User', requiredDirects: 0, requiredIndirects: 0 },
      { id: 'r2', name: 'Leader', badgeIcon: 'Star', requiredDirects: 5, requiredIndirects: 10 },
      { id: 'r3', name: 'Manager', badgeIcon: 'Award', requiredDirects: 10, requiredIndirects: 50 },
  ],
  managerBonuses: [], 
  testimonyRewardPoints: 50,
  landingPageEnabled: true,
  landingPageWidgetCode: '',
  hallOfFameMinEarnings: 1000,
  hallOfFameMinDirects: 5,
  pageContent: {
      heroTitle: "Build Your Health, Grow Your Wealth",
      heroSubtitle: "Join the fastest growing e-commerce network. Premium organic products meets a powerful compensation plan.",
      heroBanner: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-1.2.1&auto=format&fit=crop&w=1600&q=80",
      aboutContent: `GMN ASINdero is a purpose-driven community built on quality, trust, and sustainable growth. We focus on community building, product value, and long-term ethical growth.`,
      shortAbout: "Empowering lives through premium organic products and a sustainable business opportunity.",
      contactEmail: "support@asindero.com",
      contactPhone: "+63 912 345 6789",
      contactAddress: "123 Business Center, Manila, Philippines",
      quickLinks: [{ label: 'Privacy Policy', url: '#' }, { label: 'Terms of Service', url: '#' }],
      homeHtmlWidget: '<div class="w-full aspect-video bg-gray-900 rounded-xl overflow-hidden shadow-xl flex items-center justify-center text-white">Your YouTube Video Widget Here</div>'
  }
};

const SEED_USERS: User[] = [
  {
    id: 'u_admin', username: 'admin', fullName: 'System Administrator', email: 'admin@asindero.com',
    phoneNumber: '09000000000', address: 'HQ Manila', passwordHash: 'admin', pin: '123456',
    role: 'ADMIN', status: 'ACTIVE', sponsorId: null,
    balances: { wallet: 1000000, activation: 0, points: 0, frozen: 0 },
    joinedAt: new Date().toISOString(), lastPvCheck: new Date().toISOString(), currentMonthPv: 9999,
    rank: 'Manager', totalEarnings: 0, totalPointsEarned: 0, claimedTaskIds: [], wishlist: [], receivedManagerBonusIds: [],
    lockedBalances: []
  },
  {
    id: 'u_cris', username: 'cris2per11', fullName: 'Cris Per', email: 'cris@cyphertech.com',
    phoneNumber: '09123456789', address: 'Davao City', passwordHash: 'cris2per11', pin: '112233',
    role: 'MANAGER', status: 'ACTIVE', sponsorId: 'u_admin',
    balances: { wallet: 0, activation: 500, points: 0, frozen: 0 }, 
    joinedAt: new Date().toISOString(), lastPvCheck: new Date().toISOString(), currentMonthPv: 0,
    rank: 'Manager', totalEarnings: 0, totalPointsEarned: 0, claimedTaskIds: [], wishlist: [], receivedManagerBonusIds: [],
    lockedBalances: []
  }
];

export const initializeFirebaseData = async () => {
    try {
        const settingsDoc = await getDoc(doc(db, 'settings', 'system'));
        if (!settingsDoc.exists()) {
            await setDoc(doc(db, 'settings', 'system'), INITIAL_SETTINGS);
        }

        const usersSnapshot = await getDocs(collection(db, 'users'));
        if (usersSnapshot.empty) {
            const batch = writeBatch(db);
            SEED_USERS.forEach(user => {
                batch.set(doc(db, 'users', user.id), user);
            });
            await batch.commit();
            console.log("Seeded initial users.");
        }
    } catch (error) {
        console.error("Error initializing Firebase data:", error);
    }
};
