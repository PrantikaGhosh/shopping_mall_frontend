'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Shield, RefreshCw } from 'lucide-react';
import { validateOtp, sendOtp } from '@/lib/api';
import { setAuthCookies } from '@/lib/auth';
import { toast } from 'sonner';

interface OtpFormProps {
  email: string;
  onSuccess: (authData: { email: string; role: string; authToken: string }) => void;
  onBack: () => void;
}

export const OtpForm: React.FC<OtpFormProps> = ({ email, onSuccess, onBack }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);
  const [resendTimeLeft, setResendTimeLeft] = useState(30); // 30 seconds
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // OTP expiry timer
    const otpTimer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(otpTimer);
          toast.error('OTP expired. Please request a new one.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Resend timer
    const resendTimer = setInterval(() => {
      setResendTimeLeft((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(resendTimer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(otpTimer);
      clearInterval(resendTimer);
    };
  }, []);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter all 6 digits');
      return;
    }

    setIsLoading(true);

    try {
      const response = await validateOtp(email, parseInt(otpString));
      const authData = {
        email,
        role: response.role,
        authToken: response.auth_token,
      };
      
      setAuthCookies(authData);
      toast.success('Login successful!');
      onSuccess(authData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await sendOtp(email);
      toast.success('New OTP sent successfully');
      setTimeLeft(300);
      setCanResend(false);
      setResendTimeLeft(30);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (error) {
      toast.error('Failed to resend OTP');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isOtpComplete = otp.every(digit => digit !== '');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <Card className="w-full max-w-md shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Enter OTP</CardTitle>
          <CardDescription className="text-gray-600 mt-2">
            We've sent a 6-digit code to<br />
            <span className="font-medium text-gray-800">{email}</span>
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center space-x-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => inputRefs.current[index] = el}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  disabled={isLoading}
                />
              ))}
            </div>

            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">
                OTP expires in: <span className="font-medium text-red-600">{formatTime(timeLeft)}</span>
              </p>
              
              {canResend ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleResend}
                  className="text-blue-600 hover:text-blue-700 p-0 h-auto font-medium"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Resend OTP
                </Button>
              ) : (
                <p className="text-sm text-gray-500">
                  Resend available in {resendTimeLeft}s
                </p>
              )}
            </div>

            <div className="space-y-3">
              <Button
                type="submit"
                disabled={!isOtpComplete || isLoading || timeLeft === 0}
                className="w-full h-12 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Verifying...
                  </div>
                ) : (
                  'Verify OTP'
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={onBack}
                className="w-full h-12 text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                disabled={isLoading}
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Email
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};