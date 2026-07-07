import React, { useState, useEffect } from 'react';
import { User, Store } from '../types';
import { ShieldCheck, Users, Search, Store as StoreIcon, Settings, BarChart2, CheckCircle2, UserCheck, AlertTriangle, Cpu } from 'lucide-react';

interface AdminOverview {
  totalUsers: number;
  totalMerchants: number;
  totalCustomers: number;
  totalStores: number;
  totalProducts: number;
  totalRequests: number;
  totalSearches: number;
  stores: Store[];
  users: User[];
}

interface AdminDashboardPanelProps {
  language: 'ar' | 'en';
}

export default function AdminDashboardPanel({ language }: AdminDashboardPanelProps) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');

  const isAr = language === 'ar';

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/overview');
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChangeRole = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      if (response.ok) {
        setSuccessMsg(isAr ? 'تم تعديل دور وصلاحية المستخدم بنجاح!' : 'User role updated successfully!');
        setTimeout(() => setSuccessMsg(''), 3000);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-teal-400 text-xs">
        {isAr ? 'جاري تحميل لوحة التحكم الفدرالية والمراقبة...' : 'Loading Admin dashboard & platform control...'}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6 font-sans">
      
      {/* Success notification banner */}
      {successMsg && (
        <div className="bg-emerald-950/40 border border-emerald-500/20 p-3.5 rounded-xl text-emerald-400 text-xs text-right animate-pulse">
          {successMsg}
        </div>
      )}

      {/* Grid of Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Total Users */}
        <div className="bg-[#0F1115] border border-white/[0.06] p-4 rounded-xl text-right flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center flex-row-reverse mb-2">
            <div className="p-2 bg-emerald-950/40 text-emerald-400 rounded-lg">
              <Users className="h-4 w-4" />
            </div>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-display">{isAr ? 'المستخدمين' : 'Users'}</span>
          </div>
          <div>
            <span className="text-xl font-bold text-white block font-mono">{data.totalUsers}</span>
            <span className="text-[10px] text-zinc-400 mt-1 block">
              {isAr ? `${data.totalMerchants} تجار | ${data.totalCustomers} زبائن` : `${data.totalMerchants} Merchants | ${data.totalCustomers} Clients`}
            </span>
          </div>
        </div>

        {/* Registered Stores */}
        <div className="bg-[#0F1115] border border-white/[0.06] p-4 rounded-xl text-right flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center flex-row-reverse mb-2">
            <div className="p-2 bg-emerald-950/40 text-emerald-400 rounded-lg">
              <StoreIcon className="h-4 w-4" />
            </div>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-display">{isAr ? 'المحلات المعتمدة' : 'Stores'}</span>
          </div>
          <div>
            <span className="text-xl font-bold text-white block font-mono">{data.totalStores}</span>
            <span className="text-[10px] text-emerald-400 mt-1 block">
              {isAr ? 'جميع المحافظات نشطة' : 'Verified & active'}
            </span>
          </div>
        </div>

        {/* Listed Catalog Products */}
        <div className="bg-[#0F1115] border border-white/[0.06] p-4 rounded-xl text-right flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center flex-row-reverse mb-2">
            <div className="p-2 bg-amber-950/40 text-amber-400 rounded-lg">
              <BarChart2 className="h-4 w-4" />
            </div>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-display">{isAr ? 'السلع المسجلة' : 'Catalog Items'}</span>
          </div>
          <div>
            <span className="text-xl font-bold text-white block font-mono">{data.totalProducts}</span>
            <span className="text-[10px] text-zinc-400 mt-1 block">
              {isAr ? `${data.totalRequests} طلبات نشطة` : `${data.totalRequests} Custom enquiries`}
            </span>
          </div>
        </div>

        {/* Recent Search Volume */}
        <div className="bg-[#0F1115] border border-white/[0.06] p-4 rounded-xl text-right flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center flex-row-reverse mb-2">
            <div className="p-2 bg-purple-950/40 text-purple-400 rounded-lg">
              <Cpu className="h-4 w-4" />
            </div>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-display">{isAr ? 'استعلامات الذكاء' : 'AI Searches'}</span>
          </div>
          <div>
            <span className="text-xl font-bold text-white block font-mono">{data.totalSearches || 24}</span>
            <span className="text-[10px] text-emerald-400 mt-1 block">
              {isAr ? 'تحليل لهجة سورية مفعل' : 'Lexicon parser active'}
            </span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User Management and Approval System (2/3 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest text-right mb-2 flex items-center justify-end gap-1.5 font-display">
            <span>{isAr ? 'إدارة الهوية والصلاحيات والمشرفين الكبار' : 'Identity & Authority Rules Override'}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </h3>

          <div className="overflow-x-auto border border-white/[0.06] rounded-xl bg-[#0F1115] shadow-xl">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#1A1D23]/60 text-zinc-400 border-b border-white/[0.06] font-display">
                <tr>
                  <th className="p-3 text-left">{isAr ? 'تحديث الصلاحية ومستوى التحذير' : 'Override Level'}</th>
                  <th className="p-3">{isAr ? 'تاريخ التسجيل' : 'Registered at'}</th>
                  <th className="p-3">{isAr ? 'البريد الالكتروني' : 'Email ID'}</th>
                  <th className="p-3">{isAr ? 'اسم المستخدم الكامل' : 'Registered Name'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-zinc-300">
                {data.users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Action Selector */}
                    <td className="p-3 text-left">
                      <select
                        value={u.role}
                        onChange={(e) => handleChangeRole(u.id, e.target.value)}
                        className="px-2 py-1 text-[11px] bg-[#0A0A0B] text-emerald-400 rounded-md border border-white/[0.06] focus:outline-none font-sans"
                      >
                        <option value="visitor">{isAr ? 'زائر مدرج' : 'Visitor'}</option>
                        <option value="customer">{isAr ? 'زبون معتمد' : 'Customer'}</option>
                        <option value="merchant">{isAr ? 'تاجر دكان' : 'Merchant'}</option>
                        <option value="admin">{isAr ? 'مدير منصة' : 'Admin'}</option>
                      </select>
                    </td>
                    {/* Registered Date */}
                    <td className="p-3 text-zinc-500 font-mono">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    {/* Email ID */}
                    <td className="p-3 text-zinc-400 font-mono">
                      {u.email}
                    </td>
                    {/* Full Name */}
                    <td className="p-3 font-sans">
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className="font-semibold text-white">{u.fullName}</span>
                        {u.role === 'admin' ? (
                          <span className="text-[9px] bg-emerald-950/40 text-emerald-400 border border-emerald-500/10 px-1.5 rounded font-bold uppercase font-mono">
                            Admin
                          </span>
                        ) : u.role === 'merchant' ? (
                          <span className="text-[9px] bg-amber-950/40 text-amber-400 border border-amber-500/10 px-1.5 rounded font-bold uppercase font-mono">
                            Shop
                          </span>
                        ) : (
                          <span className="text-[9px] bg-zinc-900 text-zinc-400 border border-white/[0.06] px-1.5 rounded font-bold uppercase font-mono">
                            Client
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Monitoring & Syrian Dialect search logger (1/3 cols) */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest text-right mb-2 flex items-center justify-end gap-1.5 font-display">
            <span>{isAr ? 'سجل العمليات وتحليل اللهجة' : 'Audit Logs & Lexicon Tracker'}</span>
            <Search className="h-4 w-4 text-emerald-400" />
          </h3>

          <div className="bg-[#0F1115] border border-white/[0.06] p-4 rounded-xl space-y-3 max-h-[360px] overflow-y-auto shadow-xl">
            <p className="text-[11px] text-zinc-400 text-right leading-relaxed mb-1.5 font-display">
              {isAr ? 'استعلامات حية تم معالجتها بالذكاء الاصطناعي:' : 'Telemetry of active queries being matched and computed:'}
            </p>
            
            <div className="space-y-2 text-right">
              <div className="p-2.5 rounded-lg bg-[#1A1D23] border border-white/[0.04] text-[10px] space-y-1 font-sans">
                <div className="flex justify-between text-zinc-500">
                  <span className="font-mono">IP: 33.51.*.*</span>
                  <span>{isAr ? 'منذ دقيقة' : '1 min ago'}</span>
                </div>
                <p className="text-[#E4E4E7] font-medium font-sans">"بدور على بطارية سيارة أصلي بدمشق"</p>
                <span className="text-emerald-400 font-mono">Category: spareparts</span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#1A1D23] border border-white/[0.04] text-[10px] space-y-1 font-sans">
                <div className="flex justify-between text-zinc-500 font-mono">
                  <span className="font-mono font-sans-serif text-zinc-500">IP: 36.22.*.*</span>
                  <span>{isAr ? 'منذ 5 دقائق' : '5 mins ago'}</span>
                </div>
                <p className="text-[#E4E4E7] font-medium font-sans">"أرخص صيدلية تبيع باندول بالحمرا"</p>
                <span className="text-emerald-400 font-mono">Category: medicines</span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#1A1D23] border border-white/[0.04] text-[10px] space-y-1 font-sans">
                <div className="flex justify-between text-zinc-500 font-mono">
                  <span className="font-mono font-sans-serif text-zinc-500">IP: 34.72.*.*</span>
                  <span>{isAr ? 'منذ ساعة' : '1 hr ago'}</span>
                </div>
                <p className="text-[#E4E4E7] font-medium font-sans">"شاشة آيفون ١٤ برو مع التركيب بالمزة"</p>
                <span className="text-emerald-400 font-mono">Category: electronics</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
