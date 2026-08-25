'use client';

import React, { useState } from 'react';
import { SAAS_PLANS, PlanTier, LicensingEngine, LicenseToken } from '@/lib/licensing';
import {
  X,
  Check,
  Zap,
  ShieldCheck,
  Radio,
  Printer,
  Sparkles,
  CreditCard,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [activePlan, setActivePlan] = useState<PlanTier>('industrial');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successLicense, setSuccessLicense] = useState<LicenseToken | null>(null);

  if (!isOpen) return null;

  const handleSubscribe = (tier: PlanTier) => {
    setIsProcessing(true);

    setTimeout(() => {
      const generatedKey = LicensingEngine.generateKey(tier, 'My Logistics Co.');
      const now = new Date();
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + (billingCycle === 'annual' ? 365 : 30));

      const token: LicenseToken = {
        licenseKey: generatedKey,
        organizationName: 'My Logistics Co.',
        plan: tier,
        issuedAt: now.toISOString(),
        expiresAt: expiry.toISOString(),
        activePrintersCount: SAAS_PLANS[tier].limits.printers,
        signature: 'ED25519_VALID_SIG_' + Math.random().toString(36).substring(2, 10).toUpperCase(),
      };

      setSuccessLicense(token);
      setIsProcessing(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none font-sans text-[#D4D4D8]">
      <div className="bg-[#18181B] border border-[#27272A] rounded-2xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-8 pt-6 pb-4 flex items-center justify-between border-b border-[#27272A] bg-[#121214]">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-emerald-500/10 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                MATCHLABEL SAAS LICENSING
              </span>
              <span className="text-xs text-[#71717A]">• Cancel Anytime</span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight mt-1">
              Select Your Production & RFID Printing Plan
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#27272A] rounded-lg text-[#71717A] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Banner if Subscribed */}
        {successLicense ? (
          <div className="p-8 space-y-6 text-center max-w-xl mx-auto my-auto">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-emerald-400 mx-auto">
              <KeyRound className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">License Activated Successfully!</h3>
              <p className="text-xs text-[#71717A] mt-1">
                Your organization is now upgraded to the <strong>{SAAS_PLANS[successLicense.plan].name}</strong> plan.
              </p>
            </div>

            <div className="bg-[#121214] p-4 rounded-xl border border-[#27272A] font-mono text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#71717A]">License Key:</span>
                <span className="text-emerald-400 font-bold">{successLicense.licenseKey}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">Offline Lease:</span>
                <span className="text-white">{SAAS_PLANS[successLicense.plan].features.offlineLeaseDays} Days Grace</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">Max Printers:</span>
                <span className="text-white">{successLicense.activePrintersCount} Hardware Devices</span>
              </div>
            </div>

            <button
              onClick={() => {
                setSuccessLicense(null);
                onClose();
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-950 transition-colors"
            >
              Continue to Workbench
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            {/* Billing Cycle Switcher */}
            <div className="flex items-center justify-center">
              <div className="bg-[#121214] p-1 rounded-xl border border-[#27272A] flex items-center space-x-1 text-xs">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-1.5 rounded-lg font-medium transition-all ${
                    billingCycle === 'monthly'
                      ? 'bg-[#27272A] text-white shadow-xs'
                      : 'text-[#71717A] hover:text-white'
                  }`}
                >
                  Monthly Billing
                </button>
                <button
                  onClick={() => setBillingCycle('annual')}
                  className={`flex items-center space-x-1.5 px-4 py-1.5 rounded-lg font-medium transition-all ${
                    billingCycle === 'annual'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-[#71717A] hover:text-white'
                  }`}
                >
                  <span>Annual Billing</span>
                  <span className="text-[10px] bg-emerald-400 text-emerald-950 font-bold px-1.5 py-0.2 rounded-full">
                    SAVE 20%
                  </span>
                </button>
              </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {(Object.keys(SAAS_PLANS) as PlanTier[]).map((tier) => {
                const plan = SAAS_PLANS[tier];
                const price =
                  billingCycle === 'annual' ? plan.priceAnnualMonthly : plan.priceMonthly;
                const isIndustrial = tier === 'industrial';

                return (
                  <div
                    key={tier}
                    className={`bg-[#121214] rounded-2xl p-5 border flex flex-col justify-between transition-all relative ${
                      isIndustrial
                        ? 'border-purple-500/60 shadow-xl shadow-purple-950/30 ring-1 ring-purple-500/30'
                        : 'border-[#27272A] hover:border-[#3F3F46]'
                    }`}
                  >
                    {plan.badge && (
                      <span
                        className={`absolute -top-2.5 right-4 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          isIndustrial
                            ? 'bg-purple-500 text-white shadow-xs'
                            : 'bg-emerald-500 text-emerald-950 font-bold'
                        }`}
                      >
                        {plan.badge}
                      </span>
                    )}

                    <div className="space-y-4">
                      <div>
                        <h3 className="font-bold text-white text-sm">{plan.name}</h3>
                        <p className="text-[11px] text-[#71717A] mt-1 leading-snug">
                          {plan.description}
                        </p>
                      </div>

                      <div className="flex items-baseline space-x-1">
                        <span className="text-2xl font-bold font-mono text-white">
                          ${price}
                        </span>
                        <span className="text-xs text-[#71717A]">
                          {price > 0 ? '/ user / mo' : 'Free forever'}
                        </span>
                      </div>

                      {/* Limits & Feature List */}
                      <ul className="space-y-2 text-xs border-t border-[#27272A] pt-4 text-[#A1A1AA]">
                        <li className="flex items-center space-x-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>
                            <strong>{plan.limits.printers}</strong> Hardware Printers
                          </span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>
                            <strong>{plan.limits.users}</strong> Team Seat(s)
                          </span>
                        </li>
                        <li className="flex items-center space-x-2">
                          {plan.features.rfidEncoding ? (
                            <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 text-[#52525B] shrink-0 text-center leading-none">
                              -
                            </span>
                          )}
                          <span
                            className={
                              plan.features.rfidEncoding ? 'text-purple-300 font-semibold' : ''
                            }
                          >
                            UHF RFID (Chainway CP30)
                          </span>
                        </li>
                        <li className="flex items-center space-x-2">
                          {plan.features.excelBatch ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 text-[#52525B] shrink-0 text-center leading-none">
                              -
                            </span>
                          )}
                          <span>Excel / CSV Batch Print</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          {plan.features.offlineLeaseDays > 0 ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 text-[#52525B] shrink-0 text-center leading-none">
                              -
                            </span>
                          )}
                          <span>
                            {plan.features.offlineLeaseDays > 0
                              ? `${plan.features.offlineLeaseDays}-Day Offline Lease`
                              : 'Online Only'}
                          </span>
                        </li>
                      </ul>
                    </div>

                    <button
                      onClick={() => handleSubscribe(tier)}
                      disabled={isProcessing}
                      className={`w-full py-2 rounded-xl text-xs font-semibold mt-6 transition-all shadow-sm ${
                        isIndustrial
                          ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-950'
                          : tier === 'free'
                          ? 'bg-[#27272A] hover:bg-[#3F3F46] text-white'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {tier === 'free' ? 'Current Free Tier' : 'Upgrade Plan'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-8 py-3.5 border-t border-[#27272A] bg-[#121214] flex items-center justify-between text-xs text-[#71717A]">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <CreditCard className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Stripe / Credit Card / Omise Protected</span>
            </span>
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ed25519 Cryptographic Signatures</span>
            </span>
          </div>

          <div className="font-mono text-[11px]">MatchLabel SaaS Billing v1.0</div>
        </div>
      </div>
    </div>
  );
};
