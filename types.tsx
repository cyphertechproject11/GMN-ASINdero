export type Role = 'ADMIN' | 'MANAGER' | 'MEMBER';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'BANNED';
export type OrderStatus = 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'REJECTED';
export type TransactionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
    id: string;
    username: string;
    passwordHash: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    address?: string;
    role: Role;
    status: UserStatus;
    sponsorId?: string;
    joinedAt: string;
    profilePhoto?: string;
    rank: string;
    isHost?: boolean;
    currentMonthPv: number;
    balances: {
        wallet: number;
        points: number;
        activation: number;
        frozen?: number;
    };
    totalEarnings: number;
    totalPointsEarned: number;
    securityPin?: string;
    wishlist?: string[];
    activeChatEffects?: { effectId: string, expiresAt: string }[];
    landingPageHeadline?: string;
    landingPageDescription?: string;
    landingPageVideo?: string;
    receivedManagerBonusIds?: string[];
    lockedBalances?: {
        id: string;
        amount: number;
        unlockDate: string;
        description: string;
    }[];
}

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    memberPrice: number;
    pv: number;
    rewardPoints: number;
    image: string;
    category: string;
    stock: number;
    reorderLevel?: number;
}

export interface InventoryLog {
    id: string;
    productId: string;
    productName: string;
    type: 'STOCK_IN' | 'STOCK_OUT' | 'SOLD';
    quantity: number;
    newStock: number;
    reason: string;
    performedBy: string;
    createdAt: string;
    date: string;
}

export interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    pv?: number;
    rewardPoints?: number;
}

export interface Order {
    id: string;
    userId: string;
    items: OrderItem[];
    totalAmount: number;
    status: OrderStatus;
    shippingAddress: string;
    shippingContact: string;
    shippingFee?: number;
    shippingFeeMethod?: 'WALLET' | 'COD';
    paymentMethod: 'WALLET' | 'GCASH' | 'MAYA' | 'COD';
    paymentProof?: { sender: string, refNum: string };
    paymentAccountNumber?: string;
    trackingNumber?: string;
    courier?: string;
    createdAt: string;
}

export interface ChatMessage {
    id: string;
    userId: string;
    username: string;
    userRank: string;
    content: string;
    timestamp: string;
    type: 'PUBLIC' | 'PRIVATE' | 'LIVE_STUDIO';
    recipientId?: string;
    nameEffect?: string;
    imageUrl?: string;
}

export interface FinancialRequest {
    id: string;
    userId: string;
    username: string;
    amount: number;
    fee?: number;
    netAmount?: number;
    method: string;
    accountName?: string;
    accountNumber?: string;
    referenceNumber?: string;
    senderName?: string;
    status: TransactionStatus;
    createdAt: string;
}

export interface WalletTransaction {
    id: string;
    userId: string;
    amount: number;
    type: 'DEPOSIT' | 'WITHDRAWAL' | 'PURCHASE' | 'SHIPPING_FEE' | 'REFERRAL_BONUS' | 'DOWNLINE_BONUS' | 'SELF_BONUS' | 'MANAGER_BONUS' | 'ACTIVATION_BONUS' | 'CONVERTED' | 'BUY_CODE' | 'BONUS' | 'OTHER';
    description: string;
    createdAt: string;
}

export interface PointTransaction {
    id: string;
    userId: string;
    amount: number;
    type: 'EARNED' | 'CONVERTED' | 'EFFECT_PURCHASE';
    description: string;
    createdAt: string;
}

export interface PvRecord {
    id: string;
    userId: string;
    amount: number;
    description: string;
    createdAt: string;
}

export interface TransactionHistory {
    id: string;
    userId: string;
    amount: number;
    type: string;
    description: string;
    createdAt: string;
    status?: string;
}

export interface SocialTask {
    id: string;
    platform: 'FACEBOOK' | 'YOUTUBE' | 'TIKTOK' | 'INSTAGRAM';
    description: string;
    link: string;
    rewardPoints: number;
}

export interface TaskSubmission {
    id: string;
    taskId: string;
    userId: string;
    username: string;
    platform: string;
    description: string;
    proofUrl: string;
    rewardPoints: number;
    status: TransactionStatus;
    createdAt: string;
}

export interface Testimony {
    id: string;
    userId: string;
    username: string;
    content: string;
    videoUrl?: string;
    status: TransactionStatus;
    rejectionReason?: string;
    createdAt: string;
}

