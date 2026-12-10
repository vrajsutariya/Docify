import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  Search,
  Globe,
  Sun,
  Moon,
  Bell,
  User,
  Settings,
  LogOut,
  Command,
  Sparkles,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Dropdown } from '../common/Dropdown';
import { DocifyLogo } from '../common/DocifyLogo';
import { AppLoader } from '../common/AppLoader';
import { useMagicBentoGlow, useBentoClickRipples, BentoSurfaceOverlays } from '../common/Card';

export const Navbar = ({ onOpenMobileSidebar, onOpenSearch }) => {
  const { isDark, toggleTheme } = useTheme();
  const { currentLanguage, setLanguage, t, languages } = useLanguage();
  const { user, isGuest, logout } = useAuth();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const notifRef = useRef(null);
  const logoutTimerRef = useRef(null);
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useMagicBentoGlow(headerRef, true, 300);
  const { ripples: headerRipples, triggerRipple: triggerHeaderRipple } = useBentoClickRipples(headerRef, true);

  useEffect(() => {
    return () => {
      if (logoutTimerRef.current) {
        clearTimeout(logoutTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [notifOpen]);

  const currentLangObj = languages.find((l) => l.code === currentLanguage) || languages[0];

  const languageDropdownItems = languages.map((lang) => ({
    id: lang.code,
    label: `${lang.nativeName} (${lang.script})`,
    active: lang.code === currentLanguage,
    icon: lang.code === currentLanguage ? Check : Globe,
    onClick: () => setLanguage(lang.code),
  }));

  const profileDropdownItems = [
    {
      id: 'user-info',
      label: isGuest ? 'Guest Mode' : user?.name ? user.name : 'User Profile',
      badge: isGuest ? 'Guest' : user?.role === 'super_admin' ? 'Super Admin' : user?.role === 'admin' ? 'Admin' : 'Pro',
      disabled: true,
    },
    {
      id: 'profile',
      label: t('common.profile', 'Profile Settings'),
      icon: User,
      onClick: () => navigate('/settings'),
    },
    {
      id: 'settings',
      label: t('nav.settings', 'Settings'),
      icon: Settings,
      onClick: () => navigate('/settings'),
    },
    { divider: true },
    {
      id: 'logout',
      label: isGuest ? t('app.ctaSignIn', 'Sign In / Register') : t('common.logout', 'Log Out'),
      icon: LogOut,
      danger: !isGuest,
      onClick: () => {
        setIsLoggingOut(true);
        logoutTimerRef.current = setTimeout(() => {
          logout();
          navigate('/login');
        }, 200);
      },
    },
  ];

  return (
    <>
      <AppLoader
        isVisible={isLoggingOut}
        statusMessages={isGuest ? ['Opening sign in'] : ['Signing you out', 'Securing your session']}
      />
      <header
        ref={headerRef}
        onClick={triggerHeaderRipple}
        className="sticky top-0 z-40 shrink-0 w-full h-14 lg:h-16 border-b border-light-border dark:border-dark-border bg-white/80 dark:bg-black/80 backdrop-blur-md transition-colors duration-200"
      >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <BentoSurfaceOverlays rounded="rounded-none" ripples={headerRipples} />
      </div>
      <div className="relative z-20 w-full px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Toggle & Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open sidebar menu"
            className="lg:hidden p-2 rounded-xl text-light-body dark:text-dark-body hover:text-light-heading dark:hover:text-dark-heading hover:bg-light-surface dark:hover:bg-dark-surface transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            {/* New Unique & Trendy Docify Logo */}
            <DocifyLogo
              size="md"
              variant="icon"
              animated={true}
              withGlow={true}
              className="group-hover:scale-110 transition-transform duration-300"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-xl tracking-tight text-light-heading dark:text-dark-heading">
                  Doc<span className="bg-gradient-to-r from-cyan-400 to-teal-300 bg-clip-text text-transparent">ify</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25">
                  AI Suite
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Center: Search Bar with Ctrl + K hint */}
        <div className="flex-1 max-w-md mx-2 hidden sm:block">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-xs text-light-body dark:text-dark-body hover:border-accent dark:hover:border-accent-light transition-all shadow-sm group text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-light-body dark:text-dark-body group-hover:text-accent dark:group-hover:text-accent-light transition-colors" />
              <span className="truncate">{t('common.searchPlaceholder', 'Search tools, docs, analyses... (Ctrl + K)')}</span>
            </div>
            <kbd className="hidden md:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono text-light-body dark:text-dark-body bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border rounded-md shadow-xs">
              <Command className="w-2.5 h-2.5" /> K
            </kbd>
          </button>
        </div>

        {/* Right: Language, Theme, Notifications, Profile */}
        <div className="flex items-center gap-2">
          {/* Mobile search trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search"
            className="sm:hidden p-2 rounded-xl text-light-body dark:text-dark-body hover:text-light-heading dark:hover:text-dark-heading hover:bg-light-surface dark:hover:bg-dark-surface"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Language Switcher Dropdown */}
          <Dropdown
            align="right"
            items={languageDropdownItems}
            trigger={
              <button
                type="button"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:border-accent dark:hover:border-accent-light text-light-heading dark:text-dark-heading text-xs font-semibold transition-colors"
                aria-label="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-accent-dark dark:text-accent-light" />
                <span>{currentLangObj.script}</span>
                <ChevronDown className="w-3 h-3 text-light-body dark:text-dark-body" />
              </button>
            }
          />

          {/* Dark / Light Theme Toggle with Smooth Icon Flip */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            aria-label="Toggle Theme Mode"
            className="p-2 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-heading dark:text-dark-heading hover:border-accent dark:hover:border-accent-light transition-colors relative"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.div
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Sun className="w-4 h-4 text-accent-light" />
                </motion.div>
              ) : (
                <motion.div
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Moon className="w-4 h-4 text-accent-dark" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Notification Bell */}
          <div ref={notifRef} className="relative inline-block text-left">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative p-2 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-light-heading dark:text-dark-heading hover:border-accent dark:hover:border-accent-light transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[1rem] px-1 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-white shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 z-50 mt-2 w-80 sm:w-96 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface shadow-lg py-2 focus:outline-none backdrop-blur-md origin-top-right"
                >
                  <div className="px-4 py-2 border-b border-light-border dark:border-dark-border flex items-center justify-between">
                    <span className="text-xs font-bold text-light-heading dark:text-dark-heading">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-accent/10 text-accent-dark dark:text-accent-light font-semibold">
                        {unreadCount} unread
                      </span>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-light-body dark:text-dark-body">
                      No notifications yet. Perform an upload or tool action to see updates here.
                    </div>
                  ) : (
                    <div className={notifications.length > 5 ? 'max-h-72 overflow-y-auto divide-y divide-light-border/60 dark:divide-dark-border/60' : 'divide-y divide-light-border/60 dark:divide-dark-border/60'}>
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-2.5 flex items-start justify-between gap-3 text-xs transition-colors ${
                            !n.read
                              ? 'bg-accent/5 text-light-heading dark:text-dark-heading font-medium'
                              : 'text-light-body dark:text-dark-body'
                          }`}
                        >
                          <p className="flex-1 line-clamp-2 leading-relaxed">
                            {n.message}
                          </p>
                          {n.badge && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent-dark dark:text-accent-light font-mono shrink-0 mt-0.5">
                              {n.badge}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {notifications.length > 0 && (
                    <div className="px-3 pt-2 mt-1 border-t border-light-border dark:border-dark-border">
                      <button
                        type="button"
                        onClick={() => {
                          markAllRead();
                        }}
                        className="w-full py-1.5 px-2 rounded-lg text-xs font-semibold text-accent-dark dark:text-accent-light hover:bg-accent/10 transition-colors text-center"
                      >
                        Mark all as read
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Menu Button */}
          <Dropdown
            align="right"
            items={profileDropdownItems}
            trigger={
              <button
                type="button"
                aria-label="User menu"
                className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:border-accent dark:hover:border-accent-light transition-colors"
              >
                <div className="relative">
                  <div className="w-7 h-7 rounded-lg bg-accent/20 text-accent-dark dark:text-accent-light flex items-center justify-center font-bold text-xs">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-status-success ring-2 ring-white dark:ring-black" />
                </div>
                <ChevronDown className="w-3 h-3 text-light-body dark:text-dark-body hidden sm:block" />
              </button>
            }
          />
        </div>
      </div>
      </header>
    </>
  );
};

export default Navbar;
