import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn, UserPlus } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';

/**
 * Displayed when a guest user attempts to access a feature that requires authentication.
 */
export const GuestLockScreen = ({
  title = 'Login Required',
  description = 'You are currently exploring as a guest. Please sign in or create a free account to access this feature.',
}) => {
  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <Card className="p-8 text-center space-y-5 border border-light-border dark:border-dark-border shadow-soft">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-accent/10 border border-accent/25 flex items-center justify-center text-accent-dark dark:text-accent-light">
          <Lock className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-light-heading dark:text-dark-heading">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-light-body dark:text-dark-body leading-relaxed">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/login">
            <Button variant="primary" size="md" leftIcon={LogIn}>
              Sign In
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="outline" size="md" leftIcon={UserPlus}>
              Create Free Account
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default GuestLockScreen;