export interface ProductReview {
    id: string;
    productId: string;
    userId: string;
    username: string;
    rating: number;
    comment: string;
    status: TransactionStatus;
    createdAt: string;
}

export interface ActivationCode {
    id: string;
    code: string;
    ownerId?: string;
    generatedAt: string;
    status: 'UNUSED' | 'USED';
    usedBy?: string;
    usedAt?: string;
    amount: number;
    createdBy: 'SYSTEM' | 'ADMIN';
}

export interface CodeRequest {
    id: string;
    userId: string;
    username: string;
    quantity: number;
    amount: number;
    method: string;
    senderName: string;
    senderAccount: string;
    referenceNumber: string;
    status: TransactionStatus;
    createdAt: string;
}

export interface MarketingTool {
    id: string;
    title: string;
    type: 'IMAGE' | 'VIDEO' | 'PDF';
    url: string;
}

export interface SupportTicket {
    id: string;
    userId: string;
    username: string;
    subject: string;
    status: 'OPEN' | 'CLOSED';
    createdAt: string;
    updatedAt: string;
    priority: string;
    messages: {
        id: string;
        senderId: string;
        senderName: string;
        senderRole: 'USER' | 'ADMIN';
        content: string;
        timestamp: string;
        imageUrl?: string;
    }[];
}

export interface NewsItem {
    id: string;
    title: string;
    content: string;
    imageUrl?: string;
    date: string;
}

export interface Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    read: boolean;
    createdAt: string;
}

export interface RankSetting {
    id: string;
    name: string;
    badgeIcon: string;
    requiredDirects: number;
    requiredIndirects: number;
    requiredPersonalSales?: number;
    upgradeToManager?: boolean;
}

export interface ChatEffectSetting {
    id: string;
    name: string;
    style: any;
    className: string;
    price: number;
    durationDays: number;
}

export interface ProductComPlan {
    selfBonusPercent: number;
    directReferralBonusPercent: number;
    indirectBonusPercent: number[];
}

export interface SystemSettings {
    companyName: string;
    companyLogo: string;
    companyIcon: string;
    monthlyPvRequirement: number;
    activationCodePrice: number;
    pointConversionRate: number;
    testimonyRewardPoints: number;
    maxDirectReferrals: number;
    enableAutoSpillover: boolean;
    depositDetails: string;
    autoPaymentEnabled?: boolean;
    manualPaymentQrCodeGcash?: string;
    manualPaymentQrCodeMaya?: string;
    withdrawalFeeType?: 'FIXED' | 'PERCENTAGE';
    withdrawalFeeValue?: number;
    seoDescription?: string;
    seoTags?: string;
    billMessage?: string;
    productComPlan?: ProductComPlan;
    managerBonuses?: any[];
    ranks: RankSetting[];
    landingPageEnabled?: boolean;
    landingPageWidgetCode?: string;
    pageContent?: {
        heroTitle: string;
        heroSubtitle: string;
        heroBanner: string;
        aboutContent: string;
        shortAbout: string;
        contactEmail: string;
        contactPhone: string;
        contactAddress: string;
        homeHtmlWidget: string;
        quickLinks?: { label: string, url: string }[];
    };
    hallOfFameMinEarnings?: number;
    hallOfFameMinDirects?: number;
    liveStudioVideoUrl?: string;
    liveStudioAnnouncement?: string;
    watchToEarnEnabled?: boolean;
    watchToEarnPoints?: number;
    watchToEarnInterval?: number; 
    watchToEarnIntervalType?: 'MINUTES' | 'HOURS'; 
    chatEffects?: ChatEffectSetting[];
}

export interface AppState {
    currentUser: User | null;
    cart: { product: Product; quantity: number }[];
    users: User[];
    products: Product[];
    orders: Order[];
    withdrawals: FinancialRequest[];
    deposits: FinancialRequest[];
    testimonies: Testimony[];
    socialTasks: SocialTask[];
    taskSubmissions: TaskSubmission[];
    activationCodes: ActivationCode[];
    codeRequests: CodeRequest[];
    pointTransactions: PointTransaction[];
    walletHistory: WalletTransaction[];
    pvHistory: PvRecord[];
    marketingTools: MarketingTool[];
    tickets: SupportTicket[];
    news: NewsItem[];
    reviews: ProductReview[];
    settings: SystemSettings;
    notifications: Notification[];
    inventoryLogs: InventoryLog[];
    chatMessages: ChatMessage[];
}