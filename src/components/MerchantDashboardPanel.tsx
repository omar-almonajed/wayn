import React, { useState } from 'react';
import { User, Store, Product, ProductRequest, Category } from '../types';
import { Store as StoreIcon, ShieldCheck, Plus, Pencil, Trash, MessageSquare, ClipboardList, CheckCircle, Save, Percent, Award, ChevronDown } from 'lucide-react';

interface MerchantDashboardPanelProps {
  user: User;
  store: Store | null;
  products: any[];
  requests: ProductRequest[];
  categories: Category[];
  onRefresh: () => void;
  language: 'ar' | 'en';
}

export default function MerchantDashboardPanel({
  user,
  store,
  products,
  requests,
  categories,
  onRefresh,
  language
}: MerchantDashboardPanelProps) {
  const isAr = language === 'ar';
  
  // Store update local state
  const [storeNameAr, setStoreNameAr] = useState(store?.nameAr || '');
  const [phone, setPhone] = useState(store?.phone || '');
  const [cityAr, setCityAr] = useState(store?.cityAr || 'دمشق');
  const [neighborhoodAr, setNeighborhoodAr] = useState(store?.neighborhoodAr || '');
  const [isOpen, setIsOpen] = useState(store?.isOpen ?? true);
  const [isEditingStore, setIsEditingStore] = useState(false);

  // New product addition state
  const [newItemNameAr, setNewItemNameAr] = useState('');
  const [newCategoryId, setNewCategoryId] = useState('cat-groceries');
  const [newPrice, setNewPrice] = useState('');
  const [newQty, setNewQty] = useState('10');
  const [newSku, setNewSku] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  // Editing items state
  const [editingInvId, setEditingInvId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState('');
  const [editingQty, setEditingQty] = useState('');

  // Request reply state
  const [replyingToReqId, setReplyingToReqId] = useState<string | null>(null);
  const [replyPrice, setReplyPrice] = useState('');
  const [replyNotes, setReplyNotes] = useState('');

  if (!store) {
    return (
      <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl text-center text-gray-400">
        {isAr ? 'عذراً، لم يتم العثور على ملف متجر مطابق لحسابك.' : 'Sorry, no store profile is associated with this merchant account.'}
      </div>
    );
  }

  // Get active inventory listed in this specific store
  const storeInventory = products.reduce((acc: any[], prod: any) => {
    const matchingStocks = prod.stocks?.filter((s: any) => s.storeId === store.id) || [];
    matchingStocks.forEach((st: any) => {
      acc.push({
        ...st,
        productNameAr: prod.nameAr,
        productNameEn: prod.nameEn,
        sku: prod.sku,
        estimatedPriceSyp: prod.estimatedPriceSyp
      });
    });
    return acc;
  }, []);

  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/merchant/store/${store.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameAr: storeNameAr,
          phone,
          cityAr,
          neighborhoodAr,
          isOpen
        })
      });
      if (response.ok) {
        setIsEditingStore(false);
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemNameAr || !newPrice) return;

    try {
      const response = await fetch('/api/merchant/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: store.id,
          productObj: {
            nameAr: newItemNameAr,
            categoryId: newCategoryId,
            descriptionAr: newDesc,
            sku: newSku || undefined
          },
          priceSyp: Number(newPrice),
          quantity: Number(newQty),
          isAvailable: true
        })
      });

      if (response.ok) {
        setNewItemNameAr('');
        setNewPrice('');
        setNewQty('10');
        setNewSku('');
        setNewDesc('');
        setIsAddingProduct(false);
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateInventory = async (invId: string) => {
    try {
      const response = await fetch(`/api/merchant/inventory/${invId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceSyp: Number(editingPrice),
          quantity: Number(editingQty)
        })
      });
      if (response.ok) {
        setEditingInvId(null);
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteInventory = async (invId: string) => {
    if (!confirm(isAr ? 'هل أنت متأكد من حذف هذا الصنف من مخزنك؟' : 'Are you sure you want to delete this product?')) return;
    try {
      const response = await fetch(`/api/merchant/inventory/${invId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendReply = async (requestId: string) => {
    if (!replyPrice) return;
    try {
      const response = await fetch(`/api/requests/${requestId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: user.id,
          merchantName: user.fullName,
          storeId: store.id,
          storeNameAr: store.nameAr,
          storeNameEn: store.nameEn,
          priceSyp: Number(replyPrice),
          notes: replyNotes,
          isAvailable: true
        })
      });
      if (response.ok) {
        setReplyingToReqId(null);
        setReplyPrice('');
        setReplyNotes('');
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Banner / Store Profile */}
      <div className="bg-slate-900 border border-gray-800 rounded-2xl p-5 lg:p-7 shadow-lg flex flex-col md:flex-row-reverse items-center justify-between gap-6">
        <div className="flex flex-col text-center md:text-right gap-1 items-center md:items-end w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
              store.isOpen ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
            }`}>
              {store.isOpen ? (isAr ? 'مفتوح للزبائن' : 'Open') : (isAr ? 'مغلق مؤقتاً' : 'Temporarily Closed')}
            </span>
            <div className="bg-teal-950/40 text-teal-400 p-2 rounded-xl">
              <StoreIcon className="h-5 w-5" />
            </div>
          </div>
          <h2 className="text-xl lg:text-2xl font-extrabold text-white mt-1">
            {isAr ? store.nameAr : store.nameEn}
          </h2>
          <p className="text-xs text-gray-400">
            {isAr ? `المنطقة: ${store.neighborhoodAr}، ${store.cityAr}` : `Neighborhood: ${store.neighborhoodEn}, ${store.cityEn}`}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {isAr ? `رقم هاتف المتجر: ${store.phone}` : `Shop Phone: ${store.phone}`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditingStore(!isEditingStore)}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-gray-700 hover:border-teal-500 bg-gray-950 text-gray-300 hover:text-white transition cursor-pointer"
          >
            {isEditingStore ? (isAr ? 'إلغاء التعديل' : 'Cancel') : (isAr ? 'تعديل بيانات المحل' : 'Edit Shop Profile')}
          </button>
        </div>
      </div>

      {/* Profile Modification Form */}
      {isEditingStore && (
        <form onSubmit={handleUpdateStore} className="bg-gray-950 border border-teal-500/20 p-5 rounded-2xl shadow-xl space-y-4 max-w-2xl mx-auto text-right">
          <h3 className="text-sm font-bold text-teal-400 mb-2">
            {isAr ? 'تحديث بيانات المتجر وعنوان المحل' : 'Edit Store & Location Info'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 justify-end">
              <label className="text-xs text-gray-400">{isAr ? 'اسم المتجر (بالعربية)' : 'Store Name (AR)'}</label>
              <input
                type="text"
                value={storeNameAr}
                onChange={(e) => setStoreNameAr(e.target.value)}
                required
                className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white text-right focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5 justify-end">
              <label className="text-xs text-gray-400">{isAr ? 'رقم الهاتف للتواصل' : 'Contact Phone'}</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white text-left focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5 justify-end">
              <label className="text-xs text-gray-400">{isAr ? 'المحافظة السورية' : 'Syrian Governorate'}</label>
              <select
                value={cityAr}
                onChange={(e) => setCityAr(e.target.value)}
                className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white text-right focus:outline-none"
              >
                <option value="دمشق">دمشق (Damascus)</option>
                <option value="حلب">حلب (Aleppo)</option>
                <option value="حمص">حمص (Homs)</option>
                <option value="اللاذقية">اللاذقية (Lattakia)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5 justify-end">
              <label className="text-xs text-gray-400">{isAr ? 'الحي / المنطقة' : 'Neighborhood'}</label>
              <input
                type="text"
                value={neighborhoodAr}
                onChange={(e) => setNeighborhoodAr(e.target.value)}
                required
                className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white text-right focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isOpen}
                onChange={(e) => setIsOpen(e.target.checked)}
                className="rounded text-teal-500 bg-slate-900 border-gray-800"
              />
              <span className="text-xs text-gray-300">{isAr ? 'المتجر مفتوح ومستعد للطلبات الآن' : 'Store is open for orders'}</span>
            </label>
            <button
              type="submit"
              className="bg-teal-500 hover:bg-teal-600 text-white font-semibold text-xs px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1"
            >
              <Save className="h-4 w-4" />
              <span>{isAr ? 'حفظ التحديثات' : 'Save store profile'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Inventory & Product Requests Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Store Inventory lists (2/3 columns) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-1 flex-row-reverse">
            <h3 className="text-sm font-bold text-gray-200">
              {isAr ? 'مخزن المنتجات الخاص بمحلك' : 'Your Inventory'}
            </h3>
            <button
              onClick={() => setIsAddingProduct(!isAddingProduct)}
              className="bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl flex items-center gap-1 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{isAr ? 'إدراج منتج جديد بالمخزن' : 'Add New Product'}</span>
            </button>
          </div>

          {/* Add Product form */}
          {isAddingProduct && (
            <form onSubmit={handleAddProduct} className="bg-gray-950 border border-gray-850 p-4 rounded-2xl shadow-xl space-y-4 text-right">
              <h4 className="text-xs font-bold text-teal-400">{isAr ? 'إضافة منتج وتحديد السعر بالليرة السورية' : 'Add Product details'}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-gray-400">{isAr ? 'اسم المنتج أو الدواء أو القطعة (بالعربية)' : 'Item name (AR)'}</label>
                  <input
                    type="text"
                    value={newItemNameAr}
                    onChange={(e) => setNewItemNameAr(e.target.value)}
                    required
                    placeholder="جرّب: فلتر زيت نيسان أصلي"
                    className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-gray-400">{isAr ? 'تصنيف الصنف' : 'Category'}</label>
                  <select
                    value={newCategoryId}
                    onChange={(e) => setNewCategoryId(e.target.value)}
                    className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white focus:outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{isAr ? c.nameAr : c.nameEn}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-gray-400">{isAr ? 'سعر المبيع الفعلي (بالليرة السورية)' : 'Selling Price (SYP)'}</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    required
                    placeholder="مثال: 45000"
                    className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-gray-400">{isAr ? 'الكمية المتوفرة حالياً' : 'Initial Stock Quantity'}</label>
                  <input
                    type="number"
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    className="px-3 py-2 text-xs bg-slate-900 border border-gray-800 rounded-lg text-white focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingProduct(false)}
                  className="px-3.5 py-1.5 border border-gray-800 text-gray-400 rounded-lg hover:border-gray-700"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-semibold"
                >
                  {isAr ? 'إدراج المنتج' : 'Add inventory'}
                </button>
              </div>
            </form>
          )}

          {/* Catalog items in store listed */}
          <div className="space-y-2">
            {storeInventory.length === 0 ? (
              <div className="p-8 text-center text-gray-500 bg-gray-950/60 rounded-2xl border border-gray-900 text-xs">
                {isAr ? 'لا يوجد منتجات معروضة للبيع في متجرك حالياً.' : 'No active inventory items listed for sale.'}
              </div>
            ) : (
              <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/40">
                <table className="w-full text-right text-xs">
                  <thead className="bg-gray-900/60 text-gray-400 border-b border-gray-800">
                    <tr>
                      <th className="p-3 text-left">{isAr ? 'إجراءات' : 'Actions'}</th>
                      <th className="p-3">{isAr ? 'الكمية' : 'Stock'}</th>
                      <th className="p-3">{isAr ? 'سعر المبيع للزبون' : 'Your Price'}</th>
                      <th className="p-3">{isAr ? 'اسم المنتج المعروض' : 'Product Listing'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 text-gray-300">
                    {storeInventory.map((item: any) => {
                      const isEditing = editingInvId === item.id;
                      return (
                        <tr key={item.id} className="hover:bg-gray-900/20">
                          {/* Actions */}
                          <td className="p-3 text-left">
                            {isEditing ? (
                              <div className="flex items-center gap-1.5 justify-start">
                                <button
                                  onClick={() => handleUpdateInventory(item.id)}
                                  className="text-emerald-400 hover:text-emerald-300 font-bold px-2 py-1 bg-emerald-950/20 border border-emerald-900/30 rounded"
                                >
                                  {isAr ? 'تثبيت' : 'Save'}
                                </button>
                                <button
                                  onClick={() => setEditingInvId(null)}
                                  className="text-gray-400 hover:text-white px-2 py-1"
                                >
                                  {isAr ? 'إلغاء' : 'Cancel'}
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-3 justify-start">
                                <button
                                  onClick={() => {
                                    setEditingInvId(item.id);
                                    setEditingPrice(String(item.priceSyp));
                                    setEditingQty(String(item.quantity));
                                  }}
                                  className="text-gray-400 hover:text-teal-400 transition"
                                  title={isAr ? 'تحديث السعر والكمية' : 'Update details'}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteInventory(item.id)}
                                  className="text-gray-500 hover:text-rose-400 transition"
                                  title={isAr ? 'حذف من المخزن' : 'Delete listing'}
                                >
                                  <Trash className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                          {/* Stock count */}
                          <td className="p-3">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editingQty}
                                onChange={(e) => setEditingQty(e.target.value)}
                                className="w-16 px-1.5 py-1 bg-slate-900 text-white rounded text-center border border-gray-700"
                              />
                            ) : (
                              <span className="font-mono bg-gray-900/60 px-2 py-1 rounded border border-gray-800">
                                {item.quantity} {isAr ? 'حبة' : 'units'}
                              </span>
                            )}
                          </td>
                          {/* Price */}
                          <td className="p-3 text-teal-400 font-mono font-bold">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editingPrice}
                                onChange={(e) => setEditingPrice(e.target.value)}
                                className="w-24 px-1.5 py-1 bg-slate-900 text-white rounded text-center border border-gray-700 text-teal-400"
                              />
                            ) : (
                              `${item.priceSyp?.toLocaleString()} ل.س`
                            )}
                          </td>
                          {/* Name */}
                          <td className="p-3 font-semibold text-white">
                            {isAr ? item.productNameAr : item.productNameEn}
                            {item.sku && (
                              <span className="block text-[10px] font-mono text-gray-500 font-normal mt-0.5">
                                SKU: {item.sku}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Customer Product Requests sidebar panel (1/3 columns) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1 flex-row-reverse border-b border-gray-800">
            <h3 className="text-sm font-bold text-gray-200 flex items-center gap-1.5">
              <span>{isAr ? 'طلبات منتجات الزبائن' : 'Customer Enquiries'}</span>
              <ClipboardList className="h-4 w-4 text-teal-400" />
            </h3>
            <span className="bg-teal-950/60 text-teal-400 font-bold px-2 py-0.5 rounded-full text-[10px] animate-pulse">
              {requests.filter(r => r.status === 'pending').length} {isAr ? 'جديد' : 'new'}
            </span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {requests.length === 0 ? (
              <div className="p-6 text-center text-gray-600 bg-gray-950/40 rounded-xl text-xs">
                {isAr ? 'لا يوجد طلبات حالية معلقة.' : 'No active client requests.'}
              </div>
            ) : (
              requests.map((req) => (
                <div key={req.id} className="bg-gray-950/80 border border-gray-800 p-3.5 rounded-xl space-y-2.5 hover:border-gray-700 transition">
                  <div className="flex justify-between items-start flex-row-reverse">
                    <h4 className="text-xs font-bold text-gray-200 text-right">
                      {isAr ? req.itemNameAr : req.itemNameEn}
                    </h4>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      req.status === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-teal-500/10 text-teal-400'
                    }`}>
                      {req.status === 'pending' ? (isAr ? 'قيد الانتظار' : 'Pending') : (isAr ? 'تم الرد' : 'Replied')}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-400 text-right leading-relaxed">
                    "{req.description || (isAr ? 'بدون وصف إضافي' : 'No details')}"
                  </p>

                  <div className="flex justify-between items-center text-[10px] text-gray-500 pt-1 border-t border-gray-900">
                    <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                    <span>{isAr ? `الزبون: ${req.userName}` : `Client: ${req.userName}`}</span>
                  </div>

                  {/* Reply Action */}
                  {req.status === 'pending' && (
                    <div className="mt-2.5">
                      {replyingToReqId === req.id ? (
                        <div className="bg-slate-900/60 border border-teal-500/20 p-2.5 rounded-lg space-y-2 text-right">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-gray-400">{isAr ? 'السعر المقترح بالليرة السورية' : 'Proposed Price (SYP)'}</label>
                            <input
                              type="number"
                              value={replyPrice}
                              onChange={(e) => setReplyPrice(e.target.value)}
                              required
                              placeholder="مثال: 12000"
                              className="px-2.5 py-1.5 text-xs bg-slate-950 border border-gray-800 text-teal-400 rounded-md text-right focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-gray-400">{isAr ? 'ملاحظات وتوجيهات للزبون' : 'Delivery Notes'}</label>
                            <textarea
                              value={replyNotes}
                              onChange={(e) => setReplyNotes(e.target.value)}
                              placeholder="شرح توفر المنتج ونوع الكفالة..."
                              rows={2}
                              className="px-2.5 py-1.5 text-xs bg-slate-950 border border-gray-800 text-gray-300 rounded-md text-right focus:outline-none"
                            />
                          </div>
                          <div className="flex justify-end gap-1.5 text-[11px] pt-1.5">
                            <button
                              onClick={() => setReplyingToReqId(null)}
                              className="px-2.5 py-1 text-gray-400 hover:text-white"
                            >
                              {isAr ? 'إلغاء' : 'Cancel'}
                            </button>
                            <button
                              onClick={() => handleSendReply(req.id)}
                              className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-3 py-1 rounded-md"
                            >
                              {isAr ? 'إرسال العرض' : 'Send Quote'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setReplyingToReqId(req.id)}
                          className="w-full text-center text-xs font-semibold py-1.5 rounded-lg bg-teal-950/40 text-teal-400 border border-teal-900 hover:border-teal-500 transition duration-300 cursor-pointer"
                        >
                          {isAr ? 'تقديم تسعيرة وتأكيد التوفر' : 'Offer pricing quote'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Past replies indicators */}
                  {req.replies?.find(r => r.merchantId === user.id) && (
                    <div className="mt-2 bg-emerald-950/20 border border-emerald-500/20 p-2.5 rounded-lg text-[11px] text-emerald-400 flex items-center gap-1.5 justify-end">
                      <span>{isAr ? 'لقد قمت بتقديم عرض تسعير لهذا الطلب.' : 'You have quoted this enquiry.'}</span>
                      <CheckCircle className="h-4 w-4 shrink-0" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
