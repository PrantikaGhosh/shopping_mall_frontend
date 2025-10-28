export interface AuthData {
  email: string;
  role: string;
  authToken: string;
}

export const setAuthCookies = (authData: AuthData) => {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 30); // 30 days

  document.cookie = `email=${encodeURIComponent(authData.email)}; expires=${expiry.toUTCString()}; path=/; samesite=lax`;
  document.cookie = `role=${encodeURIComponent(authData.role)}; expires=${expiry.toUTCString()}; path=/; samesite=lax`;
  document.cookie = `authToken=${encodeURIComponent(authData.authToken)}; expires=${expiry.toUTCString()}; path=/; samesite=lax`;
};

export const getAuthCookies = (): AuthData | null => {
  if (typeof document === 'undefined') return null;
  
  try {
    const cookies = document.cookie.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=');
      if (key && value) {
        acc[key] = decodeURIComponent(value);
      }
      return acc;
    }, {} as Record<string, string>);

    if (cookies.email && cookies.role && cookies.authToken) {
      return {
        email: cookies.email,
        role: cookies.role,
        authToken: cookies.authToken,
      };
    }
  } catch (error) {
    console.error('Error parsing cookies:', error);
  }

  return null;
};

export const clearAuthCookies = () => {
  document.cookie = 'email=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'authToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};