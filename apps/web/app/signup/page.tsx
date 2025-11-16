'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { normalizeIndiaMobile } from '../../lib/phone';
import { getApiUrl } from '../../lib/config.js';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // Step 1 form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    mobile: '',
  });

  // Step 2 OTP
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
  };

  // Handle OTP input - only allow 6 digits
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
  };

  // Step 1: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.password || !formData.mobile) {
      showToast('Please fill all fields', 'error');
      return;
    }

    if (formData.mobile.length !== 10) {
      showToast('Mobile number must be 10 digits', 'error');
      return;
    }

    setLoading(true);
    try {
      // Normalize mobile number before sending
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
        throw new Error(data.error || 'Failed to send OTP');
      }

      showToast('OTP sent successfully', 'success');
      setStep(2);
      setResendTimer(60);
    } catch (error: any) {
      showToast(error.message || 'Failed to send OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendTimer > 0) return;

    setLoading(true);
    try {
      // Normalize mobile number before sending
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

  // Step 2: Verify OTP and Signup
  const handleVerifyAndSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otp.length !== 6) {
      showToast('Please enter 6-digit OTP', 'error');
      return;
    }

    setLoading(true);
    try {
      // Normalize mobile number before sending
      let normalizedMobile;
      try {
        normalizedMobile = normalizeIndiaMobile(formData.mobile);
      } catch (error: any) {
        showToast(error.message || 'Invalid mobile number', 'error');
        setLoading(false);
        return;
      }
      
      // First verify OTP
      const verifyResponse = await fetch(`${getApiUrl()}/auth/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mobile: normalizedMobile,
          otp: otp,
        }),
      });

      const verifyData = await verifyResponse.json();

      if (!verifyResponse.ok) {
        throw new Error(verifyData.error || 'OTP verification failed');
      }

      // If verified, proceed with signup
      const signupResponse = await fetch(`${getApiUrl()}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          mobile: normalizedMobile,
        }),
      });

      const signupData = await signupResponse.json();

      if (!signupResponse.ok) {
        throw new Error(signupData.error || 'Signup failed');
      }

      // Store token and user data
      if (signupData.token) {
        localStorage.setItem('token', signupData.token);
        localStorage.setItem('user', JSON.stringify(signupData.user));
      }

      showToast('Signup successful! Redirecting...', 'success');
      
      // Check for redirect path, otherwise go to home
      const redirectPath = sessionStorage.getItem('redirectAfterAuth') || '/';
      sessionStorage.removeItem('redirectAfterAuth');
      
      // Redirect to intended page or home
      setTimeout(() => {
        router.push(redirectPath);
      }, 1000);
    } catch (error: any) {
      showToast(error.message || 'Verification or signup failed', 'error');
      setLoading(false);
    }
  };

  return (
    <main className="flex items-center justify-center min-h-screen p-4 sm:p-6">
      {/* Toast Container */}
      <div className="fixed top-4 right-2 sm:right-4 z-50 space-y-2 max-w-[calc(100vw-1rem)]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-lg shadow-lg ${
              toast.type === 'success'
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
            } animate-slide-in`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-4 sm:p-6 md:p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Sign Up</h1>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your password"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Mobile Number</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  +91
                </span>
                <input
                  type="text"
                  value={formData.mobile}
                  onChange={handleMobileChange}
                  required
                  maxLength={10}
                  className="w-full px-3 py-2 border rounded-r-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="9876543210"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Enter 10-digit mobile number</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndSignup} className="space-y-4">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600">
                OTP sent to <span className="font-semibold">+91 {formData.mobile}</span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Enter OTP</label>
              <input
                type="text"
                value={otp}
                onChange={handleOtpChange}
                required
                maxLength={6}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest"
                placeholder="123456"
              />
              <p className="text-xs text-gray-500 mt-1">Enter 6-digit OTP</p>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Verifying...' : 'Verify & Sign Up'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendTimer > 0 || loading}
                className="text-blue-600 hover:underline disabled:text-gray-400 disabled:cursor-not-allowed text-sm"
              >
                {resendTimer > 0
                  ? `Resend OTP in ${resendTimer}s`
                  : 'Resend OTP'}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp('');
                  setResendTimer(0);
                }}
                className="text-gray-600 hover:underline text-sm"
              >
                Change Mobile Number
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => router.push('/login')}
            className="text-blue-600 hover:underline text-sm"
          >
            Already have an account? Login
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </main>
  );
}

