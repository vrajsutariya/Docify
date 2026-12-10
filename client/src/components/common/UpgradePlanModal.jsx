import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Crown, Sparkles, Zap, Lock, LogIn, UserPlus, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Badge } from './Badge';
import { useAuth } from '../../context/AuthContext';

export const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: '/month',
    storage: '20 MB Storage',
    icon: Zap,
    badge: 'Current',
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
    price: '$9',
    period: '/month',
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
    price: '$24',
    period: '/month',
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

export const PlansGrid = ({ onClose }) => {
  const { isAuthenticated, isGuest, userPlan, upgradePlan } = useAuth();
  const [loginRequiredPlan, setLoginRequiredPlan] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const handleSelectPlan = (plan) => {
    if (!isAuthenticated || isGuest) {
      setSelectedPlan(null);
      setLoginRequiredPlan(plan);
      return;
    }
    setLoginRequiredPlan(null);
    upgradePlan(plan.id);
    if (plan.id === 'free') {
      setSelectedPlan(null);
    } else {
      setSelectedPlan(plan);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = isAuthenticated && !isGuest && userPlan === plan.id;
          const isChosen = selectedPlan?.id === plan.id || isCurrent;
          return (
            <div
              key={plan.id}
              onClick={() => handleSelectPlan(plan)}
              className={`cursor-pointer rounded-2xl p-5 border transition-all flex flex-col justify-between space-y-4 bg-light-surface dark:bg-dark-surface hover:border-accent hover:shadow-md ${
                isChosen
                  ? 'border-accent ring-2 ring-accent bg-accent/5 shadow-md'
                  : 'border-light-border dark:border-dark-border'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="p-2 rounded-xl bg-accent/10 text-accent-dark dark:text-accent-light">
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge variant={isChosen ? 'brand' : 'neutral'} size="sm">
                    {plan.badge}
                  </Badge>
                </div>

                <div>
                  <h4 className="font-heading font-bold text-lg text-light-heading dark:text-dark-heading">
                    {plan.name}
                  </h4>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="font-heading font-extrabold text-2xl text-light-heading dark:text-dark-heading">
                      {plan.price}
                    </span>
                    <span className="text-xs text-light-body dark:text-dark-body">{plan.period}</span>
                  </div>
                  <p className="text-[11px] font-mono font-semibold text-accent-dark dark:text-accent-light mt-1">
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

              <Button
                variant={isChosen ? 'primary' : 'outline'}
                size="sm"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectPlan(plan);
                }}
              >
                {isCurrent ? 'Current Plan' : isChosen ? 'Selected' : `Choose ${plan.name}`}
              </Button>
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

      {/* Confirmation for Logged-In Users */}
      {selectedPlan && (
        <div className="p-4 rounded-xl border border-status-success/30 bg-status-success/10 flex items-center gap-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Plan updated to <strong>{selectedPlan.name}</strong> ({selectedPlan.storage}). Your upload and storage limits are now active!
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
      description="Compare Free, Plus, and Pro plans to unlock more storage and AI capabilities."
      className="max-w-3xl sm:max-w-4xl"
    >
      <div className="py-2">
        <PlansGrid onClose={onClose} />
      </div>
    </Modal>
  );
};

export default UpgradePlanModal;
