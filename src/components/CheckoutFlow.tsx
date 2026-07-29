import React, { useState, useEffect } from 'react';
import {
  Check,
  ShieldCheck,
  Lock,
  QrCode,
  Smartphone,
  CreditCard,
  Building2,
  Copy,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Eye,
  Mail,
  Users,
  Globe,
  Briefcase,
  X,
  Building,
  ChevronDown,
  Landmark,
  ChevronRight
} from 'lucide-react';

interface CheckoutFlowProps {
  initialPlan?: string;
  onClose: () => void;
  onCompleteSuccess: (companyName: string) => void;
}

type Step = 'company' | 'plan' | 'payment' | 'success';

type PaymentCategory = 'card' | 'upi' | 'bank_transfer';
type CardSubtype = 'credit' | 'debit';
type UpiApp = 'phonepe' | 'paytm' | 'gpay' | 'bhim' | 'amazonpay' | 'qr';

const PLANS = [
  {
    id: 'Starter',
    name: 'Starter plan',
    desc: 'For small teams getting started with automated payroll.',
    monthlyPrice: 29,
    yearlyPrice: 290,
    features: ['Up to 15 employees', 'Automated direct payroll', 'Basic tax compliance', 'Email support'],
  },
  {
    id: 'Growth',
    name: 'Growth plan',
    desc: 'For scaling companies needing advanced compliance.',
    monthlyPrice: 79,
    yearlyPrice: 790,
    popular: true,
    features: [
      'Up to 100 employees',
      'Multi-state tax compliance',
      'Direct deposit & Instant UPI payout',
      'HR, IT & spend management',
      '24/7 Priority support',
    ],
  },
  {
    id: 'Enterprise',
    name: 'Enterprise Pro',
    desc: 'For large organizations needing custom controls.',
    monthlyPrice: 199,
    yearlyPrice: 1990,
    features: [
      'Unlimited employees',
      'Dedicated compliance manager',
      'Custom ERP & API integrations',
      'Custom SLA & Audit logs',
    ],
  },
];

const UPI_APPS_LIST = [
  {
    id: 'gpay' as UpiApp,
    name: 'Google Pay',
    subtext: 'G Pay UPI',
    logoUrl: 'https://play-lh.googleusercontent.com/Wbik2RoUSGgWEg8ybAhFaMJO2fE7x9gqCXfwbmW0YPjh6TKcjKzecth8GaYkbUBYtLZXhyfVMpqkIuJgTM8p',
  },
  {
    id: 'phonepe' as UpiApp,
    name: 'PhonePe',
    subtext: 'UPI · Wallet · Instant Payout',
    logoUrl: 'https://play-lh.googleusercontent.com/ARGoCZk-5QCKPpyTsGhn1WahhPbVMa95T1U7clwnI8gjtW-YNY96rAANqFkuENbU35IbYF2Gjg2UjZXA495x0A',
  },
  {
    id: 'paytm' as UpiApp,
    name: 'Paytm',
    subtext: 'Paytm Wallet · UPI',
    logoUrl: 'https://play-lh.googleusercontent.com/WDGsMRuVENnZPEpV4DEaXw12qtMY3em85xpmZqcXzeh0iT_eXFtAU9VUj-Z7xNQQd5DMqrkKSs9D0qbI1rlt',
  },
  {
    id: 'bhim' as UpiApp,
    name: 'BHIM UPI',
    subtext: 'NPCI Standard UPI',
    logoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTZFta6sUhJcweg-LXAC-Pn6T_4N8MbATf_OxfsfKTAA&s',
  },
  {
    id: 'amazonpay' as UpiApp,
    name: 'Amazon Pay',
    subtext: 'Amazon Pay Balance & UPI',
    logoUrl: 'https://cdn-icons-png.flaticon.com/512/5968/5968269.png',
  },
  {
    id: 'qr' as UpiApp,
    name: 'Scan Any UPI QR Code',
    subtext: 'Scan with any UPI scanner app',
    logoUrl: '',
  },
];

