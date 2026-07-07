import React, { useState } from 'react';
import { User, Role } from '../types';
import { ShieldCheck, LogIn, UserPlus, HelpCircle, Key, Mail, User as UserIcon, Phone } from 'lucide-react';

interface AuthModalProps {
  onSuccess: (user: User) => void;
  language: 'ar' | 'en';
}

export default function AuthModal({ onSuccess, language }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Registration States
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role>('customer');

  const [errorMsg, setErrorMsg] = useState('');
  const [processing, setProcessing] = useState(false);

  const isAr = language === 'ar';

  const handleTestAutofill = async (testEmail: string) => {
    setProcessing(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        onSuccess(data.user);
      } else {
        setErrorMsg(data.error || 'خطأ في جلب بيانات الحساب التجريبي');
      }
    } catch (e) {
      setErrorMsg('خطأ في الاتصال بالخادم');
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setProcessing(true);
    setErrorMsg('');

    const url = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin 
      ? { email } 
      : { email, username, fullName, role: selectedRole, phone };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        onSuccess(data.user);
      } else {
        setErrorMsg(data.error || (isAr ? 'بيانات الاعتماد المدخلة غير صحيحة.' : 'Operation failed. Verify email.'));
      }
    } catch (err) {
      setErrorMsg(isAr ? 'عذراً، حدث خطأ أثناء الاتصال بالخادم.' : 'Server connection failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-slate-900 border border-gray-800 p-6 sm:p-8 rounded-2xl shadow-2xl space-y-6 text-right font-sans mx-auto">
      
      {/* Title */}
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-white">
          {isAr ? 'انضم إلى منصة وين؟ السورية' : 'Join Wayn? Syria Platform'}
        </h2>
        <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
          {isAr ? 'ابحث عن الأدوية، قطع الغيار، التقنيات وخدمات التصليح فوراً.' : 'Locate Syrian items, pricing, and certified local shops.'}
        </p>
      </div>

      {/* Quick Test Accounts list (autofill panel) */}
      <div className="bg-gray-950 p-3.5 border border-teal-500/10 rounded-xl space-y-2">
        <span className="text-[10px] text-teal-400 font-bold uppercase tracking-wider block text-center mb-1">
          {isAr ? '⚡ الدخول السريع للحسابات التجريبية للمشرف (أوتو-فيل):' : '⚡ Direct access test accounts (auto-login):'}
        </span>
        
        <div className="grid grid-cols-3 gap-2">
          {/* Admin */}
          <button
            type="button"
            onClick={() => handleTestAutofill('admin@wayn.sy')}
            className="px-2.5 py-1.5 text-[10px] font-bold rounded-lg bg-indigo-950/40 text-indigo-400 hover:bg-indigo-950/60 border border-indigo-900/30 transition text-center cursor-pointer"
          >
            {isAr ? 'مدير المنصة' : 'Admin'}
          </button>
          
          {/* Merchant */}
          <button
            type="button"
            onClick={() => handleTestAutofill('samir@hamrapac.com')}
            className="px-2.5 py-1.5 text-[10px] font-bold rounded-lg bg-amber-950/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/30 transition text-center cursor-pointer"
          >
            {isAr ? 'التاجر سمير' : 'Merchant'}
          </button>
          
          {/* Client */}
          <button
            type="button"
            onClick={() => handleTestAutofill('mralmnjd363@gmail.com')}
            className="px-2.5 py-1.5 text-[10px] font-bold rounded-lg bg-emerald-950/40 text-emerald-400 hover:bg-emerald-950/60 border border-emerald-900/30 transition text-center cursor-pointer"
          >
            {isAr ? 'الزبون المنجد' : 'Customer'}
          </button>
        </div>
      </div>

      {/* Switcher Tab */}
      <div className="flex border-b border-gray-800 flex-row-reverse text-xs font-semibold">
        <button
          onClick={() => { setIsLogin(true); setErrorMsg(''); }}
          className={`flex-1 pb-2.5 text-center transition ${
            isLogin ? 'text-teal-400 border-b-2 border-teal-500 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          {isAr ? 'دخول مسجل مسبقاً' : 'Login'}
        </button>
        <button
          onClick={() => { setIsLogin(false); setErrorMsg(''); }}
          className={`flex-1 pb-2.5 text-center transition ${
            !isLogin ? 'text-teal-400 border-b-2 border-teal-500 font-bold' : 'text-gray-400 hover:text-white'
          }`}
        >
          {isAr ? 'إنشاء حساب تاجر أو زبون' : 'Register Account'}
        </button>
      </div>

      {/* Error Output */}
      {errorMsg && (
        <p className="text-rose-400 text-[11px] text-right bg-rose-950/20 px-3 py-2 rounded-lg border border-rose-500/25">
          {errorMsg}
        </p>
      )}

      {/* Form Details */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Email Address */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-400 font-medium">
            {isAr ? 'البريد الإلكتروني للتسجيل/الدخول' : 'Email Address'}
          </label>
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="example@gmail.com"
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-gray-800 text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-left font-mono"
            />
            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          </div>
        </div>

        {/* Extended Fields for registration */}
        {!isLogin && (
          <div className="space-y-4 pt-1 border-t border-gray-850">
            
            {/* Display Name */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-medium">
                {isAr ? 'الاسم والكنية بالكامل' : 'Full Name'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder={isAr ? 'مثال: أبو سمير الحلبي' : 'e.g. Samir Al-Halabi'}
                  className="w-full pr-9 pl-3 py-2 text-xs bg-slate-950 border border-gray-800 text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-right"
                />
                <UserIcon className="absolute right-3 top-2.5 h-4 w-4 text-gray-500" />
              </div>
            </div>

            {/* Username/Handle */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-medium">
                {isAr ? 'اسم المستخدم (User handle)' : 'Username'}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="samir_shalan"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-gray-800 text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-left font-mono"
              />
            </div>

            {/* Telephone */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-medium">
                {isAr ? 'رقم الهاتف للتواصل السريع' : 'Phone quick contact'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+963933XXXXXX"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-gray-800 text-white rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-left font-mono"
                />
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
              </div>
            </div>

            {/* Role selection Customer vs Merchant */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-400 font-medium">{isAr ? 'نوع الحساب المرغوب' : 'Choose Account Type'}</label>
              <div className="grid grid-cols-2 gap-3 mt-1.5">
                <label className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer text-center transition ${
                  selectedRole === 'customer' 
                    ? 'border-teal-500 bg-teal-950/10 text-teal-400' 
                    : 'border-gray-800 bg-gray-950 text-gray-400 hover:border-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="customer"
                    checked={selectedRole === 'customer'}
                    onChange={() => setSelectedRole('customer')}
                    className="sr-only"
                  />
                  <span className="text-xs font-bold">{isAr ? 'باحث عن السلع (زبون)' : 'Client / Buyer'}</span>
                  <span className="text-[10px] text-gray-500">{isAr ? 'يبحث ويقارن ويسأل' : 'Search & enquire'}</span>
                </label>

                <label className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer text-center transition ${
                  selectedRole === 'merchant' 
                    ? 'border-teal-500 bg-teal-950/10 text-teal-400' 
                    : 'border-gray-800 bg-gray-950 text-gray-400 hover:border-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="merchant"
                    checked={selectedRole === 'merchant'}
                    onChange={() => setSelectedRole('merchant')}
                    className="sr-only"
                  />
                  <span className="text-xs font-bold">{isAr ? 'صاحب محل أو صيدلية (تاجر)' : 'Merchant / Shop Owner'}</span>
                  <span className="text-[10px] text-gray-500">{isAr ? 'يعرض سلع ويعدل مخزن' : 'Post catalog & stock'}</span>
                </label>
              </div>
            </div>

          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={processing}
          className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 disabled:opacity-40 text-white font-sans font-bold text-xs rounded-xl shadow-lg transition-all duration-300 transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
        >
          {isLogin ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          <span>
            {processing 
              ? (isAr ? 'جاري الفحص والربط...' : 'Authenticating...') 
              : (isLogin ? (isAr ? 'تسجيل الدخول إلى حسابي' : 'Login') : (isAr ? 'إنشاء حسابي الجديد وتأكيده' : 'Confirm Registration'))}
          </span>
        </button>

      </form>
    </div>
  );
}
