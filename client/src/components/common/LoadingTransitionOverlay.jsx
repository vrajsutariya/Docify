import React from 'react';
import { AppLoader } from './AppLoader';

/**
 * Legacy wrapper preserved for compatibility; delegates to AppLoader.
 */
export const LoadingTransitionOverlay = ({
  isVisible = false,
  message = 'Preparing your workspace',
  onRetry,
}) => {
  return (
    <AppLoader
      isVisible={isVisible}
      message={message}
      onRetry={onRetry}
    />
  );
};

export default LoadingTransitionOverlay;
