import React, { useState, useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Wrench,
  Clock,
  Star,
  Settings,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Lock,
  Crown,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { DocifyLogo } from '../common/DocifyLogo';
import { UpgradePlanModal } from '../common/UpgradePlanModal';
import { useMagicBentoGlow, useBentoClickRipples, BentoSurfaceOverlays } from '../common/Card';
import { cn } from '../../utils/cn';

export const Sidebar = ({
  collapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { t } = useLanguage();
  const { user, isGuest, userPlan } = useAuth();
  const isAdmin = ['admin', 'super_admin'].includes(user?.role);
  const isDataInsightLocked = isGuest || (!isAdmin && !['plus', 'pro'].includes(userPlan));
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const asideRef = useRef(null);

  useMagicBentoGlow(asideRef, true, 300);
  const { ripples: asideRipples, triggerRipple: triggerAsideRipple } = useBentoClickRipples(asideRef, true);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onCloseMobile) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const mainNavigation = [
    {
      to: '/dashboard',
      icon: LayoutDashboard,
      label: t('nav.dashboard', 'Dashboard'),
      end: true,
    },
    {
      to: '/documind',
      icon: FileText,
      label: t('nav.documind', 'DocuMind'),
      badge: isGuest ? 'Login' : 'RAG',
      locked: isGuest,
    },
    {
      to: '/datainsight',
      icon: BarChart3,
      label: t('nav.datainsight', 'DataInsight'),
      badge: isGuest ? 'Login' : !['plus', 'pro'].includes(userPlan) ? 'Plus/Pro' : 'Data',
      locked: isDataInsightLocked,
    },
    {
      to: '/smarttools',
      icon: Wrench,
      label: t('nav.smarttools', 'SmartTools'),
      badge: isGuest ? '7 Free' : '26',
    },
  ];

  const secondaryNavigation = [
    ...(!isGuest
      ? [
          {
            to: '/history',
            icon: Clock,
            label: t('nav.history', 'History'),
          },
        ]
      : []),
    {
      to: '/favorites',
      icon: Star,
      label: t('nav.favorites', 'Favorites'),
      badge: isGuest ? 'Login' : undefined,
      locked: isGuest,
    },
    {
      to: '/settings',
      icon: Settings,
      label: t('nav.settings', 'Settings'),
    },
    ...(['admin', 'super_admin'].includes(user?.role) && !isGuest
      ? [
          {
            to: '/admin',
            icon: ShieldAlert,
            label: t('nav.admin', 'Admin Panel'),
            badge: user?.role === 'super_admin' ? 'Super' : 'Admin',
            end: true,
          },
        ]
      : []),
    ...(user?.role === 'super_admin' && !isGuest
      ? [
          {
            to: '/admin/manage',
            icon: Crown,
            label: t('nav.superAdminManage', 'Manage Admins'),
            badge: 'Root',
          },
        ]
      : []),
  ];

  const renderNavLink = (item, isMobile = false) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={isMobile ? onCloseMobile : undefined}
        title={collapsed && !isMobile ? item.label : undefined}
        className={({ isActive }) =>
          cn(
            'group relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 select-none',
            isActive
              ? 'bg-accent/10 text-accent-dark dark:text-accent-light font-semibold border-l-4 border-accent dark:border-accent-light pl-2.5 shadow-xs'
              : 'text-light-body dark:text-dark-body hover:text-light-heading dark:hover:text-dark-heading hover:bg-light-surface dark:hover:bg-dark-surface',
            collapsed && !isMobile && 'justify-center px-0 pl-0 py-1.5 border-l-0'
          )
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              className={cn(
                'w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110',
                isActive
                  ? 'text-accent-dark dark:text-accent-light'
                  : 'text-light-body dark:text-dark-body group-hover:text-light-heading dark:group-hover:text-dark-heading'
              )}
            />
            {(!collapsed || isMobile) && (
              <span className="flex-1 truncate">{item.label}</span>
            )}
            {(!collapsed || isMobile) && item.badge && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md font-mono shrink-0',
                  isActive
                    ? 'bg-accent text-white dark:bg-accent-light dark:text-black font-bold'
                    : 'bg-light-surface dark:bg-dark-surface text-light-body dark:text-dark-body border border-light-border dark:border-dark-border'
                )}
              >
                {item.locked && <Lock className="w-2.5 h-2.5" />}
                {item.badge}
              </span>
            )}
            {/* Tooltip for collapsed desktop mode */}
            {collapsed && !isMobile && (
              <div className="absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-zinc-900 text-white text-[11px] font-medium whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-md">
                {item.label}
              </div>
            )}
          </>
        )}
      </NavLink>
    );
  };

  const navContent = (isMobile = false) => (
    <div className="flex flex-col h-full min-h-0">
      {/* a) Top: "Navigation" title and collapse arrow (pinned, does not scroll) */}
      {!isMobile && (
        <div
          className={cn(
            'shrink-0 flex items-center pb-2 mb-2 border-b border-light-border dark:border-dark-border',
            collapsed ? 'justify-center' : 'justify-between px-1'
          )}
        >
          {!collapsed && (
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-light-body/70 dark:text-dark-body/70">
              Navigation
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? t('common.expandSidebar', 'Expand sidebar') : t('common.collapseSidebar', 'Collapse sidebar')}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg border border-transparent hover:border-light-border dark:hover:border-dark-border hover:bg-light-surface dark:hover:bg-dark-surface text-light-body dark:text-dark-body hover:text-accent dark:hover:text-accent-light transition-all cursor-pointer group"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 text-accent transition-transform group-hover:translate-x-0.5" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-light-body dark:text-dark-body group-hover:text-accent dark:group-hover:text-accent-light transition-transform group-hover:-translate-x-0.5" />
            )}
          </button>
        </div>
      )}

      {/* b) Middle: Menu items (scrollable only when expanded; no scrollbar in collapsed icon mode) */}
      <div
        className={cn(
          'flex-1 min-h-0',
          collapsed && !isMobile
            ? 'overflow-visible space-y-1.5'
            : 'overflow-y-auto overscroll-contain sidebar-scroll space-y-3 pr-0.5'
        )}
      >
        {/* Main Section */}
        <div>
          {(!collapsed || isMobile) && (
            <div className="px-3 pb-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-light-body/70 dark:text-dark-body/70">
              Core Modules
            </div>
          )}
          <nav className="space-y-0.5">
            {mainNavigation.map((item) => renderNavLink(item, isMobile))}
          </nav>
        </div>

        {/* Secondary Section */}
        <div>
          {(!collapsed || isMobile) && (
            <div className="px-3 pb-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-light-body/70 dark:text-dark-body/70">
              Workspace
            </div>
          )}
          <nav className="space-y-0.5">
            {secondaryNavigation.map((item) => renderNavLink(item, isMobile))}
          </nav>
        </div>
      </div>

      {/* c) Bottom: Plan (non-admins only) & Docify AI Suite Card (pinned to bottom, does not scroll) */}
      <div className="shrink-0 sidebar-bottom space-y-2 pt-2.5 mt-2 border-t border-light-border dark:border-dark-border">
        {!isAdmin && (
          <button
            type="button"
            onClick={() => {
              if (isMobile && onCloseMobile) onCloseMobile();
              setPlanModalOpen(true);
            }}
            title={collapsed && !isMobile ? 'View Plans' : undefined}
            className={cn(
              'w-full flex items-center gap-2 px-3 py-1.5 rounded-xl border border-accent/30 bg-accent/10 hover:bg-accent/15 text-accent-dark dark:text-accent-light text-xs font-semibold transition-colors cursor-pointer',
              collapsed && !isMobile && 'justify-center px-0'
            )}
          >
            <Crown className="w-4 h-4 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">Plans & Upgrade</span>}
          </button>
        )}

        {(!collapsed || isMobile) && (
          <div className="sidebar-bottom-card p-2.5 rounded-xl bg-cyan-500/5 dark:bg-cyan-500/10 border border-cyan-500/20 flex items-start gap-2 shadow-xs">
            <DocifyLogo size="xs" animated={true} withGlow={true} className="mt-0.5" />
            <div className="text-[11px] leading-tight">
              <span className="font-semibold text-light-heading dark:text-dark-heading block">Docify AI Suite</span>
              <span className="text-light-body dark:text-dark-body text-[10px]">Multilingual Intelligence</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Sticky Sidebar directly under header */}
      <aside
        ref={asideRef}
        onClick={triggerAsideRipple}
        className={cn(
          'hidden lg:flex lg:flex-col shrink-0 border-r border-light-border dark:border-dark-border bg-white dark:bg-black p-3 transition-all duration-300 z-30 select-none sticky top-16 h-[calc(100dvh-64px)] min-h-0 overflow-hidden',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        <BentoSurfaceOverlays rounded="rounded-none" ripples={asideRipples} />
        <div className="relative z-20 flex-1 min-h-0">
          {navContent(false)}
        </div>
      </aside>

      {/* 2. Mobile Slide-Over Drawer with AnimatePresence */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Slide-over panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-72 max-w-[80vw] h-dvh bg-white dark:bg-black border-r border-light-border dark:border-dark-border p-3 shadow-2xl flex flex-col min-h-0 z-10"
            >
              <div className="shrink-0 flex items-center justify-between pb-3 border-b border-light-border dark:border-dark-border mb-2">
                <div className="flex items-center gap-2.5">
                  <DocifyLogo size="sm" animated={true} withGlow={true} />
                  <span className="font-heading font-bold text-lg text-light-heading dark:text-dark-heading">
                    Doc<span className="bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">ify</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="p-1.5 rounded-lg text-light-body dark:text-dark-body hover:bg-light-surface dark:hover:bg-dark-surface"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 min-h-0 flex flex-col">
                {navContent(true)}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <UpgradePlanModal
        isOpen={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
      />
    </>
  );
};

export default Sidebar;
