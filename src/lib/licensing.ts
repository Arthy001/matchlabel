export type PlanTier = 'free' | 'pro' | 'industrial' | 'enterprise';

export interface PlanDetails {
  id: PlanTier;
  name: string;
  priceMonthly: number;
  priceAnnualMonthly: number; // 20% discount
  description: string;
  badge?: string;
  limits: {
    users: number;
    printers: number;
    cloudTemplates: number;
    batchRowsPerJob: number;
  };
  features: {
    rfidEncoding: boolean;
    excelBatch: boolean;
    restApi: boolean;
    offlineLeaseDays: number;
    dedicatedSupport: boolean;
  };
}

export const SAAS_PLANS: Record<PlanTier, PlanDetails> = {
  free: {
    id: 'free',
    name: 'Starter Free',
    priceMonthly: 0,
    priceAnnualMonthly: 0,
    description: 'Perfect for small shops and individuals testing thermal printing.',
    limits: {
      users: 1,
      printers: 1,
      cloudTemplates: 3,
      batchRowsPerJob: 10,
    },
    features: {
      rfidEncoding: false,
      excelBatch: false,
      restApi: false,
      offlineLeaseDays: 0,
      dedicatedSupport: false,
    },
  },
  pro: {
    id: 'pro',
    name: 'Professional',
    priceMonthly: 29,
    priceAnnualMonthly: 23,
    description: 'For growing businesses requiring Excel batch printing and cloud sync.',
    badge: 'Popular',
    limits: {
      users: 3,
      printers: 2,
      cloudTemplates: 50,
      batchRowsPerJob: 5000,
    },
    features: {
      rfidEncoding: false,
      excelBatch: true,
      restApi: false,
      offlineLeaseDays: 7,
      dedicatedSupport: false,
    },
  },
  industrial: {
    id: 'industrial',
    name: 'Industrial RFID',
    priceMonthly: 79,
    priceAnnualMonthly: 63,
    description: 'Complete UHF RFID encoding for Chainway CP30 and industrial production lines.',
    badge: 'Hardware Ready',
    limits: {
      users: 5,
      printers: 5,
      cloudTemplates: 200,
      batchRowsPerJob: 50000,
    },
    features: {
      rfidEncoding: true,
      excelBatch: true,
      restApi: true,
      offlineLeaseDays: 30,
      dedicatedSupport: true,
    },
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise Automation',
    priceMonthly: 149,
    priceAnnualMonthly: 119,
    description: 'Unlimited printers, high-volume automated ERP print agents & SLAs.',
    limits: {
      users: 999,
      printers: 999,
      cloudTemplates: 9999,
      batchRowsPerJob: 1000000,
    },
    features: {
      rfidEncoding: true,
      excelBatch: true,
      restApi: true,
      offlineLeaseDays: 90,
      dedicatedSupport: true,
    },
  },
};

export interface LicenseToken {
  licenseKey: string;
  organizationName: string;
  plan: PlanTier;
  issuedAt: string;
  expiresAt: string;
  activePrintersCount: number;
  signature: string;
}

export class LicensingEngine {
  /**
   * Generates a license key for customer
   */
  public static generateKey(plan: PlanTier, orgName: string): string {
    const randomHex = Math.random().toString(16).substring(2, 6).toUpperCase();
    const timestamp = Date.now().toString(36).substring(2, 6).toUpperCase();
    return `MLPRO-${plan.toUpperCase()}-${randomHex}-${timestamp}`;
  }

  /**
   * Verifies offline lease validity
   */
  public static verifyOfflineLease(token: LicenseToken): { valid: boolean; daysRemaining: number } {
    const now = new Date().getTime();
    const expiry = new Date(token.expiresAt).getTime();
    const diffDays = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));

    return {
      valid: diffDays > 0,
      daysRemaining: Math.max(0, diffDays),
    };
  }
}
