import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Smartphone } from 'lucide-react';
import { DeskproLogo } from './DeskproLogo';
import { FoodImage } from './FoodImage';
import { FOOD_IMAGES } from '../data/deskproData';
import type { UserProfile } from '../types/deskpro';

interface SplashAndLoginProps {
  initialStage?: 'splash' | 'login';
  onComplete: (user: UserProfile) => void;
}

const DEMO_OTP = '4829';

export function SplashAndLogin({ initialStage = 'splash', onComplete }: SplashAndLoginProps) {
  const [stage, setStage] = useState<'splash' | 'phone' | 'otp'>(
    initialStage === 'login' ? 'phone' : 'splash'
  );
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (stage !== 'splash') return;
    const timer = window.setTimeout(() => {
      setStage('phone');
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'otp' || resendTimer <= 0) return;
    const interval = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stage, resendTimer]);

  const handleGuestMode = () => {
    onComplete({
      isGuest: true,
      name: 'Guest Foodie',
      phone: '',
      email: '',
      memberSince: 'Guest Session',
    });
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setPhoneError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setPhoneError('');
    setOtp(['', '', '', '']);
    setOtpError('');
    setResendTimer(30);
    setStage('otp');
    window.setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 120);
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = digit;
    setOtp(nextOtp);
    setOtpError('');

    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleAutoFillDemoOtp = () => {
    const digits = DEMO_OTP.split('');
    setOtp(digits);
    setOtpError('');
    otpRefs.current[3]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otp.join('');
    if (entered.length !== 4) {
      setOtpError('Enter the 4-digit OTP sent to your number.');
      return;
    }
    setIsVerifying(true);
    window.setTimeout(() => {
      setIsVerifying(false);
      onComplete({
        isGuest: false,
        name: 'Aarav Sharma',
        phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`,
        email: 'aarav.sharma@deskpro.in',
        memberSince: 'Member since 2025',
      });
    }, 450);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#1C1C1C]">
      <AnimatePresence mode="wait">
        {stage === 'splash' ? (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setStage('phone')}
            className="min-h-screen w-full bg-[#E23744] flex flex-col items-center justify-center px-6 cursor-pointer relative overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.86, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center"
            >
              <DeskproLogo variant="white" size="lg" />
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.45 }}
                className="mt-4 text-base font-medium text-white/90 tracking-tight"
              >
                Cravings delivered hot in minutes
              </motion.p>
            </motion.div>

            {/* Minimalist bottom progress bar */}
            <div className="absolute bottom-14 w-36 h-1 bg-white/25 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.55, ease: 'easeInOut' }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full bg-white rounded-full"
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="auth"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left / Top Food Hero Visual */}
            <div className="relative h-64 sm:h-72 lg:h-auto lg:col-span-6 xl:col-span-7 overflow-hidden bg-[#1C1C1C]">
              <FoodImage
                src={FOOD_IMAGES.biryani}
                alt="Freshly prepared Hyderabadi biryani and Indian delicacies on Deskpro"
                className="w-full h-full object-cover"
                fallbackTitle="Deskpro Food Delivery"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />

              {/* Top bar inside visual for mobile skip */}
              <div className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex items-center justify-between">
                <DeskproLogo variant="white" size="sm" />
                <button
                  type="button"
                  onClick={handleGuestMode}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md text-white text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                >
                  Skip for now
                </button>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 lg:p-12 text-white">
                <p className="text-xs sm:text-sm font-medium text-white/85 mb-2">
                  Bengaluru · Mumbai · Delhi NCR · Hyderabad
                </p>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-5xl font-extrabold leading-tight tracking-tight text-balance max-w-xl">
                  India’s fastest table-to-desk food delivery
                </h1>
                <p className="hidden lg:block mt-3 text-base text-white/85 max-w-lg">
                  Order aromatic dum biryanis, sourdough pizzas, royal veg thalis, and artisanal desserts with live tracking and zero hidden fees.
                </p>
              </div>
            </div>

            {/* Right / Bottom Clean Phone + OTP Form */}
            <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between bg-white px-5 py-7 sm:px-10 sm:py-10 lg:px-12 lg:py-14">
              <div className="w-full max-w-md mx-auto">
                <div className="hidden lg:flex items-center justify-between mb-10">
                  <DeskproLogo variant="crimson" size="md" />
                  <button
                    type="button"
                    onClick={handleGuestMode}
                    className="min-h-[44px] px-3 text-sm font-semibold text-[#595959] hover:text-[#E23744] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Skip for now
                  </button>
                </div>

                {stage === 'phone' ? (
                  <div>
                    <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#1C1C1C]">
                      Log in or sign up
                    </h2>
                    <p className="mt-1.5 text-sm text-[#595959]">
                      Enter your mobile number to get an instant OTP and unlock Deskpro offers.
                    </p>

                    <form onSubmit={handleSendOtp} className="mt-7 space-y-4">
                      <div>
                        <label
                          htmlFor="deskpro-phone"
                          className="block text-xs font-semibold text-[#1C1C1C] mb-2"
                        >
                          Mobile Number
                        </label>
                        <div
                          className={`flex items-center h-13 rounded-xl border transition-colors bg-white overflow-hidden ${
                            phoneError
                              ? 'border-[#E23744] ring-2 ring-[#E23744]/15'
                              : 'border-neutral-300 focus-within:border-[#1C1C1C] focus-within:ring-2 focus-within:ring-[#1C1C1C]/10'
                          }`}
                        >
                          <span className="h-full px-3.5 flex items-center gap-1.5 bg-neutral-50 border-r border-neutral-200 text-sm font-semibold text-[#1C1C1C] tabular-nums shrink-0">
                            <Smartphone className="w-4 h-4 text-[#E23744]" />
                            +91
                          </span>
                          <input
                            id="deskpro-phone"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel-national"
                            maxLength={10}
                            value={phone}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                              setPhone(digits);
                              if (phoneError) setPhoneError('');
                            }}
                            placeholder="98765 43210"
                            className="w-full h-full px-3.5 text-base font-medium text-[#1C1C1C] placeholder:text-neutral-400 focus:outline-none tabular-nums"
                          />
                        </div>
                        {phoneError && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-[#E23744]">
                            {phoneError}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#E23744] hover:bg-[#C82835] active:scale-[0.99] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E23744]"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>

                    <div className="my-6 flex items-center gap-3">
                      <div className="h-px flex-1 bg-neutral-200" />
                      <span className="text-xs font-medium text-[#595959]">or</span>
                      <div className="h-px flex-1 bg-neutral-200" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGuestMode}
                      className="w-full h-12 rounded-xl border border-neutral-300 hover:border-neutral-400 hover:bg-neutral-50 active:scale-[0.99] text-[#1C1C1C] font-semibold text-sm flex items-center justify-center transition-all cursor-pointer"
                    >
                      Continue as Guest (Skip for now)
                    </button>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => setStage('phone')}
                      className="min-h-[44px] -ml-2 px-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#595959] hover:text-[#1C1C1C] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Change number</span>
                    </button>

                    <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1C1C1C]">
                      Verify with OTP
                    </h2>
                    <p className="mt-1.5 text-sm text-[#595959]">
                      We sent a 4-digit verification code to{' '}
                      <span className="font-semibold text-[#1C1C1C] tabular-nums">
                        +91 {phone.slice(0, 5)} {phone.slice(5)}
                      </span>
                    </p>

                    <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
                      <div className="grid grid-cols-4 gap-3">
                        {otp.map((digit, index) => (
                          <input
                            key={index}
                            ref={(el) => {
                              otpRefs.current[index] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            aria-label={`OTP digit ${index + 1}`}
                            value={digit}
                            onChange={(e) => handleOtpChange(index, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                            className="h-14 rounded-xl border border-neutral-300 focus:border-[#E23744] focus:ring-2 focus:ring-[#E23744]/15 text-center font-display text-2xl font-bold text-[#1C1C1C] tabular-nums focus:outline-none transition-colors"
                          />
                        ))}
                      </div>

                      {otpError && (
                        <p role="alert" className="text-xs font-medium text-[#E23744]">
                          {otpError}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={handleAutoFillDemoOtp}
                          className="min-h-[40px] font-semibold text-[#E23744] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Auto-fill demo OTP ({DEMO_OTP})</span>
                        </button>

                        {resendTimer > 0 ? (
                          <span className="text-[#595959] tabular-nums">
                            Resend in 00:{String(resendTimer).padStart(2, '0')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setResendTimer(30)}
                            className="min-h-[40px] font-semibold text-[#1C1C1C] hover:text-[#E23744] cursor-pointer"
                          >
                            Resend OTP
                          </button>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isVerifying}
                        className="w-full h-12 rounded-xl bg-[#E23744] hover:bg-[#C82835] disabled:opacity-60 active:scale-[0.99] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>{isVerifying ? 'Verifying...' : 'Verify & Explore Food'}</span>
                      </button>
                    </form>
                  </div>
                )}
              </div>

              <div className="w-full max-w-md mx-auto mt-8 pt-5 border-t border-neutral-100 flex items-center justify-between text-xs text-[#595959]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#24963F]" />
                  <span>100% secure checkout</span>
                </span>
                <span>Terms · Privacy</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
