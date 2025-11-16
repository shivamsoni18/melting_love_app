'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { normalizeIndiaMobile } from '../../lib/phone';
import { authService } from '../../lib/auth';
import { cartService } from '../../lib/cart';
import { getApiUrl } from '../../lib/config.js';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

type FlowState = 'checking' | 'login' | 'signup' | 'otp-sent';

export default function AuthPage() {
  const router = useRouter();
  const [flowState, setFlowState] = useState<FlowState>('checking');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [checkingMobile, setCheckingMobile] = useState(false);
  const checkMobileInProgress = useRef(false);
  const sendOtpInProgress = useRef(false);

  // Form data
  const [formData, setFormData] = useState({
    mobile: '',
    name: '',
    password: '',
  });

  // OTP
  const [otp, setOtp] = useState('');

  // Toast management
  const showToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Timer for resend OTP
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Handle mobile input - only allow 10 digits
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData({ ...formData, mobile: value });
    // Reset flow when mobile changes
    if (flowState !== 'checking') {
      setFlowState('checking');
      setFormData({ mobile: value, name: '', password: '' });
      setOtp('');
    }
  };

  // Handle OTP input - only allow 6 digits
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
  };

  // Check mobile and determine flow
  const handleCheckMobile = async () => {
    if (formData.mobile.length !== 10) return;
    
    // Prevent multiple simultaneous checks
    if (checkMobileInProgress.current || checkingMobile) return;
    
    checkMobileInProgress.current = true;
    setCheckingMobile(true);
    try {
      // Normalize mobile number
      let normalizedMobile;
      try {
        normalizedMobile = normalizeIndiaMobile(formData.mobile);
      } catch (error: any) {
        showToast(error.message || 'Invalid mobile number', 'error');
        setCheckingMobile(false);
        return;
      }

      // Check if mobile exists
      const response = await fetch(`${getApiUrl()}/auth/check-mobile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile: normalizedMobile }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to check mobile');
      }

      if (data.exists) {
        // Mobile exists - show login form
        setFlowState('login');
      } else {
        // Mobile doesn't exist - show signup form
        setFlowState('signup');
      }
    } catch (error: any) {
      showToast(error.message || 'Something went wrong', 'error');
      setFlowState('checking');
    } finally {
      setCheckingMobile(false);
      checkMobileInProgress.current = false;
    }
  };

  // Check mobile when user enters 10 digits (with debounce)
  useEffect(() => {
    if (formData.mobile.length === 10 && flowState === 'checking' && !checkingMobile && !checkMobileInProgress.current) {
      // Add a small delay to prevent rapid-fire requests
      const timer = setTimeout(() => {
        if (formData.mobile.length === 10 && flowState === 'checking') {
          handleCheckMobile();
        }
      }, 300); // 300ms debounce
      
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.mobile, flowState]);

  // Login flow
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.password) {
      showToast('Password is required', 'error');
      return;
    }

    setLoading(true);
    try {
      // Normalize mobile number
      let normalizedMobile;
      try {
        normalizedMobile = normalizeIndiaMobile(formData.mobile);
      } catch (error: any) {
        showToast(error.message || 'Invalid mobile number', 'error');
        setLoading(false);
        return;
      }

      const loginData = await authService.login(normalizedMobile, formData.password);
      
      // Merge guest cart with user cart on login
      const userId = loginData.user?._id || loginData.user?.id;
      if (userId) {
        await cartService.mergeCartOnLogin(userId);
      }

      // Check for redirect path, otherwise go to home
      const redirectPath = sessionStorage.getItem('redirectAfterAuth') || '/';
      sessionStorage.removeItem('redirectAfterAuth');

      // Force a page reload to refresh all cart data and redirect
      window.location.href = redirectPath;
    } catch (error: any) {
      showToast(error.message || 'Login failed', 'error');
      setLoading(false);
    }
  };

  // Signup: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent multiple simultaneous requests
    if (loading || resendTimer > 0 || sendOtpInProgress.current) {
      return;
    }
    
    sendOtpInProgress.current = true;

    if (!formData.name || !formData.password) {
      showToast('Please fill all fields', 'error');
      sendOtpInProgress.current = false;
      return;
    }

    if (formData.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      sendOtpInProgress.current = false;
      return;
    }

    setLoading(true);
    try {
      // Normalize mobile number
      let normalizedMobile;
      try {
        normalizedMobile = normalizeIndiaMobile(formData.mobile);
      } catch (error: any) {
        showToast(error.message || 'Invalid mobile number', 'error');
        setLoading(false);
        sendOtpInProgress.current = false;
        return;
      }

      const response = await fetch(`${getApiUrl()}/auth/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile: normalizedMobile }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle rate limiting specifically
        if (response.status === 429) {
          const retryAfter = data.retryAfter || 60;
          setResendTimer(retryAfter);
          throw new Error(`Too many requests. Please wait ${retryAfter} seconds before trying again.`);
        }
        throw new Error(data.error || 'Failed to send OTP');
      }

      showToast('OTP sent successfully', 'success');
      setFlowState('otp-sent');
      setResendTimer(60);
    } catch (error: any) {
      showToast(error.message || 'Failed to send OTP', 'error');
    } finally {
      setLoading(false);
      sendOtpInProgress.current = false;
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendTimer > 0) return;

    setLoading(true);
    try {
      // Normalize mobile number
      let normalizedMobile;
      try {
        normalizedMobile = normalizeIndiaMobile(formData.mobile);
      } catch (error: any) {
        showToast(error.message || 'Invalid mobile number', 'error');
        setLoading(false);
        return;
      }

      const response = await fetch(`${getApiUrl()}/auth/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile: normalizedMobile }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle rate limiting specifically
        if (response.status === 429) {
          const retryAfter = data.retryAfter || 60;
          setResendTimer(retryAfter);
          throw new Error(`Too many requests. Please wait ${retryAfter} seconds before trying again.`);
        }
        throw new Error(data.error || 'Failed to resend OTP');
      }

      showToast('OTP resent successfully', 'success');
      setResendTimer(60);
    } catch (error: any) {
      showToast(error.message || 'Failed to resend OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Signup: Verify OTP and create account
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otp.length !== 6) {
      showToast('Please enter 6-digit OTP', 'error');
      return;
    }

    setLoading(true);
    try {
      // Normalize mobile number
      let normalizedMobile;
      try {
        normalizedMobile = normalizeIndiaMobile(formData.mobile);
      } catch (error: any) {
        showToast(error.message || 'Invalid mobile number', 'error');
        setLoading(false);
        return;
      }

      // Signup with OTP verification
      const signupPayload = {
        name: formData.name,
        mobile: normalizedMobile,
        password: formData.password,
        otp: otp,
      };
      
      console.log('[SIGNUP] Sending payload:', { ...signupPayload, password: '***', otp: '***' });
      
      const response = await fetch(`${getApiUrl()}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(signupPayload),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('[SIGNUP] Error response:', data);
        throw new Error(data.error || 'Signup failed');
      }

      // Store token and user data
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('userLoggedIn'));
        }
      }

      // Merge guest cart with user cart
      const userId = data.user?.id || data.user?._id;
      if (userId) {
        await cartService.mergeCartOnLogin(userId);
      }

      showToast('Account created successfully!', 'success');

      // Check for redirect path, otherwise go to home
      const redirectPath = sessionStorage.getItem('redirectAfterAuth') || '/';
      sessionStorage.removeItem('redirectAfterAuth');

      // Force a page reload to refresh all cart data and redirect
      setTimeout(() => {
        window.location.href = redirectPath;
      }, 1000);
    } catch (error: any) {
      showToast(error.message || 'Signup failed', 'error');
      setLoading(false);
    }
  };

  // Forgot password link handler
  const handleForgotPassword = () => {
    router.push('/forgot-password');
  };

  // Determine button text and action
  const getButtonConfig = () => {
    if (flowState === 'login') {
      return { text: 'Login', action: handleLogin };
    } else if (flowState === 'signup') {
      return { text: 'Send OTP', action: handleSendOtp };
    } else if (flowState === 'otp-sent') {
      return { text: 'Verify & Sign Up', action: handleSignup };
    }
    return { text: 'Continue', action: handleCheckMobile };
  };

  const buttonConfig = getButtonConfig();

  return (
    <main 
      className="flex items-center justify-center min-h-screen p-4 sm:p-6 relative"
      
    >
      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-black/20"></div>
      
      <div className="w-full max-w-md bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-4 sm:p-6 md:p-8 relative z-10">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img 
            src="/melting_candles_logo.png" 
            alt="Melting Love" 
            className="h-16 w-16 sm:h-40 sm:w-40 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
        
        <h1 className="text-2xl font-bold text-center mb-6">
          {flowState === 'login' ? 'Login' : flowState === 'otp-sent' ? 'Verify OTP' : 'Welcome'}
        </h1>

        {/* Toast notifications */}
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 rounded-lg shadow-lg ${
                toast.type === 'success'
                  ? 'bg-green-100 text-green-800 border border-green-400'
                  : 'bg-red-100 text-red-800 border border-red-400'
              }`}
            >
              {toast.message}
            </div>
          ))}
        </div>

        <form onSubmit={buttonConfig.action} className="space-y-4">
          {/* Mobile Number - Always visible */}
          <div>
            <label className="block text-sm font-medium mb-1">Mobile Number</label>
            <input
              type="tel"
              value={formData.mobile}
              onChange={handleMobileChange}
              placeholder="Enter 10-digit mobile number"
              required
              maxLength={10}
              disabled={loading || flowState === 'otp-sent'}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black disabled:bg-gray-100"
            />
            {checkingMobile && (
              <p className="text-xs text-gray-500 mt-1">Checking...</p>
            )}
          </div>

          {/* Name - Only during signup (before OTP) */}
          {flowState === 'signup' && (
            <div className="animate-fadeIn">
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your name"
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Password - Show for login and signup (before OTP) */}
          {(flowState === 'login' || flowState === 'signup') && (
            <div className={flowState === 'signup' ? 'animate-fadeIn' : ''}>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={flowState === 'login' ? 'Enter your password' : 'Enter password (min 6 characters)'}
                required
                minLength={flowState === 'signup' ? 6 : undefined}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          )}

          {/* OTP - Only after OTP is sent */}
          {flowState === 'otp-sent' && (
            <div className="animate-fadeIn">
              <label className="block text-xs font-medium mb-1">Enter 6-digit OTP</label>
              <input
                type="text"
                value={otp}
                onChange={handleOtpChange}
                placeholder="Enter 6-digit OTP"
                required
                maxLength={6}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-center text-2xl tracking-widest"
              />
              <p className="text-sm text-gray-600 mt-2">
                OTP sent to {formData.mobile.substring(0, 2)}****{formData.mobile.substring(6)}
              </p>
              <div className="text-center mt-2">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendTimer > 0}
                  className="hover:underline text-sm disabled:text-gray-400"
                  style={{ color: resendTimer > 0 ? undefined : '#000000' }}
                >
                  {resendTimer > 0
                    ? `Resend OTP in ${resendTimer}s`
                    : 'Resend OTP'}
                </button>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={
              loading ||
              formData.mobile.length !== 10 ||
              (flowState === 'login' && !formData.password) ||
              (flowState === 'signup' && (!formData.name || formData.password.length < 6 || resendTimer > 0)) ||
              (flowState === 'otp-sent' && otp.length !== 6)
            }
            className="w-full text-white py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            style={{ backgroundColor: '#000000' }}
            onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = '#333333' }}
            onMouseLeave={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = '#000000' }}
          >
            {loading 
              ? 'Processing...' 
              : flowState === 'signup' && resendTimer > 0
              ? `Wait ${resendTimer}s`
              : buttonConfig.text}
          </button>

          {/* Forgot Password Link - Only during login */}
          {flowState === 'login' && (
            <div className="text-center">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="hover:underline text-sm"
                style={{ color: '#000000' }}
              >
                Forgot Password?
              </button>
            </div>
          )}
        </form>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in;
        }
      `}</style>
    </main>
  );
}
