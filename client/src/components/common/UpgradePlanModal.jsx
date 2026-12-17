import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Crown, Sparkles, Zap, Lock, LogIn, UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Badge } from './Badge';
import { useAuth } from '../../context/AuthContext';

const RAZORPAY_KEY_ID = 'rzp_test_t6rdopLC8iHSlG';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const PLANS = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    yearlyMonthlyPrice: 0,
    yearlyTotal: 0,
    storage: '20 MB Storage • Up to 20 MB/file',
    icon: Zap,
    badge: 'Starter',
    description: 'Essential tools for quick conversions and light document tasks.',
    features: [
      '20 MB document storage limit',
      'Up to 20 MB max per document upload',
      '7 Free SmartTools utilities',
      'SmartTools uploads not counted in storage',
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    monthlyPrice: 299,
    yearlyMonthlyPrice: 239,
    yearlyTotal: 2868,
    storage: '1 GB Storage • 20–50 MB Files',
    icon: Sparkles,
    badge: 'Popular',
    description: 'For files between 20 MB and 50 MB plus full AI intelligence.',
    features: [
      '1 GB document & dataset storage',
      'Upload documents between 20 MB – 50 MB',
      'Full DocuMind RAG & DataInsight analytics',
      'All 26 SmartTools unlocked',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 699,
    yearlyMonthlyPrice: 559,
    yearlyTotal: 6708,
    storage: '10 GB Storage • 50 MB+ Files',
    icon: Crown,
    badge: 'Best Value',
    description: 'For large files over 50 MB, priority AI, and maximum storage.',
    features: [
      '10 GB high-speed cloud storage',
      'Upload large documents > 50 MB (up to 200 MB)',
      'Priority OCR & multi-document RAG',
      'Priority support & early access',
    ],
  },
];

const PLAN_TIERS = { free: 0, plus: 1, pro: 2 };

const canPurchasePlan = (planId, viewingCycle, currentPlanId, currentCycle, isLoggedInUser) => {
  if (!isLoggedInUser) return true; // Guests/unauthenticated see login prompt on click
  const currentTier = PLAN_TIERS[currentPlanId] ?? 0;
  const targetTier = PLAN_TIERS[planId] ?? 0;

  if (targetTier < currentTier) return false; // Never allow downgrading tier
  if (targetTier > currentTier) return true;  // Always allow upgrading tier
  if (currentTier === 0) return false;        // Already on Free
  // Same paid tier: only allow Monthly -> Yearly upgrade
  return currentCycle === 'monthly' && viewingCycle === 'yearly';
};

