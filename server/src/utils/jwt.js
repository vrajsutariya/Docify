/**
 * Returns JWT_SECRET from environment.
 * Fails fast in production if JWT_SECRET is missing or left as a placeholder.
 */
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET?.trim();
  const isProd = process.env.NODE_ENV === 'production';

  if (!secret || secret === 'your_jwt_secret_key_here') {
    if (isProd) {
      throw new Error('JWT_SECRET environment variable must be configured in production.');
    }
    return 'docify_dev_only_jwt_secret_change_in_prod';
  }

  return secret;
};
