import React, { useState } from 'react';
import { Store } from '../types';
import { MapPin, Navigation, Tag, Phone, Star, ShieldCheck } from 'lucide-react';

interface InteractiveMapProps {
  stores: Store[];
  selectedStore: Store | null;
  onSelectStore: (store: Store) => void;
  language: 'ar' | 'en';
}

const SYRIAN_CITIES_COORDS = [
  { nameAr: 'دمشق', nameEn: 'Damascus', x: 230, y: 390 },
  { nameAr: 'حلب', nameEn: 'Aleppo', x: 310, y: 150 },
  { nameAr: 'حمص', nameEn: 'Homs', x: 260, y: 290 },
  { nameAr: 'اللاذقية', nameEn: 'Lattakia', x: 190, y: 260 }
];

export default function InteractiveMap({ stores, selectedStore, onSelectStore, language }: InteractiveMapProps) {
  // Demo user virtual starting point in Damascus (Al-Shaalan)
  const currentVirtualLoc = { x: 230, y: 380, nameAr: 'موقعك (الشعلان، دمشق)', nameEn: 'You (Shaalan, Damascus)' };
  
  const isAr = language === 'ar';

  // Find corresponding pixel coordinate for a given store based on its city
  const getStoreMapCoords = (store: Store) => {
    if (store.cityAr === 'دمشق') return { x: 230 + (store.longitude - 36.29) * 400, y: 390 - (store.latitude - 33.51) * 400 };
    if (store.cityAr === 'حلب') return { x: 310 + (store.longitude - 37.13) * 400, y: 150 - (store.latitude - 36.22) * 400 };
    if (store.cityAr === 'حمص') return { x: 260 + (store.longitude - 36.70) * 400, y: 290 - (store.latitude - 34.72) * 400 };
    return { x: 190, y: 260 }; // defaults to Lattakia region
  };

  const getDistanceSyp = (store: Store) => {
    // Basic city-to-city calculation
    if (store.cityAr === 'دمشق') return '1.2 km';
    if (store.cityAr === 'حلب') return '358 km';
    if (store.cityAr === 'حمص') return '162 km';
    return '340 km';
  };

  return (
    <div id="interactive-map-container" className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col lg:flex-row h-[550px]">
      {/* List of Store Cards Side pane */}
      <div className="w-full lg:w-80 border-r border-gray-800 bg-gray-950 p-4 overflow-y-auto flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-gray-300 tracking-wide uppercase px-1">
          {isAr ? 'المتاجر والصيدليات النشطة' : 'Active Stores & Pharmacies'}
        </h3>
        
        <div className="flex flex-col gap-2.5">
          {stores.map((store) => {
            const isSelected = selectedStore?.id === store.id;
            return (
              <div
                key={store.id}
                onClick={() => onSelectStore(store)}
                className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                  isSelected
                    ? 'border-teal-500 bg-teal-950/20 shadow-md shadow-teal-500/5'
                    : 'border-gray-800 bg-gray-900/60 hover:bg-gray-850 hover:border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5 flex-row-reverse mb-1.5">
                  <h4 className="text-sm font-bold text-gray-100">
                    {isAr ? store.nameAr : store.nameEn}
                  </h4>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full uppercase font-semibold ${
                    store.isOpen ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {store.isOpen ? (isAr ? 'مفتوح' : 'Open') : (isAr ? 'مغلق' : 'Closed')}
                  </span>
                </div>
                
                <p className="text-[11px] text-gray-400 flex items-center justify-end gap-1 mb-1">
                  <span>{isAr ? store.neighborhoodAr : store.neighborhoodEn}، {isAr ? store.cityAr : store.cityEn}</span>
                  <MapPin className="h-3 w-3 text-teal-400 shrink-0" />
                </p>

                <p className="text-[11px] text-gray-500 flex items-center justify-end gap-1 mb-2">
                  <span>{store.phone}</span>
                  <Phone className="h-3 w-3 text-gray-400 shrink-0" />
                </p>

                <div className="flex items-center justify-between border-t border-gray-800 pt-1.5 text-xs text-gray-400">
                  <div className="flex items-center gap-1 text-amber-400 font-medium">
                    <Star className="h-3 w-3 fill-amber-400 shrink-0" />
                    <span>{store.rating} ({store.reviewsCount})</span>
                  </div>
                  <div className="text-[11px] font-semibold text-teal-400 flex items-center gap-1">
                    <Navigation className="h-3 w-3" />
                    <span>{getDistanceSyp(store)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Map Visual Stage */}
      <div className="flex-1 relative bg-slate-950 p-4 flex items-center justify-center overflow-hidden">
        {/* Background Gradients and Technical Grids for Premium startup theme */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(20,50,40,0.15),rgba(0,0,0,0))]" />
        <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-slate-950 to-transparent" />

        {/* Vector Map Wrapper */}
        <div className="w-[450px] h-[450px] relative border border-gray-900 rounded-full/10 bg-slate-900/40 p-4 shadow-inner flex items-center justify-center">
          <svg className="w-full h-full text-slate-800 border-none relative z-10" viewBox="0 0 500 500">
            {/* Legend outline lines for Mediterranean Coast and Borders */}
            <path
              d="M 120,200 Q 140,240 135,280 T 150,340 T 170,400"
              fill="none"
              stroke="#134e4a"
              strokeWidth="2.5"
              strokeDasharray="4,4"
              className="opacity-50"
            />
            {/* Coast water backdrop */}
            <text x="60" y="270" className="opacity-30 text-[10px] uppercase font-bold tracking-widest text-teal-500 fill-teal-500">
              {isAr ? 'البحر المتوسط' : 'Mediterranean'}
            </text>

            {/* Major cities nodes with glow */}
            {SYRIAN_CITIES_COORDS.map((city) => (
              <g key={city.nameEn}>
                <circle cx={city.x} cy={city.y} r="20" fill="rgba(19, 78, 74, 0.15)" stroke="rgba(20, 184, 166, 0.2)" strokeWidth="1" />
                <circle cx={city.x} cy={city.y} r="4" className="fill-teal-500 animate-pulse" />
                <text
                  x={city.x}
                  y={city.y - 10}
                  className="fill-teal-100 font-sans font-medium text-[11px] text-center filter drop-shadow"
                  textAnchor="middle"
                >
                  {isAr ? city.nameAr : city.nameEn}
                </text>
              </g>
            ))}

            {/* Selected Store Indicator Pin */}
            {stores.map((store) => {
              const pos = getStoreMapCoords(store);
              const isSelected = selectedStore?.id === store.id;
              return (
                <g key={'pin-' + store.id}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isSelected ? "14" : "7"}
                    className={`stroke-2 cursor-pointer transition-all ${
                      isSelected ? 'fill-teal-400/20 stroke-teal-400 animate-pulse' : 'fill-gray-800/80 stroke-gray-600 hover:stroke-teal-400'
                    }`}
                    onClick={() => onSelectStore(store)}
                  />
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="2.5"
                    className={isSelected ? 'fill-teal-500' : 'fill-gray-300'}
                  />
                </g>
              );
            })}

            {/* Live routing path generation */}
            {selectedStore && (() => {
              const start = currentVirtualLoc;
              const dest = getStoreMapCoords(selectedStore);
              return (
                <g>
                  {/* Dashed Animated route */}
                  <line
                    x1={start.x}
                    y1={start.y}
                    x2={dest.x}
                    y2={dest.y}
                    stroke="#14b8a6"
                    strokeWidth="2"
                    strokeDasharray="6,4"
                    className="stroke-linecap-round animate-[dash_10s_linear_infinite]"
                  />
                  {/* Start position pin icon */}
                  <circle cx={start.x} cy={start.y} r="8" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" />
                  <circle cx={start.x} cy={start.y} r="2.5" fill="#ef4444" />
                </g>
              );
            })()}
          </svg>

          {/* Current location label sticker */}
          <div className="absolute top-3 left-3 bg-gray-900/90 border border-gray-800 px-2.5 py-1 rounded-md text-[10px] text-gray-300 flex items-center gap-1.5 pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span>{isAr ? currentVirtualLoc.nameAr : currentVirtualLoc.nameEn}</span>
          </div>

          {/* Prompt banner sticker for selected */}
          {selectedStore && (
            <div className="absolute bottom-3 left-3 right-3 bg-gray-900 border border-teal-500/30 p-2.5 rounded-xl flex items-center justify-between pointer-events-none select-none">
              <div className="flex flex-col text-right">
                <span className="text-[9px] text-teal-400 font-bold uppercase tracking-wider">
                  {isAr ? 'الاتجاه المقدر' : 'Estimated Route'}
                </span>
                <span className="text-xs font-semibold text-gray-200">
                  {isAr ? selectedStore.nameAr : selectedStore.nameEn}
                </span>
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-gray-400">{isAr ? 'المسافة' : 'Distance'}</span>
                <span className="text-sm font-bold text-teal-300">{getDistanceSyp(selectedStore)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