export const PlansGrid = ({ onClose }) => {
  const { user, isAuthenticated, isGuest, userPlan, userBillingCycle, upgradePlan } = useAuth();
  const [billingCycle, setBillingCycle] = useState(() =>
    isAuthenticated && !isGuest && userBillingCycle === 'yearly' ? 'yearly' : 'monthly'
  ); // 'monthly' | 'yearly'
  const [loginRequiredPlan, setLoginRequiredPlan] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentId, setPaymentId] = useState(null);
  const [paymentError, setPaymentError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const isLoggedInUser = isAuthenticated && !isGuest;
  const activePlanId = isLoggedInUser ? userPlan : 'free';
  const activeCycle = isLoggedInUser ? userBillingCycle : 'monthly';

  const handleSelectPlan = async (plan) => {
    setPaymentError(null);

    if (!isLoggedInUser) {
      setSelectedPlan(null);
      setPaymentId(null);
      setLoginRequiredPlan(plan);
      return;
    }

    if (!canPurchasePlan(plan.id, billingCycle, activePlanId, activeCycle, true)) {
      return;
    }

    setLoginRequiredPlan(null);

    if (plan.id === 'free') {
      upgradePlan('free', 'monthly');
      setSelectedPlan(null);
      setPaymentId(null);
      return;
    }

    const amountInr = billingCycle === 'yearly' ? plan.yearlyTotal : plan.monthlyPrice;
    setSelectedPlan(null);
    setPaymentId(null);
    setIsProcessing(true);

    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      setIsProcessing(false);
      setPaymentError('Unable to load Razorpay Checkout. Please check your internet connection.');
      return;
    }

    const options = {
      key: RAZORPAY_KEY_ID,
      amount: amountInr * 100,
      currency: 'INR',
      name: 'Docify AI Suite',
      description: `${plan.name} Plan (${billingCycle === 'yearly' ? 'Yearly' : 'Monthly'})`,
      prefill: {
        name: user?.name || 'Docify User',
        email: 'info@docify.com',
        contact: '+441614960147',
      },
      config: {
        display: {
          blocks: {
            upi_qr: {
              name: 'Scan QR Code',
              instruments: [
                {
                  method: 'upi',
                  flows: ['qr'],
                },
              ],
            },
            upi_id: {
              name: 'Pay via UPI ID / Mobile No.',
              instruments: [
                {
                  method: 'upi',
                  flows: ['collect'],
                },
              ],
            },
          },
          sequence: ['block.upi_qr', 'block.upi_id'],
          preferences: {
            show_default_blocks: true,
          },
        },
      },
      theme: {
        color: '#06B6D4',
      },
      handler: (response) => {
        setIsProcessing(false);
        if (response?.razorpay_payment_id) {
          upgradePlan(plan.id, billingCycle);
          setSelectedPlan(plan);
          setPaymentId(response.razorpay_payment_id);
        } else {
          setPaymentError('Payment could not be verified. Plan was not upgraded.');
        }
      },
      modal: {
        ondismiss: () => {
          setIsProcessing(false);
        },
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setIsProcessing(false);
        setPaymentError(resp?.error?.description || 'Payment failed. Please try again.');
      });
      rzp.open();
    } catch (err) {
      setIsProcessing(false);
      setPaymentError(err?.message || 'Could not initialize Razorpay checkout.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Monthly / Yearly Billing Toggle (Quizify-style) */}
      <div className="flex flex-col items-center justify-center gap-2">
        <div className="inline-flex items-center p-1 rounded-full border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-accent text-black shadow-xs font-bold'
                : 'text-light-body dark:text-dark-body hover:text-light-heading dark:hover:text-dark-heading'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              billingCycle === 'yearly'
                ? 'bg-accent text-black shadow-xs font-bold'
                : 'text-light-body dark:text-dark-body hover:text-light-heading dark:hover:text-dark-heading'
            }`}
          >
            <span>Yearly</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                billingCycle === 'yearly'
                  ? 'bg-black/15 text-black font-bold'
                  : 'bg-accent/15 text-accent-dark dark:text-accent-light'
              }`}
            >
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = activePlanId === plan.id;
          const isChosen = selectedPlan ? selectedPlan.id === plan.id : isCurrent;
          const canUpgrade = canPurchasePlan(
            plan.id,
            billingCycle,
            activePlanId,
            activeCycle,
            isLoggedInUser
          );
          const displayPrice =
            billingCycle === 'yearly' ? plan.yearlyMonthlyPrice : plan.monthlyPrice;

          return (
            <div
              key={plan.id}
              onClick={() => !isProcessing && canUpgrade && handleSelectPlan(plan)}
              className={`rounded-2xl p-5 border transition-all flex flex-col justify-between space-y-4 ${
                canUpgrade ? 'cursor-pointer hover:border-accent hover:shadow-md' : 'cursor-default'
              } ${
                isChosen
                  ? 'border-accent ring-2 ring-accent bg-accent/15 dark:bg-accent/20 shadow-md'
                  : 'border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="p-2 rounded-xl bg-accent/10 text-accent-dark dark:text-accent-light">
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge variant={isChosen ? 'brand' : 'neutral'} size="sm">
                    {isCurrent
                      ? activePlanId === 'free'
                        ? 'Active'
                        : `Active (${activeCycle === 'yearly' ? 'Yearly' : 'Monthly'})`
                      : plan.badge}
                  </Badge>
                </div>

                <div>
                  <h4 className="font-heading font-bold text-lg text-light-heading dark:text-dark-heading">
                    {plan.name}
                  </h4>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="font-heading font-extrabold text-2xl text-light-heading dark:text-dark-heading">
                      ₹{displayPrice}
                    </span>
                    <span className="text-xs text-light-body dark:text-dark-body">/month</span>
                  </div>
                  {billingCycle === 'yearly' && plan.yearlyTotal > 0 ? (
                    <p className="text-[11px] text-light-body dark:text-dark-body mt-0.5">
                      Billed ₹{plan.yearlyTotal.toLocaleString('en-IN')} yearly
                    </p>
                  ) : (
                    <p className="text-[11px] text-light-body dark:text-dark-body mt-0.5">
                      {plan.monthlyPrice === 0 ? 'Free forever' : 'Billed monthly'}
                    </p>
                  )}
                  <p className="text-[11px] font-mono font-semibold text-accent-dark dark:text-accent-light mt-1.5">
                    {plan.storage}
                  </p>
                </div>

                <p className="text-xs text-light-body dark:text-dark-body leading-relaxed">
                  {plan.description}
                </p>

                <ul className="space-y-1.5 pt-2 border-t border-light-border/60 dark:border-dark-border/60">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-light-body dark:text-dark-body">
                      <Check className="w-3.5 h-3.5 text-accent-dark dark:text-accent-light shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {canUpgrade && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  isLoading={isProcessing && plan.id !== 'free'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectPlan(plan);
                  }}
                >
                  {plan.id === 'free'
                    ? 'Choose Free'
                    : isCurrent && activeCycle === 'monthly' && billingCycle === 'yearly'
                    ? `Upgrade to ${plan.name} (Yearly)`
                    : `Upgrade to ${plan.name}`}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {/* Login Required Prompt for Guests / Unauthenticated Users */}
      {loginRequiredPlan && (
        <div className="p-4 rounded-xl border border-status-warning/30 bg-status-warning/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-light-heading dark:text-dark-heading">
              <p className="font-bold">You must login to upgrade the plan.</p>
              <p className="text-light-body dark:text-dark-body mt-0.5">
                Sign in or create a free account to select the <strong>{loginRequiredPlan.name}</strong> plan.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/login" onClick={onClose}>
              <Button variant="primary" size="sm" leftIcon={LogIn}>
                Sign In
              </Button>
            </Link>
            <Link to="/register" onClick={onClose}>
              <Button variant="outline" size="sm" leftIcon={UserPlus}>
                Register
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Payment Error */}
      {paymentError && (
        <div className="p-4 rounded-xl border border-status-error/30 bg-status-error/10 flex items-center gap-2.5 text-xs text-status-error">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{paymentError}</span>
        </div>
      )}

      {/* Confirmation for Logged-In Users (Plus / Pro only) */}
      {selectedPlan && (
        <div className="p-4 rounded-xl border border-status-success/30 bg-status-success/10 flex items-center gap-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Plan upgraded to <strong>{selectedPlan.name}</strong> ({selectedPlan.storage})!
            {paymentId ? ` Payment ID: ${paymentId}` : ''}
          </span>
        </div>
      )}
    </div>
  );
};

export const UpgradePlanModal = ({ isOpen, onClose }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Choose Your Docify Plan"
      description="Switch between Monthly and Yearly billing across Free, Plus, and Pro plans."
      className="max-w-3xl sm:max-w-4xl"
    >
      <div className="py-2">
        <PlansGrid onClose={onClose} />
      </div>
    </Modal>
  );
};

export default UpgradePlanModal;