export const CheckoutFlow: React.FC<CheckoutFlowProps> = ({
  initialPlan = 'Growth',
  onClose,
  onCompleteSuccess,
}) => {
  const [currentStep, setCurrentStep] = useState<Step>('company');

  // Step 1: Company Form State
  const [companyName, setCompanyName] = useState('Acme Technologies Pvt. Ltd.');
  const [workEmail, setWorkEmail] = useState('pasumarthynani07@gmail.com');
  const [password, setPassword] = useState('password123');
  const [companySize, setCompanySize] = useState('1-15');
  const [country, setCountry] = useState('India');
  const [industry, setIndustry] = useState('Software');

  // Step 2: Plan State
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    initialPlan.toLowerCase().includes('starter')
      ? 'Starter'
      : initialPlan.toLowerCase().includes('enterprise')
      ? 'Enterprise'
      : 'Growth'
  );
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Step 3: Payment 3-Line Category State (UPI First)
  const [paymentCategory, setPaymentCategory] = useState<PaymentCategory>('upi');
  const [cardSubtype, setCardSubtype] = useState<CardSubtype>('credit');

  // Card Inputs
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('889');
  const [cardName, setCardName] = useState('PASUMARTHY NANI');

  // UPI State
  const [selectedUpiApp, setSelectedUpiApp] = useState<UpiApp | null>('phonepe');
  const [qrTimer, setQrTimer] = useState(300); // 5 min = 300 sec
  const [autoUpiCountdown, setAutoUpiCountdown] = useState<number | null>(null);

  // Bank Transfer
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [copiedAccount, setCopiedAccount] = useState(false);

  // Processing & Success State
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [paymentSuccessAnim, setPaymentSuccessAnim] = useState<'loading' | 'done'>('loading');
  const [showPlanModal, setShowPlanModal] = useState(false);

  // 5 Min QR timer tick
  useEffect(() => {
    let interval: any;
    if (currentStep === 'payment' && paymentCategory === 'upi' && qrTimer > 0) {
      interval = setInterval(() => {
        setQrTimer((prev) => (prev > 0 ? prev - 1 : 300));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentStep, paymentCategory, qrTimer]);

  // Automatic 5-second UPI transaction completion
  useEffect(() => {
    let timer: any;
    if (autoUpiCountdown !== null && autoUpiCountdown > 0) {
      timer = setInterval(() => {
        setAutoUpiCountdown((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
      }, 1000);
    } else if (autoUpiCountdown === 0) {
      setAutoUpiCountdown(null);
      handleProcessPayment();
    }
    return () => clearInterval(timer);
  }, [autoUpiCountdown]);

  // Success screen loading -> tick animation
  useEffect(() => {
    if (currentStep === 'success') {
      setPaymentSuccessAnim('loading');
      const timer = setTimeout(() => {
        setPaymentSuccessAnim('done');
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const activePlanObj = PLANS.find((p) => p.id === selectedPlanId) || PLANS[1];
  const price = billingCycle === 'monthly' ? activePlanObj.monthlyPrice : activePlanObj.yearlyPrice;

  const handleSelectUpiApp = (app: UpiApp) => {
    setSelectedUpiApp(app);
    setQrTimer(300);
    setAutoUpiCountdown(5); // Start 5s countdown to auto payment success
  };

  const handleProcessPayment = () => {
    setIsProcessing(true);
    const randomTxn = 'TXN_' + Math.floor(100000000 + Math.random() * 900000000);
    setTransactionId(randomTxn);

    setTimeout(() => {
      setIsProcessing(false);
      setCurrentStep('success');
    }, 1500);
  };

  const handleCopyBankDetails = () => {
    navigator.clipboard?.writeText('NXPY8830192401 | IFSC: NXPY0004921 | HDFC Bank');
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[250] flex flex-col bg-gradient-to-b from-blue-900 via-blue-950 to-slate-950 text-slate-900 overflow-y-auto min-h-screen">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-blue-800/60 bg-blue-950/90 backdrop-blur-md text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8">
          {/* Brand Logo */}
          <button
            onClick={onClose}
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white cursor-pointer group"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-500/40 transition group-hover:scale-105 border border-blue-400/30">
              N
            </span>
            <span>NexusPay</span>
          </button>

          {/* Stepper Progress Bar */}
          <div className="flex items-center gap-2 sm:gap-6 text-xs sm:text-sm font-medium">
            {/* Step 1 */}
            <div className="flex items-center gap-2">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition ${
                  currentStep === 'company'
                    ? 'bg-white text-blue-950 shadow-md ring-2 ring-blue-300'
                    : 'bg-blue-800/60 text-blue-200'
                }`}
              >
                {currentStep !== 'company' ? '✓' : '1'}
              </span>
              <span
                className={
                  currentStep === 'company'
                    ? 'font-bold text-white'
                    : 'text-blue-300'
                }
              >
                Company
              </span>
            </div>

            <div className="h-px w-6 sm:w-12 bg-blue-800/80" />

            {/* Step 2 */}
            <div className="flex items-center gap-2">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition ${
                  currentStep === 'plan'
                    ? 'bg-white text-blue-950 shadow-md ring-2 ring-blue-300'
                    : currentStep === 'payment' || currentStep === 'success'
                    ? 'bg-blue-800/60 text-blue-200'
                    : 'bg-blue-900/40 text-blue-400'
                }`}
              >
                {currentStep === 'payment' || currentStep === 'success' ? '✓' : '2'}
              </span>
              <span
                className={
                  currentStep === 'plan'
                    ? 'font-bold text-white'
                    : 'text-blue-300'
                }
              >
                Plan
              </span>
            </div>

            <div className="h-px w-6 sm:w-12 bg-blue-800/80" />

            {/* Step 3 */}
            <div className="flex items-center gap-2">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition ${
                  currentStep === 'payment' || currentStep === 'success'
                    ? 'bg-white text-blue-950 shadow-md ring-2 ring-blue-300'
                    : 'bg-blue-900/40 text-blue-400'
                }`}
              >
                3
              </span>
              <span
                className={
                  currentStep === 'payment' || currentStep === 'success'
                    ? 'font-bold text-white'
                    : 'text-blue-300'
                }
              >
                Payment
              </span>
            </div>
          </div>

          {/* Right link */}
          <div className="hidden sm:block text-xs sm:text-sm text-blue-200">
            Already registered?{' '}
            <button
              onClick={onClose}
              className="font-bold text-white hover:underline cursor-pointer"
            >
              Sign in
            </button>
          </div>
        </div>
      </header>

      {/* Main Flow Content Container */}
      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        {/* STEP 1: COMPANY REGISTRATION DETAILS */}
        {currentStep === 'company' && (
          <div className="mx-auto max-w-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Middle White Card */}
            <div className="rounded-3xl border border-blue-100 bg-white p-6 sm:p-10 shadow-2xl shadow-blue-950/50">
              {/* White & Blue Header Badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-extrabold text-blue-700 border border-blue-200/80 mb-3">
                <Building2 className="h-4 w-4 text-blue-600" />
                <span>Company Registration & Onboarding</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Register Your Company Details
              </h1>
              <p className="mt-1.5 text-sm font-medium text-slate-500">
                Provide your official business information to initialize your automated compliance and payroll workspace.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setCurrentStep('plan');
                }}
                className="mt-8 space-y-5"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Company Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Acme Technologies Pvt. Ltd."
                      className="w-full rounded-2xl border border-slate-200 bg-blue-50/20 py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition shadow-2xs"
                    />
                    <Building className="absolute left-3.5 top-3.5 h-4 w-4 text-blue-600" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Work Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={workEmail}
                        onChange={(e) => setWorkEmail(e.target.value)}
                        placeholder="admin@acme.com"
                        className="w-full rounded-2xl border border-slate-200 bg-blue-50/20 py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition shadow-2xs"
                      />
                      <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-blue-600" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full rounded-2xl border border-slate-200 bg-blue-50/20 py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition shadow-2xs"
                      />
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Company Size
                    </label>
                    <div className="relative">
                      <select
                        value={companySize}
                        onChange={(e) => setCompanySize(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-blue-50/20 py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition cursor-pointer shadow-2xs"
                      >
                        <option value="1-15">1-15 employees</option>
                        <option value="16-50">16-50 employees</option>
                        <option value="51-200">51-200 employees</option>
                        <option value="201-500">201-500 employees</option>
                        <option value="500+">500+ employees</option>
                      </select>
                      <Users className="absolute left-3.5 top-3.5 h-4 w-4 text-blue-600 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Country
                    </label>
                    <div className="relative">
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 bg-blue-50/20 py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition cursor-pointer shadow-2xs"
                      >
                        <option value="India">India</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Singapore">Singapore</option>
                        <option value="Germany">Germany</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                        <option value="UAE">United Arab Emirates</option>
                      </select>
                      <Globe className="absolute left-3.5 top-3.5 h-4 w-4 text-blue-600 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Industry
                  </label>
                  <div className="relative">
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-blue-50/20 py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition cursor-pointer shadow-2xs"
                    >
                      <option value="Software">Software & IT Services</option>
                      <option value="Fintech">Financial Services & Fintech</option>
                      <option value="E-commerce">E-Commerce & Retail</option>
                      <option value="Healthcare">Healthcare & BioTech</option>
                      <option value="Manufacturing">Manufacturing & Operations</option>
                      <option value="Consulting">Professional Consulting</option>
                    </select>
                    <Briefcase className="absolute left-3.5 top-3.5 h-4 w-4 text-blue-600 pointer-events-none" />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Continue to Plans</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT PLAN */}
        {currentStep === 'plan' && (
          <div className="mx-auto max-w-5xl animate-in fade-in zoom-in-95 duration-200">
            {/* Middle White Card Container */}
            <div className="rounded-3xl border border-blue-100 bg-white p-6 sm:p-10 shadow-2xl shadow-blue-950/50">
              <div className="text-center max-w-2xl mx-auto">
                <span className="inline-block rounded-full bg-blue-50 px-3.5 py-1 text-xs font-extrabold text-blue-700 border border-blue-200/80 mb-2">
                  Step 2 of 3 · Flexible Pricing
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Select a Plan for {companyName || 'Your Business'}
                </h1>
                <p className="mt-1.5 text-sm text-slate-500 font-medium">
                  All plans include a 14-day risk-free trial. Scale or adjust your plan anytime.
                </p>

                {/* Billing Toggle */}
                <div className="mt-6 inline-flex items-center rounded-full bg-slate-100 p-1 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`rounded-full px-5 py-2 text-xs font-extrabold transition cursor-pointer ${
                      billingCycle === 'monthly'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Monthly Billing
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('yearly')}
                    className={`rounded-full px-5 py-2 text-xs font-extrabold transition cursor-pointer ${
                      billingCycle === 'yearly'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Yearly (Save 20%)
                  </button>
                </div>
              </div>

              {/* Plans Grid */}
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {PLANS.map((plan) => {
                  const isSelected = selectedPlanId === plan.id;
                  const displayPrice = billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;

                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`relative flex flex-col justify-between rounded-2xl p-6 transition cursor-pointer border ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600 shadow-xl'
                          : 'border-slate-200 bg-white hover:border-blue-300 shadow-sm'
                      }`}
                    >
                      {plan.popular && (
                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-sm">
                          Most Popular
                        </span>
                      )}

                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-extrabold text-slate-900">
                            {plan.name}
                          </h3>
                          <div
                            className={`h-5 w-5 rounded-full border grid place-items-center ${
                              isSelected
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </div>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-500 font-medium">
                          {plan.desc}
                        </p>

                        <div className="mt-5 flex items-baseline gap-1">
                          <span className="text-3xl font-extrabold text-slate-900">
                            ${displayPrice}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            /{billingCycle === 'monthly' ? 'month' : 'year'}
                          </span>
                        </div>

                        <ul className="mt-6 space-y-3 text-xs text-slate-700 font-medium">
                          {plan.features.map((feat, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPlanId(plan.id);
                          setCurrentStep('payment');
                        }}
                        className={`mt-8 w-full rounded-full py-3 text-xs font-extrabold transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700'
                            : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        Select {plan.name}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCurrentStep('company')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Company Details
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep('payment')}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 hover:-translate-y-0.5 cursor-pointer"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PAYMENT PAGE (3 CLEAN CATEGORIES) */}
        {currentStep === 'payment' && (
          <div className="mx-auto max-w-3xl animate-in fade-in duration-200">
            {/* Middle White Card */}
            <div className="rounded-3xl border border-blue-100 bg-white p-6 sm:p-10 shadow-2xl shadow-blue-950/50">
              
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Complete Your Payment
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500">
                    Select your preferred payment method to initialize workspace access.
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700 border border-blue-200">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  <span>256-bit SSL Secure</span>
                </div>
              </div>

              {/* Order Summary Strip */}
              <div className="flex flex-wrap items-center justify-between bg-blue-50/60 p-4 rounded-2xl border border-blue-100 mb-6 text-xs">
                <div>
                  <span className="text-slate-500 font-medium">Selected Subscription:</span>
                  <div className="font-extrabold text-slate-900 text-sm">{activePlanObj.name}</div>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 font-medium">Amount Due:</span>
                  <div className="font-extrabold text-blue-700 text-base">${price}.00 / {billingCycle}</div>
                </div>
              </div>

              {/* 3 CLEAN PAYMENT CATEGORY LINES */}
              <div className="space-y-4">
                
                {/* LINE 1: UPI PAYMENTS (FIRST) */}
                <div
                  className={`rounded-2xl border transition ${
                    paymentCategory === 'upi'
                      ? 'border-purple-600 bg-purple-50/10 ring-2 ring-purple-600/30 shadow-md'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                  }`}
                >
                  {/* Category Header Bar */}
                  <button
                    type="button"
                    onClick={() => setPaymentCategory('upi')}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-purple-100 text-purple-700 font-bold">
                        <Smartphone className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-extrabold text-slate-900">
                          UPI Transactions (Google Pay, PhonePe, Paytm, BHIM, Amazon Pay)
                        </div>
                        <div className="text-xs font-medium text-slate-500">
                          Instant QR Code & Automatic Approval
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-extrabold text-purple-800">
                        INSTANT
                      </span>
                      {paymentCategory === 'upi' ? (
                        <ChevronDown className="h-5 w-5 text-purple-600" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Content for UPI */}
                  {paymentCategory === 'upi' && (
                    <div className="p-5 pt-0 border-t border-slate-100 animate-in fade-in duration-200 space-y-5">
                      
                      {/* Vertical List of Popular UPI Apps with LOGOS on the Left */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                          Select UPI Application
                        </label>

                        <div className="space-y-2.5">
                          {UPI_APPS_LIST.map((app) => {
                            const isAppSelected = selectedUpiApp === app.id;

                            return (
                              <button
                                key={app.id}
                                type="button"
                                onClick={() => handleSelectUpiApp(app.id)}
                                className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition cursor-pointer text-left ${
                                  isAppSelected
                                    ? 'border-purple-600 bg-purple-50/80 ring-2 ring-purple-600/40 shadow-xs'
                                    : 'border-slate-200 bg-white hover:border-purple-300 hover:bg-slate-50'
                                }`}
                              >
                                <div className="flex items-center gap-3.5">
                                  {app.logoUrl ? (
                                    <div className="h-10 w-10 grid place-items-center rounded-xl bg-white p-1 border border-slate-200/80 shadow-xs shrink-0 overflow-hidden">
                                      <img
                                        src={app.logoUrl}
                                        alt={app.name}
                                        className="h-full w-full object-contain rounded-lg"
                                        onError={(e) => {
                                          // Fallback to stylized box
                                          (e.currentTarget as HTMLElement).style.display = 'none';
                                        }}
                                      />
                                    </div>
                                  ) : (
                                    <div className="h-10 w-10 grid place-items-center rounded-xl bg-slate-900 text-white font-bold text-xs shadow-xs shrink-0">
                                      <QrCode className="h-5 w-5" />
                                    </div>
                                  )}
                                  <div>
                                    <div className="text-sm font-extrabold text-slate-900">
                                      {app.name}
                                    </div>
                                    <div className="text-[11px] font-medium text-slate-500">
                                      {app.subtext}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  {isAppSelected && (
                                    <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                                      Active
                                    </span>
                                  )}
                                  <ChevronRight className="h-4 w-4 text-slate-400" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* DUMMY REALISTIC QR CODE DISPLAY & 5-MIN TIMER */}
                      {selectedUpiApp && (
                        <div className="rounded-2xl bg-white p-5 border border-purple-200 shadow-md text-center space-y-4 animate-in zoom-in-95 duration-200">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-left">
                            <div className="flex items-center gap-2.5">
                              {UPI_APPS_LIST.find((a) => a.id === selectedUpiApp)?.logoUrl && (
                                <img
                                  src={UPI_APPS_LIST.find((a) => a.id === selectedUpiApp)?.logoUrl}
                                  alt="Selected App Logo"
                                  className="h-7 w-7 object-contain rounded-lg border border-slate-200 p-0.5 bg-white"
                                />
                              )}
                              <div>
                                <div className="text-xs font-extrabold text-slate-900">
                                  Scan QR with {UPI_APPS_LIST.find((a) => a.id === selectedUpiApp)?.name}
                                </div>
                                <div className="text-[10px] text-slate-500 font-medium">
                                  Real-time Payment Signal Listener Active
                                </div>
                              </div>
                            </div>
                            <div className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-extrabold font-mono">
                              Waiting for transaction ({formatTimer(qrTimer)})
                            </div>
                          </div>

                          {/* Realistic QR SVG */}
                          <div className="mx-auto flex max-w-[210px] flex-col items-center justify-center rounded-2xl bg-slate-50 p-4 border border-slate-200 shadow-inner">
                            <div className="p-2 bg-white rounded-xl shadow-xs">
                              <svg
                                className="h-36 w-36 text-slate-900"
                                viewBox="0 0 100 100"
                                fill="currentColor"
                              >
                                <rect x="0" y="0" width="28" height="28" rx="4" />
                                <rect x="4" y="4" width="20" height="20" fill="white" rx="2" />
                                <rect x="8" y="8" width="12" height="12" fill="currentColor" rx="1" />

                                <rect x="72" y="0" width="28" height="28" rx="4" />
                                <rect x="76" y="4" width="20" height="20" fill="white" rx="2" />
                                <rect x="80" y="8" width="12" height="12" fill="currentColor" rx="1" />

                                <rect x="0" y="72" width="28" height="28" rx="4" />
                                <rect x="4" y="76" width="20" height="20" fill="white" rx="2" />
                                <rect x="8" y="80" width="12" height="12" fill="currentColor" rx="1" />

                                <rect x="34" y="4" width="8" height="8" />
                                <rect x="46" y="4" width="8" height="8" />
                                <rect x="58" y="4" width="8" height="8" />
                                <rect x="34" y="16" width="8" height="8" />
                                <rect x="50" y="16" width="14" height="8" />

                                <rect x="4" y="34" width="8" height="8" />
                                <rect x="16" y="34" width="12" height="8" />
                                <rect x="34" y="34" width="16" height="16" />
                                <rect x="58" y="34" width="12" height="8" />
                                <rect x="76" y="34" width="16" height="8" />

                                <rect x="4" y="46" width="12" height="8" />
                                <rect x="20" y="46" width="8" height="8" />
                                <rect x="54" y="46" width="8" height="12" />
                                <rect x="70" y="46" width="12" height="8" />

                                <rect x="34" y="54" width="8" height="12" />
                                <rect x="46" y="58" width="12" height="8" />
                                <rect x="66" y="58" width="8" height="8" />
                                <rect x="82" y="58" width="12" height="8" />

                                <rect x="34" y="72" width="12" height="8" />
                                <rect x="50" y="72" width="8" height="12" />
                                <rect x="62" y="72" width="16" height="8" />
                                <rect x="82" y="72" width="12" height="16" />

                                {/* Center Badge */}
                                <rect x="42" y="42" width="16" height="16" fill="white" rx="3" />
                                <rect x="44" y="44" width="12" height="12" fill="#7c3aed" rx="2" />
                              </svg>
                            </div>

                            <div className="mt-2 text-[10px] font-mono font-bold text-slate-700">
                              UPI ID: nexuspay@hdfcbank
                            </div>
                          </div>

                          {/* 5-SECOND AUTOMATIC PROGRESS NOTIFIER */}
                          <div className="bg-purple-50 p-3.5 rounded-xl border border-purple-200 flex flex-col items-center gap-1.5">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-purple-900">
                              <span className="inline-block h-2.5 w-2.5 rounded-full bg-purple-600 animate-ping" />
                              <span>
                                {autoUpiCountdown !== null
                                  ? `Auto-confirming transaction in ${autoUpiCountdown}s...`
                                  : 'Waiting for mobile approval...'}
                              </span>
                            </div>
                            <p className="text-[11px] text-purple-700 font-medium">
                              Your payment will complete automatically without pressing any buttons.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={handleProcessPayment}
                            disabled={isProcessing}
                            className="w-full rounded-full bg-emerald-600 py-3 text-xs font-extrabold text-white shadow-md hover:bg-emerald-700 transition cursor-pointer flex items-center justify-center gap-2"
                          >
                            {isProcessing ? (
                              <>
                                <RefreshCw className="h-4 w-4 animate-spin" />
                                <span>Verifying Payment...</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Simulate Payment Done Instantly</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* LINE 2: CREDIT CARD / DEBIT CARD (SECOND) */}
                <div
                  className={`rounded-2xl border transition ${
                    paymentCategory === 'card'
                      ? 'border-blue-600 bg-blue-50/10 ring-2 ring-blue-600/30 shadow-md'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                  }`}
                >
                  {/* Category Header Bar */}
                  <button
                    type="button"
                    onClick={() => setPaymentCategory('card')}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600 font-bold">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-extrabold text-slate-900">
                          Credit Card / Debit Card
                        </div>
                        <div className="text-xs font-medium text-slate-500">
                          Visa, MasterCard, RuPay, Amex & All Major Bank Cards
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <span className="rounded bg-blue-900 px-1.5 py-0.5 text-[9px] font-bold text-white">VISA</span>
                        <span className="rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold text-white">MC</span>
                        <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">RUPAY</span>
                      </div>
                      {paymentCategory === 'card' ? (
                        <ChevronDown className="h-5 w-5 text-blue-600" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Content for Card */}
                  {paymentCategory === 'card' && (
                    <div className="p-5 pt-0 border-t border-slate-100 animate-in fade-in duration-200">
                      
                      {/* Subtype Toggle (Credit vs Debit) */}
                      <div className="my-4 flex gap-3">
                        <button
                          type="button"
                          onClick={() => setCardSubtype('credit')}
                          className={`flex-1 rounded-xl py-2.5 text-xs font-extrabold transition cursor-pointer border ${
                            cardSubtype === 'credit'
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          Credit Card
                        </button>

                        <button
                          type="button"
                          onClick={() => setCardSubtype('debit')}
                          className={`flex-1 rounded-xl py-2.5 text-xs font-extrabold transition cursor-pointer border ${
                            cardSubtype === 'debit'
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          Debit Card
                        </button>
                      </div>

                      {/* Card Details Form */}
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Card Number
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="4532 0000 0000 8821"
                              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-xs font-mono font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                            <CreditCard className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Expiry Date
                            </label>
                            <input
                              type="text"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="MM/YY"
                              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs font-mono font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Security Code (CVV)
                            </label>
                            <input
                              type="password"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="123"
                              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs font-mono font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Cardholder Name
                          </label>
                          <input
                            type="text"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="Full Name as printed on card"
                            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleProcessPayment}
                          disabled={isProcessing}
                          className="w-full rounded-full bg-blue-600 py-3.5 text-xs font-extrabold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition cursor-pointer flex items-center justify-center gap-2"
                        >
                          {isProcessing ? (
                            <>
                              <RefreshCw className="h-4 w-4 animate-spin" />
                              <span>Processing Card Payment...</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4" />
                              <span>Pay ${price}.00 Now</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* LINE 3: BANK TRANSFER */}
                <div
                  className={`rounded-2xl border transition ${
                    paymentCategory === 'bank_transfer'
                      ? 'border-emerald-600 bg-emerald-50/10 ring-2 ring-emerald-600/30 shadow-md'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                  }`}
                >
                  {/* Category Header Bar */}
                  <button
                    type="button"
                    onClick={() => setPaymentCategory('bank_transfer')}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700 font-bold">
                        <Landmark className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-extrabold text-slate-900">
                          Bank Transfer / Net Banking
                        </div>
                        <div className="text-xs font-medium text-slate-500">
                          HDFC, SBI, ICICI, Axis, Kotak & Direct NEFT/IMPS Transfer
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        DIRECT WIRE
                      </span>
                      {paymentCategory === 'bank_transfer' ? (
                        <ChevronDown className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Content for Bank Transfer */}
                  {paymentCategory === 'bank_transfer' && (
                    <div className="p-5 pt-0 border-t border-slate-100 animate-in fade-in duration-200 space-y-4">
                      
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Select Bank for Net Banking
                        </label>
                        <select
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                        >
                          <option value="HDFC Bank">HDFC Bank</option>
                          <option value="State Bank of India">State Bank of India (SBI)</option>
                          <option value="ICICI Bank">ICICI Bank</option>
                          <option value="Axis Bank">Axis Bank</option>
                          <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                          <option value="Punjab National Bank">Punjab National Bank</option>
                        </select>
                      </div>

                      {/* Virtual Account Details */}
                      <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-2.5 font-mono text-xs text-slate-800">
                        <div className="text-[11px] font-sans font-bold uppercase text-slate-400 block mb-1">
                          Direct NEFT / RTGS / IMPS Account
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Account Name:</span>
                          <span className="font-bold">NexusPay Technologies Pvt Ltd</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Account Number:</span>
                          <span className="font-bold text-blue-700">NXPY8830192401</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">IFSC Code:</span>
                          <span className="font-bold">NXPY0004921</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-sans">Bank:</span>
                          <span>HDFC Bank, Mumbai</span>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={handleCopyBankDetails}
                          className="flex-1 rounded-full border border-slate-300 bg-white py-3 text-xs font-extrabold text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {copiedAccount ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                          <span>{copiedAccount ? 'Copied Details!' : 'Copy Account Info'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleProcessPayment}
                          disabled={isProcessing}
                          className="flex-1 rounded-full bg-emerald-600 py-3 text-xs font-extrabold text-white shadow-md hover:bg-emerald-700 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isProcessing ? (
                            <>
                              <RefreshCw className="h-4 w-4 animate-spin" />
                              <span>Processing...</span>
                            </>
                          ) : (
                            <>
                              <span>Confirm Bank Transfer</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Navigation Back Link */}
              <div className="mt-8 pt-4 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep('plan')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Plan Selection
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: SUCCESS CONFIRMATION PAGE */}
        {currentStep === 'success' && (
          <div className="mx-auto max-w-xl py-6 animate-in fade-in zoom-in-95 duration-300">
            {/* Middle White Card */}
            <div className="rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-2xl shadow-blue-950/50">
              
              {/* Circle Loading -> Tick Mark Transition */}
              {paymentSuccessAnim === 'loading' ? (
                <div className="mx-auto mb-6 flex flex-col items-center justify-center space-y-3 py-4">
                  <div className="h-16 w-16 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
                  <span className="text-xs font-extrabold text-blue-600 animate-pulse tracking-wide">
                    Verifying Payment Signal...
                  </span>
                </div>
              ) : (
                <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 shadow-xl shadow-emerald-500/20 animate-in zoom-in-75 duration-500">
                  <CheckCircle2 className="h-10 w-10 stroke-[2.5]" />
                </div>
              )}

              <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-800 mb-2">
                Payment Authorized & Verified
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Payment Was Successful!
              </h1>

              <p className="mt-2 text-sm text-slate-600 leading-relaxed font-medium">
                Welcome aboard! Your workspace for{' '}
                <span className="font-extrabold text-slate-900">
                  {companyName || 'Acme Technologies'}
                </span>{' '}
                has been provisioned under the <span className="font-extrabold text-blue-600">{activePlanObj.name}</span>.
              </p>

              {/* Receipt Summary Box */}
              <div className="mt-6 rounded-2xl bg-blue-50/50 p-5 text-left border border-blue-100 space-y-3 text-xs">
                <div className="flex justify-between border-b border-blue-100 pb-2.5">
                  <span className="text-slate-500 font-medium">Transaction ID:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {transactionId || 'TXN_98410291'}
                  </span>
                </div>

                <div className="flex justify-between border-b border-blue-100 pb-2.5">
                  <span className="text-slate-500 font-medium">Amount Paid:</span>
                  <span className="font-bold text-emerald-600 text-sm">
                    ${price}.00 / {billingCycle}
                  </span>
                </div>

                <div className="flex justify-between border-b border-blue-100 pb-2.5">
                  <span className="text-slate-500 font-medium">Payment Method:</span>
                  <span className="font-semibold text-slate-800 uppercase">
                    {paymentCategory === 'card' ? `${cardSubtype} Card` : paymentCategory === 'upi' ? `UPI (${selectedUpiApp})` : 'Bank Transfer'}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Account Owner:</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[200px]">
                    {workEmail}
                  </span>
                </div>
              </div>

              {/* Down Action Buttons: View Plan Details and Continue */}
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(true)}
                  className="flex-1 rounded-full border-2 border-blue-600 bg-blue-50/60 py-3.5 px-6 text-xs font-bold text-blue-700 hover:bg-blue-100 transition cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
                >
                  <Eye className="h-4 w-4" /> View Plan Details
                </button>

                <button
                  type="button"
                  onClick={() => onCompleteSuccess(companyName || 'Acme Technologies')}
                  className="flex-1 rounded-full bg-blue-600 py-3.5 px-6 text-xs font-extrabold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Continue</span> <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PLAN DETAILS MODAL */}
        {showPlanModal && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200">
              <button
                onClick={() => setShowPlanModal(false)}
                className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 grid place-items-center transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 grid place-items-center font-bold">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">{activePlanObj.name} Details</h3>
                  <p className="text-xs text-slate-500">Active Subscription Plan & Workspace Features</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-slate-700">
                <div className="flex justify-between items-center bg-blue-50/70 p-3.5 rounded-2xl border border-blue-100">
                  <span className="font-semibold text-slate-600">Billing Cycle & Cost:</span>
                  <span className="font-extrabold text-blue-700 text-sm">${price}.00 / {billingCycle}</span>
                </div>

                <div className="space-y-2">
                  <span className="font-bold block text-xs uppercase tracking-wider text-slate-400">Included Plan Features:</span>
                  <div className="grid grid-cols-1 gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                    {activePlanObj.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span className="font-semibold">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Company Name</span>
                    <span className="font-bold text-slate-900 text-xs">{companyName || 'Acme Tech'}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Admin Account</span>
                    <span className="font-bold text-slate-900 text-xs truncate block">{workEmail}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Transaction Ref</span>
                    <span className="font-mono font-bold text-slate-900 text-xs">{transactionId || 'TXN_98410291'}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Next Renewal</span>
                    <span className="font-bold text-emerald-600 text-xs">
                      {billingCycle === 'monthly' ? 'Next Month' : 'Next Year'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowPlanModal(false)}
                  className="w-full rounded-full bg-blue-600 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition cursor-pointer"
                >
                  Close Plan Details
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
