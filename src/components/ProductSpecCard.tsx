import React from 'react';
import {
  Wrench,
  Laptop,
  Smartphone,
  Pill,
  BookOpen,
  Settings,
  ShoppingBag,
  Info,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles
} from 'lucide-react';
import { Product } from '../types';

interface ProductSpecCardProps {
  product: Product;
  isAr: boolean;
}

export default function ProductSpecCard({ product, isAr }: ProductSpecCardProps) {
  
  // Custom SVG renderers for each physical product to explain its real-world dimensions and parts structure
  const renderTechnicalDiagram = (id: string) => {
    switch (id) {
      case 'prod-brake-elantra':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Background grid indicators */}
            <circle cx="100" cy="60" r="45" stroke="rgba(245, 158, 11, 0.05)" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="10" y1="60" x2="190" y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
            <line x1="100" y1="10" x2="100" y2="110" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />

            {/* Brake Pad Silhouette - Steel Backplate */}
            <path d="M 25 70 C 25 50, 45 42, 100 42 C 155 42, 175 50, 175 70 C 175 75, 168 76, 168 81 C 168 86, 155 86, 100 86 C 45 86, 32 86, 32 81 C 32 76, 25 75, 25 70 Z" 
                  fill="#1C1E24" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round" />
            
            {/* Brake Friction Lining Block */}
            <path d="M 37 68 C 37 54, 50 49, 100 49 C 150 49, 163 54, 163 68 C 163 72, 158 74, 158 78 C 158 82, 145 82, 100 82 C 55 82, 42 82, 42 78 C 42 74, 37 72, 37 68 Z" 
                  fill="#2A2218" stroke="#D97706" strokeWidth="1" strokeDasharray="3 1" />

            {/* Expansion Vent groove in the middle */}
            <rect x="98" y="49" width="4" height="33" rx="1" fill="#15171C" />

            {/* Dimensions Callouts / Arrow Guidelines */}
            {/* Horizontal Width Line (135 mm) */}
            <line x1="25" y1="32" x2="175" y2="32" stroke="#4B5563" strokeWidth="0.75" />
            <path d="M 25 32 L 29 29 M 25 32 L 29 35" stroke="#4B5563" strokeWidth="0.75" />
            <path d="M 175 32 L 171 29 M 175 32 L 171 35" stroke="#4B5563" strokeWidth="0.75" />
            <rect x="78" y="24" width="44" height="13" rx="3" fill="#0F1115" stroke="#374151" strokeWidth="0.5" />
            <text x="100" y="33" fontSize="7.5" fill="#F59E0B" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
              {isAr ? "١٣٥ مم عرض" : "135 mm"}
            </text>

            {/* Vertical Height Line (58 mm) */}
            <line x1="183" y1="42" x2="183" y2="86" stroke="#4B5563" strokeWidth="0.75" />
            <path d="M 183 42 L 180 46 M 183 42 L 186 46" stroke="#4B5563" strokeWidth="0.75" />
            <path d="M 183 86 L 180 82 M 183 86 L 186 82" stroke="#4B5563" strokeWidth="0.75" />
            <text x="187" y="67" fontSize="7" fill="#84CC16" fontFamily="monospace" fontWeight="bold" textAnchor="start">
              {isAr ? "٥٨ مم" : "58 mm"}
            </text>

            {/* Thickness / Chamfers and noise shims labels */}
            <text x="100" y="103" fontSize="6.5" fill="#9CA3AF" textAnchor="middle">
              {isAr ? "سماكة الفحمة: ١٥.٥ مم مع طبقة كتم الصوت" : "Thickness: 15.5mm with acoustic shim"}
            </text>
            <circle cx="100" cy="65" r="1.5" fill="#ef4444" />
            <line x1="100" y1="65" x2="120" y2="15" stroke="#ef4444" strokeWidth="0.5" strokeDasharray="1 1" />
            <text x="123" y="17" fontSize="6" fill="#FCA5A5" textAnchor="start">
              {isAr ? "حساس تآكل معدني سلكي" : "Copper indicators"}
            </text>
          </svg>
        );

      case 'prod-filter-kia':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Cylinder Canister Outline */}
            <rect x="65" y="25" width="70" height="75" rx="6" fill="#1E2330" stroke="#3B82F6" strokeWidth="1.5" />
            
            {/* Spin-on plate threads */}
            <rect x="75" y="100" width="50" height="6" rx="1.5" fill="#4B5563" stroke="#9CA3AF" strokeWidth="0.5" />
            {/* Center threading hole */}
            <line x1="90" y1="103" x2="110" y2="103" stroke="#F59E0B" strokeWidth="2.5" />

            {/* Filter Paper Cross Section / Pleats representation */}
            <path d="M 72 32 L 72 90 M 76 32 L 76 90 M 80 32 L 80 90 M 84 32 L 84 90 M 88 32 L 88 90 M 112 32 L 112 90 M 116 32 L 116 90 M 120 32 L 120 90 M 124 32 L 124 90 M 128 32 L 128 90" 
                  stroke="rgba(245, 158, 11, 0.3)" strokeWidth="1.5" strokeLinecap="round" />
            
            {/* Inner perforated center tube */}
            <rect x="93" y="30" width="14" height="64" rx="2" fill="#0F1115" stroke="#6B7280" strokeWidth="1" strokeDasharray="2 2" />

            {/* Flow arrows */}
            {/* Dirty oil inputs */}
            <path d="M 60 85 L 75 80" stroke="#EF4444" strokeWidth="1" markerEnd="url(#arrow)" />
            <path d="M 140 85 L 125 80" stroke="#EF4444" strokeWidth="1" markerEnd="url(#arrow)" />
            
            {/* Filtered clean oil output core */}
            <path d="M 100 60 L 100 108" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
            
            {/* Spec metadata labels */}
            <rect x="5" y="5" width="75" height="15" rx="3" fill="rgba(15,17,21,0.8)" stroke="#3B82F6" strokeWidth="0.5" />
            <text x="42" y="15" fontSize="6.5" fill="#3B82F6" fontWeight="bold" textAnchor="middle">
              {isAr ? "لسلسة كيا أصلي" : "Kia OEM Mobis"}
            </text>

            <rect x="120" y="5" width="75" height="15" rx="3" fill="rgba(15,17,21,0.8)" stroke="#10B981" strokeWidth="0.5" />
            <text x="157" y="15" fontSize="6.5" fill="#10B981" fontWeight="bold" textAnchor="middle">
              {isAr ? "مقاومة الترشيح ديمي" : "Anti-Drainback"}
            </text>

            {/* Bottom thread size specification annotation */}
            <text x="100" y="116" fontSize="7" fill="#EF4444" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
              {isAr ? "صامولة اللولب الأساسي: M20 x 1.5" : "Thread: M20 x 1.5"}
            </text>
          </svg>
        );

      case 'prod-dell-programming':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Screen bezel */}
            <rect x="35" y="15" width="130" height="74" rx="4" fill="#1F2937" stroke="#8B5CF6" strokeWidth="1.5" />
            {/* Active Display Panel */}
            <rect x="40" y="19" width="120" height="63" rx="1.5" fill="#0A0B0E" />

            {/* Technical Lines of mock code on the screen */}
            <text x="45" y="29" fontSize="6" fill="#A78BFA" fontFamily="monospace">import &#123; compile &#125; from 'dev';</text>
            <text x="45" y="37" fontSize="6" fill="#34D399" fontFamily="monospace">const coder = &#123; level: 'i7-Pro' &#125;;</text>
            <text x="45" y="45" fontSize="6" fill="#FBBF24" fontFamily="monospace">if (student.isCompiling) &#123;</text>
            <text x="50" y="53" fontSize="6" fill="#60A5FA" fontFamily="monospace">  system.boostRAM("16GB DDR4");</text>
            <text x="50" y="61" fontSize="6" fill="#F87171" fontFamily="monospace">  drive.readSpeed("3200MB/s SSD");</text>
            <text x="45" y="69" fontSize="6" fill="#FBBF24" fontFamily="monospace">&#125;</text>

            {/* Laptop lower body & Keyboard hinge */}
            <path d="M 20 90 L 180 90 L 186 98 L 14 98 Z" fill="#374151" stroke="#4B5563" strokeWidth="1" />
            {/* Touchpad indicator */}
            <rect x="85" y="91" width="30" height="6" rx="1" fill="#1F2937" stroke="#4B5563" strokeWidth="0.5" />

            {/* Core i7 & CPU Speed callout badge */}
            <rect x="135" y="70" width="22" height="10" rx="1.5" fill="#1E40AF" stroke="#3B82F6" strokeWidth="0.5" />
            <text x="146" y="77" fontSize="5" fill="#E0F2FE" fontWeight="bold" textAnchor="middle">i7</text>

            <rect x="43" y="70" width="40" height="10" rx="1.5" fill="rgba(16,185,129,0.15)" stroke="#10B981" strokeWidth="0.5" />
            <text x="63" y="77" fontSize="5.5" fill="#34D399" fontWeight="bold" textAnchor="middle">
              {isAr ? "مستعمل نظيف ١٠/١٠" : "Used Clean 10/10"}
            </text>
          </svg>
        );

      case 'prod-panadol':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Blister capsule box grid packet */}
            <rect x="40" y="20" width="120" height="76" rx="6" fill="#1C212E" stroke="#10B981" strokeWidth="1.25" />
            <line x1="40" y1="58" x2="160" y2="58" stroke="rgba(255,255,255,0.06)" strokeWidth="0.75" />
            <line x1="80" y1="20" x2="80" y2="96" stroke="rgba(255,255,255,0.06)" strokeWidth="0.75" />
            <line x1="120" y1="20" x2="120" y2="96" stroke="rgba(255,255,255,0.06)" strokeWidth="0.75" />

            {/* Red pill bubbles */}
            {/* Pill 1 */}
            <circle cx="60" cy="39" r="13" fill="#312E81" stroke="#EF4444" strokeWidth="1" />
            <rect x="52" y="37" width="16" height="4" rx="1" fill="#EF4444" />
            <text x="60" y="47" fontSize="5" fill="#FCA5A5" textAnchor="middle">EXTRA</text>

            {/* Pill 2 */}
            <circle cx="100" cy="39" r="13" fill="#312E81" stroke="#EF4444" strokeWidth="1" />
            <rect x="92" y="37" width="16" height="4" rx="1" fill="#EF4444" />

            {/* Pill 3 */}
            <circle cx="140" cy="39" r="13" fill="#1F2937" stroke="#4B5563" strokeWidth="1" />
            
            {/* Pill 4 */}
            <circle cx="60" cy="77" r="13" fill="#312E81" stroke="#EF4444" strokeWidth="1" />
            <rect x="52" y="75" width="16" height="4" rx="1" fill="#EF4444" />

            {/* Pill 5 */}
            <circle cx="100" cy="77" r="13" fill="#1F2937" stroke="#4B5563" strokeWidth="1" />

            {/* Pill 6 */}
            <circle cx="140" cy="77" r="13" fill="#312E81" stroke="#EF4444" strokeWidth="1" />
            <rect x="132" y="75" width="16" height="4" rx="1" fill="#EF4444" />

            <text x="100" y="112" fontSize="7" fill="#9CA3AF" textAnchor="middle">
              {isAr ? "قرص مدمج: ٥٠٠ ملغ باراسيتامول + ٦٥ ملغ كافيين" : "Formula: 500mg Para + 65mg Caffeine"}
            </text>
          </svg>
        );

      case 'prod-augmentin':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Pharmacy bottle geometry shape */}
            <rect x="75" y="35" width="50" height="62" rx="5" fill="#111827" stroke="#10B981" strokeWidth="1.5" />
            {/* Liquid inside level */}
            <path d="M 75 60 Q 100 58, 125 60 L 125 92 Q 100 95, 75 92 Z" fill="#064E3B" opacity="0.6" />
            {/* Bottle neck & Screw top cap */}
            <rect x="87" y="24" width="26" height="11" rx="2" fill="#374151" stroke="#4B5563" strokeWidth="1" />
            <line x1="87" y1="29" x2="113" y2="29" stroke="#9CA3AF" strokeWidth="1" />
            <line x1="87" y1="32" x2="113" y2="32" stroke="#9CA3AF" strokeWidth="1" />

            {/* Prescription dose measurement lines */}
            <line x1="120" y1="45" x2="125" y2="45" stroke="#F59E0B" strokeWidth="1" />
            <text x="128" y="47" fontSize="5" fill="#F59E0B">70ml</text>
            <line x1="120" y1="58" x2="125" y2="58" stroke="#F59E0B" strokeWidth="1" />
            <text x="128" y="60" fontSize="5" fill="#F59E0B">50ml</text>
            <line x1="120" y1="72" x2="125" y2="72" stroke="#F59E0B" strokeWidth="1" />
            <text x="128" y="74" fontSize="5" fill="#F59E0B">30ml</text>

            {/* Label seal on bottle */}
            <rect x="81" y="52" width="38" height="28" rx="2" fill="#1F2937" stroke="#10B981" strokeWidth="0.5" />
            <text x="100" y="63" fontSize="6" fill="#F3F4F6" fontWeight="bold" textAnchor="middle">AUGMENTIN</text>
            <text x="100" y="72" fontSize="5.5" fill="#10B981" textAnchor="middle">1000 mg</text>

            <text x="100" y="112" fontSize="7" fill="#F59E0B" textAnchor="middle">
              {isAr ? "مضاد حيوي واسع النطاق بترخيص رسمي" : "Broad-spectrum official pharma grade"}
            </text>
          </svg>
        );

      case 'prod-concor':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Cardiac pulse ECG coordinate system */}
            <rect x="25" y="15" width="150" height="75" rx="6" fill="#0D1515" stroke="#14B8A6" strokeWidth="1" />
            
            {/* Grid overlay */}
            <line x1="25" y1="52" x2="175" y2="52" stroke="rgba(20, 184, 166, 0.08)" strokeWidth="0.5" />
            <line x1="62" y1="15" x2="62" y2="90" stroke="rgba(20, 184, 166, 0.08)" strokeWidth="0.5" />
            <line x1="100" y1="15" x2="100" y2="90" stroke="rgba(20, 184, 166, 0.08)" strokeWidth="0.5" />
            <line x1="138" y1="15" x2="138" y2="90" stroke="rgba(20, 184, 166, 0.08)" strokeWidth="0.5" />

            {/* ECG Pulse sine-wave peaks graph */}
            <path d="M 25 52 L 45 52 L 53 45 L 58 52 L 64 52 L 70 20 L 76 80 L 82 52 L 95 52 L 103 45 L 108 52 L 114 52 L 120 20 L 126 80 L 132 52 L 152 52 L 160 45 L 165 52 L 175 52" 
                  stroke="#14B8A6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Rounded small active bisoprolol pill */}
            <rect x="85" y="47" width="30" height="10" rx="4" fill="#1F2937" stroke="#E0F2FE" strokeWidth="0.75" />
            <line x1="100" y1="47" x2="100" y2="57" stroke="#E0F2FE" strokeWidth="0.5" />
            <circle cx="93" cy="52" r="1.5" fill="#14B8A6" />
            <text x="111" y="55" fontSize="5" fill="#E0F2FE" fontWeight="bold">5</text>

            <text x="100" y="105" fontSize="7" fill="#14B8A6" textAnchor="middle">
              {isAr ? "منظم لضربات القلب وعلاج التوتر الشرياني" : "Bisoprolol Fumarate • Heart Rate Regulator"}
            </text>
          </svg>
        );

      case 'prod-iphone14-screen':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Exploded diagram of iPhone screen replacement */}
            <rect x="55" y="15" width="90" height="85" rx="8" fill="#1E1B4B" stroke="#6366F1" strokeWidth="1" />
            
            {/* Outer high durability glass layer */}
            <rect x="62" y="19" width="76" height="77" rx="4" fill="rgba(99, 102, 241, 0.15)" stroke="#818CF8" strokeWidth="0.5" />
            
            {/* Electronic grid wiring lines (OLED Digitizer matrix) */}
            <line x1="62" y1="35" x2="138" y2="35" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
            <line x1="62" y1="52" x2="138" y2="52" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
            <line x1="62" y1="69" x2="138" y2="69" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
            <line x1="81" y1="19" x2="81" y2="96" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
            <line x1="100" y1="19" x2="100" y2="96" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
            <line x1="119" y1="19" x2="119" y2="96" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />

            {/* Dynamic Island cutout at the top */}
            <rect x="88" y="24" width="24" height="6" rx="3" fill="#000" />

            {/* Flexible connection ribbon cable extending from screen assembly */}
            <path d="M 120 70 L 150 75 L 150 92 L 138 92" stroke="#F59E0B" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
            <rect x="144" y="87" width="10" height="6" fill="#F59E0B" />
            <text x="156" y="93" fontSize="5.5" fill="#F59E0B" fontWeight="bold">FLEX</text>

            <text x="100" y="112" fontSize="7" fill="#6366F1" textAnchor="middle" fontWeight="bold">
              {isAr ? "شاشة True Tone مبرمجة وجاهزة للصيانة" : "True Tone OLED calibrated & assembly ready"}
            </text>
          </svg>
        );

      case 'prod-civil-law':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Thick textbook book outline */}
            <rect x="65" y="18" width="70" height="84" rx="3" fill="#450A0A" stroke="#0ea5e9" strokeWidth="1.5" />
            
            {/* Gold foil decorative line trim (embossed cover) */}
            <rect x="71" y="24" width="58" height="72" rx="1" stroke="#EAB308" strokeWidth="0.75" />
            
            {/* Scales of Justice Embossed Gold symbol in the center of the book */}
            <line x1="100" y1="44" x2="100" y2="64" stroke="#EAB308" strokeWidth="1" />
            <line x1="90" y1="48" x2="110" y2="48" stroke="#EAB308" strokeWidth="1.5" />
            {/* Pans */}
            <line x1="90" y1="48" x2="85" y2="58" stroke="#EAB308" strokeWidth="0.5" />
            <line x1="90" y1="48" x2="95" y2="58" stroke="#EAB308" strokeWidth="0.5" />
            <path d="M 82 58 Q 90 62, 98 58 Z" fill="#EAB308" />

            <line x1="110" y1="48" x2="105" y2="58" stroke="#EAB308" strokeWidth="0.5" />
            <line x1="110" y1="48" x2="115" y2="58" stroke="#EAB308" strokeWidth="0.5" />
            <path d="M 102 58 Q 110 62, 118 58 Z" fill="#EAB308" />

            {/* Ribbon page bookmark extending from the bottom */}
            <path d="M 115 100 L 115 110 L 120 106 L 125 110 L 125 100 Z" fill="#EF4444" />

            {/* Title labels */}
            <text x="100" y="36" fontSize="5.5" fill="#EAB308" fontWeight="bold" textAnchor="middle">
              {isAr ? "المرجع المدني السوري" : "CIVIL CODE"}
            </text>

            <rect x="5" y="20" width="54" height="15" rx="3.5" fill="rgba(14,165,233,0.15)" stroke="#0ea5e9" strokeWidth="0.5" />
            <text x="32" y="29" fontSize="5.5" fill="#38BDF8" textAnchor="middle">
              {isAr ? "اجتهاد النقض" : "Cassation"}
            </text>
          </svg>
        );

      case 'prod-ac-service':
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Wall mounted AC Indoor unit schematic layout */}
            <rect x="40" y="20" width="120" height="34" rx="3" fill="#111827" stroke="#0ea5e9" strokeWidth="1.5" />
            
            {/* Horizontal cooling fan blade vents */}
            <line x1="45" y1="46" x2="155" y2="46" stroke="#4B5563" strokeWidth="1.5" />
            
            {/* Air flow wave vector representations */}
            <path d="M 50 54 Q 65 74, 55 90" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 2" />
            <path d="M 80 54 Q 95 74, 85 90" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 2" />
            <path d="M 110 54 Q 125 74, 115 90" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 2" />
            <path d="M 140 54 Q 155 74, 145 90" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 2" />

            {/* Manifold Pressure Gauge system diagram */}
            <circle cx="155" cy="74" r="14" fill="#1F2937" stroke="#EF4444" strokeWidth="1" />
            {/* Low-pressure clock gauge on the left */}
            <circle cx="155" cy="74" r="1.5" fill="#fff" />
            <line x1="155" y1="74" x2="162" y2="67" stroke="#EF4444" strokeWidth="1.5" />
            <text x="155" y="84" fontSize="4.5" fill="#FCA5A5" textAnchor="middle">PSI / BAR</text>

            <rect x="5" y="45" width="28" height="12" rx="2" fill="#1E3A8A" stroke="#3B82F6" strokeWidth="0.5" />
            <text x="19" y="53" fontSize="5.5" fill="#93C5FD" fontWeight="bold" textAnchor="middle">R22</text>

            <text x="100" y="110" fontSize="7" fill="#0EA5E9" textAnchor="middle" fontWeight="bold">
              {isAr ? "شحن غاز أصلي وفحص تسريب الدورة" : "Full pressure cycle check & Gas reload"}
            </text>
          </svg>
        );

      default:
        return (
          <svg className="w-full h-full max-h-32 text-zinc-400" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Standard generic verified item schematic */}
            <rect x="55" y="25" width="90" height="70" rx="4" fill="#18181B" stroke="#14B8A6" strokeWidth="1.5" strokeDasharray="4 2" />
            <circle cx="100" cy="60" r="15" fill="rgba(20, 184, 166, 0.15)" stroke="#14B8A6" strokeWidth="1" />
            <line x1="55" y1="25" x2="145" y2="95" stroke="rgba(20, 184, 166, 0.05)" strokeWidth="1" />
            <line x1="145" y1="25" x2="55" y2="95" stroke="rgba(20, 184, 166, 0.05)" strokeWidth="1" />
            <text x="100" y="110" fontSize="7" fill="#9CA3AF" textAnchor="middle">
              {isAr ? "مخطط فني مطابق لبطاقة السلعة" : "Verified blueprint matched spec sheet"}
            </text>
          </svg>
        );
    }
  };

  const getProductSpecs = (id: string) => {
    switch (id) {
      case 'prod-brake-elantra':
        return {
          category: isAr ? 'قطع غيار سيارات' : 'Automotive Spare Parts',
          brand: isAr ? 'هيونداي / كوري أصلي' : 'Hyundai / Korean Genuine',
          model: isAr ? 'إلنترا (2016 - 2022)' : 'Elantra (2016 - 2022)',
          quality: isAr ? 'جودة عالية وعمر تشغيلي طويل' : 'High durability original tier',
          typeIcon: <Wrench className="h-6 w-6 text-amber-500" />,
          bgColor: 'from-amber-950/20 to-amber-900/10 border-amber-500/20',
          specBadge: isAr ? 'فحمات فرامل' : 'Brake Pads',
          attributes: isAr
            ? [
                { label: 'البلد المصنع', val: 'كوريا الجنوبية (كوري أصلي)' },
                { label: 'سنة التوافق', val: '2016 لغاية 2022' },
                { label: 'الملاءمة الفنية', val: 'محور فرامل أمامي' },
                { label: 'الحالة للمستهلك', val: 'جديد معلب بكرتونة المصنع' }
              ]
            : [
                { label: 'Origin', val: 'South Korea (Genuine Parts)' },
                { label: 'Compatibility', val: 'Years 2016 - 2022' },
                { label: 'Technical Spec', val: 'Front axle brake system' },
                { label: 'Package state', val: 'Brand new factory boxed' }
              ]
        };

      case 'prod-filter-kia':
        return {
          category: isAr ? 'قطع غيار سيارات' : 'Automotive Spare Parts',
          brand: isAr ? 'موبيس أصلي (Mobis Genuine)' : 'Mobis Genuine',
          model: isAr ? 'كيا سيراتو وريو' : 'Kia Cerato & Rio',
          quality: isAr ? 'فلتر زيت محرك عالي الكفاءة' : 'High performance engine oil filter',
          typeIcon: <Wrench className="h-6 w-6 text-yellow-500" />,
          bgColor: 'from-yellow-950/20 to-yellow-900/10 border-yellow-500/20',
          specBadge: isAr ? 'فلتر زيت' : 'Oil Filter',
          attributes: isAr
            ? [
                { label: 'الشركة المصنعة', val: 'موبيس موبايل وبيرتس (Mobis)' },
                { label: 'التوافق', val: 'كيا ريو وسيراتو (كل الفئات)' },
                { label: 'خصائص الإرشاد', val: 'ألياف حجز النانو الدقيقة' },
                { label: 'معادلة الضغط', val: 'صمام أمان ثنائي مدمج' }
              ]
            : [
                { label: 'Manufacturer', val: 'Hyundai MOBIS Genuine' },
                { label: 'Fittings', val: 'Kia Rio & Cerato (All variants)' },
                { label: 'Filtration Type', val: 'Micro nano fibers barrier' },
                { label: 'Pressure valve', val: 'Durable dual-action build' }
              ]
        };

      case 'prod-dell-programming':
        return {
          category: isAr ? 'إلكترونيات وهواتف' : 'Electronics & Tech',
          brand: isAr ? 'ديل (Dell Inspiron)' : 'Dell Inspiron Series',
          model: isAr ? 'كور آي ٧ للطلاب والمبرمجين' : 'Core i7 Developer Edition',
          quality: isAr ? 'أداء ممتاز لكتابة الأكواد والمحاكاة' : 'Top tier compiling & studying speed',
          typeIcon: <Laptop className="h-6 w-6 text-violet-400" />,
          bgColor: 'from-violet-950/20 to-violet-900/10 border-violet-500/20',
          specBadge: isAr ? 'حاسوب مبرمجين' : 'Developer Laptop',
          attributes: isAr
            ? [
                { label: 'المعالج المركزي', val: 'Intel Core i7 (أداء عالي)' },
                { label: 'ذاكرة العشوائية', val: '16 جيجابايت DDR4 رام' },
                { label: 'قرص التخزين', val: '512 جيجا SSD NVMe فائق السرعة' },
                { label: 'حالة الجهاز', val: 'مستعمل نظيف شبه الجديد 10/10' }
              ]
            : [
                { label: 'Processor CPU', val: 'Intel Core i7 Turbo boost' },
                { label: 'Memory RAM', val: '16GB DDR4 High Speed' },
                { label: 'Storage Drive', val: '512GB NVMe ultra SSD' },
                { label: 'External condition', val: 'Excellent condition 10/10' }
              ]
        };

      case 'prod-panadol':
        return {
          category: isAr ? 'أدوية ومستلزمات طبية' : 'Healthcare & Medicine',
          brand: isAr ? 'باندول إكسترا الأحمر' : 'Panadol Extra Red',
          model: isAr ? 'مسكن آلام خافض حرارة' : 'Paracetamol / Caffeine',
          quality: isAr ? 'سرعة فائقة وفاعلية موثوقة للصداع' : 'Extra fast relief for dynamic migraine',
          typeIcon: <Pill className="h-6 w-6 text-emerald-400" />,
          bgColor: 'from-emerald-950/20 to-emerald-900/10 border-emerald-500/20',
          specBadge: isAr ? 'مسكن آمن' : 'Pain Relief',
          attributes: isAr
            ? [
                { label: 'التركيبة الفعالة', val: 'باراسيتامول ٥٠٠ مغ + كافيين' },
                { label: 'حجم العبوة التجارية', val: 'علبة كرتونية تحتوي ٢٤ حبة' },
                { label: 'دواعي الاستعمال', val: 'الصداع، آلام الأسنان، المفاصل' },
                { label: 'الشركة المنتجة', val: 'جي إس كي فارما العالمية' }
              ]
            : [
                { label: 'Active ingredient', val: 'Paracetamol 500mg + Caffeine' },
                { label: 'Box volume size', val: '24 Tablets retail seal pack' },
                { label: 'Indication targets', val: 'Headaches, fever, muscles' },
                { label: 'Pharma Producer', val: 'GlaxoSmithKline (GSK)' }
              ]
        };

      case 'prod-augmentin':
        return {
          category: isAr ? 'أدوية ومستلزمات طبية' : 'Healthcare & Medicine',
          brand: isAr ? 'أوكمنتين سائل / أقراص الكبرى' : 'Augmentin Broad Spectrum',
          model: isAr ? 'مضاد حيوي واسع النطاق (١ غرام)' : 'GSK Augmentin 1000mg',
          quality: isAr ? 'علاج التهابات الجهاز التنفسي والبلعوم' : 'Infection fighter and antibiotic',
          typeIcon: <Pill className="h-6 w-6 text-emerald-500" />,
          bgColor: 'from-emerald-950/20 to-emerald-900/10 border-emerald-500/20',
          specBadge: isAr ? 'مضاد حيوي' : 'Antibiotic',
          attributes: isAr
            ? [
                { label: 'التركيز الصيدلاني', val: 'مزيج أموكسيسيلين ١٠٠٠ ملغ كلافولانات' },
                { label: 'منشأ الدواء ورخصته', val: 'مستورد مسجل رسمي أصولاً' },
                { label: 'طريقة الحفظ المثالية', val: 'مكان جاف بارد تحت ٢٥ مئوية' },
                { label: 'الجرعة الإرشادية', val: 'حسب إرشادات الطبيب المعالج والوصفة' }
              ]
            : [
                { label: 'Strength Unit', val: 'Amoxicillin + Clavulanate 1000mg' },
                { label: 'Import license', val: 'Officially registered medical drug' },
                { label: 'Conservation temp', val: 'Dry cool space below 25°C' },
                { label: 'Usage protocol', val: 'To be directed strictly by physicians' }
              ]
        };

      case 'prod-concor':
        return {
          category: isAr ? 'أدوية ومستلزمات طبية' : 'Healthcare & Medicine',
          brand: isAr ? 'كونكور (Concor)' : 'Merck Concor 5mg',
          model: isAr ? 'منظم ضغط وتنظيم ضربات القلب' : 'Cardiovascular Beta-Blocker',
          quality: isAr ? 'صناعة مرخصة مسجلة لمرضى الضغط الشرياني' : 'Regulates hypertension & heart rate',
          typeIcon: <Pill className="h-6 w-6 text-teal-400" />,
          bgColor: 'from-teal-950/20 to-teal-900/10 border-teal-500/20',
          specBadge: isAr ? 'علاج ضغط الدم' : 'Beta Blocker',
          attributes: isAr
            ? [
                { label: 'المادة الصيدلانية', val: 'بيسوبرولول فومارات بتركيز ٥ ملغ' },
                { label: 'الشركة المنتجة للتوزيع', val: 'ميرك الألمانية (رخصة دمشق)' },
                { label: 'أمان وتعبئة العبوة', val: 'العلبة تحوي ٣٠ قرص محمي' },
                { label: 'الفائدة السريرية', val: 'خفض ضربات القلب لتخفيف الحمل' }
              ]
            : [
                { label: 'Active Compound', val: 'Bisoprolol Fumarate 5mg' },
                { label: 'Pharma Company', val: 'Merck Germany (Licensed)' },
                { label: 'Retail pack total', val: '30 Coated micro protective pills' },
                { label: 'Clinical utility', val: 'Stabilizes pulse & cardiovascular stress' }
              ]
        };

      case 'prod-iphone14-screen':
        return {
          category: isAr ? 'إلكترونيات وهواتف' : 'Electronics & Mobiles',
          brand: isAr ? 'شاشة آيفون ١٤ برو أصلية دبي' : 'iPhone 14 Pro Original Screen',
          model: isAr ? 'سوبر ريتينا سوبر أموليد دقة فائقة' : 'Super Retina XDR Display panel',
          quality: isAr ? 'تشمل فحص الحساسات وأجهزة المعايرة والتركيب' : 'Original Dubai grade screen swap out',
          typeIcon: <Smartphone className="h-6 w-6 text-indigo-400" />,
          bgColor: 'from-indigo-950/20 to-indigo-900/10 border-indigo-500/20',
          specBadge: isAr ? 'شاشة هاتف' : 'Replacement LCD',
          attributes: isAr
            ? [
                { label: 'نوع التقنية والوضوح', val: 'Super Retina XDR OLED' },
                { label: 'الدمج والتركيب', val: 'تشمل خدمات التركيب السريع ساعة' },
                { label: 'دعم المعايير واللون', val: 'تدعم ميزة True Tone وألوان حية' },
                { label: 'منشأ الاستيراد والمصدر', val: 'درجة أولى مستورد من دبي مباشرة' }
              ]
            : [
                { label: 'Panel tech type', val: 'Super Retina XDR OLED' },
                { label: 'Repair duration', val: 'Completed dynamically in 60 mins' },
                { label: 'Advanced perks', val: 'Full True Tone calibration support' },
                { label: 'Supply Origin', val: 'Grade A premium import from Dubai' }
              ]
        };

      case 'prod-civil-law':
        return {
          category: isAr ? 'كتب وقرطاسية' : 'Legal & Literature',
          brand: isAr ? 'مجلد القانون المدني السوري' : 'Syrian Civil Law Textbook',
          model: isAr ? 'القانون والشروحات والقرارات القضائية' : 'Judiciary Reference edition',
          quality: isAr ? 'عمدة الدارسين والاجتهادات الكبرى الموثقة' : 'Invaluable guide for judges and lawyers',
          typeIcon: <BookOpen className="h-6 w-6 text-sky-400" />,
          bgColor: 'from-sky-950/20 to-sky-900/10 border-sky-500/20',
          specBadge: isAr ? 'مرجع قانوني' : 'Legal Code',
          attributes: isAr
            ? [
                { label: 'الجهة المحققة والمعدة', val: 'نخبة من نقابة المحامين السوريين' },
                { label: 'عدد الصفحات والشكل', val: 'مجلد فاخر كرتوني مجوّد' },
                { label: 'أحدث الإضافات المدرجة', val: 'يتضمن اجتهادات محكمة النقض الأخيرة' },
                { label: 'تغطية الفئات المدنية', val: 'العقود، الالتزامات والملكية العقارية' }
              ]
            : [
                { label: 'Composed by panel', val: 'Syrian Bar Association legal board' },
                { label: 'Format layout text', val: 'Hardcover luxurious legal standard' },
                { label: 'Highlights added', val: 'Includes supreme status decrees' },
                { label: 'Legal coverage range', val: 'Deals, property disputes & obligations' }
              ]
        };

      case 'prod-ac-service':
        return {
          category: isAr ? 'خدمات وتصليح' : 'Air Conditioning Services',
          brand: isAr ? 'صيانة الأجهزة وعمرة التبريد المكثف' : 'Split AC Refilling & Purge',
          model: isAr ? 'شحن فريون R22 وعلاج التسريب' : 'Freon Refill and leak detection',
          quality: isAr ? 'فنيون بخبرة تزيد عن عشر سنوات في دمشق وحمص' : '10+ years expert HVAC home service',
          typeIcon: <Settings className="h-6 w-6 text-cyan-400" />,
          bgColor: 'from-cyan-950/20 to-cyan-900/10 border-cyan-500/20',
          specBadge: isAr ? 'صيانة مكيفات' : 'AC Fix Maintenance',
          attributes: isAr
            ? [
                { label: 'شحنة غاز التبريد', val: 'فريون أمريكي R22 عالي النقاء' },
                { label: 'نطاق الخدمة المقدمة', val: 'يشمل الفلاتر والضاغط ووحدة الرفع' },
                { label: 'الضمان ما بعد الخدمة', val: 'كفالة تشغيلية ضد التسريب ٣ أشهر' },
                { label: 'زمن الدعم المنزلي', val: 'حضور الفني خلال ٢٤ ساعة من الطلب' }
              ]
            : [
                { label: 'Refrigerant gas standard', val: 'American high-purity R22 Freon' },
                { label: 'Scope of hardware check', val: 'Filters wash, compressor, pressure' },
                { label: 'Post-service warranty', val: '3 months full anti-leak assurance' },
                { label: 'Response timeframe', val: 'Dispatched to your home in 24 hours' }
              ]
        };

      default:
        // Generic fallback blueprint card
        return {
          category: product.categoryId.replace('cat-', '').toUpperCase(),
          brand: product.sku || 'GEN-SPEC',
          model: isAr ? 'مخطط فني مواصفات قياسية معتمد' : 'Standard Spec Blueprint Diagram',
          quality: isAr ? 'مواصفة مستوردة مطابقة لبطاقة المنتج' : 'Import specification matched directly',
          typeIcon: <ShoppingBag className="h-6 w-6 text-teal-400" />,
          bgColor: 'from-zinc-950/20 to-zinc-900/10 border-zinc-500/20',
          specBadge: isAr ? 'بطاقة مواصفة' : 'Verified Spec',
          attributes: isAr
            ? [
                { label: 'رقم السلعة الترتيبي', val: product.sku || 'SKU-NONE' },
                { label: 'التصنيف الهيكلي للبلد', val: 'مرخص ومسجل بالجمهورية' },
                { label: 'بطاقة الفحص المعتمد', val: 'مضمون الجودة وسلامة التوريد' },
                { label: 'حالة المخزون المتوقع', val: 'متوفر للطلب في فروع المحلات' }
              ]
            : [
                { label: 'Inventory Reference', val: product.sku || 'SKU-NONE' },
                { label: 'Licence Standard', val: 'Registered local product record' },
                { label: 'Quality Verification', val: 'Guaranteed safety & build genuine' },
                { label: 'Stock Accessibility', val: 'Available immediately in stores' }
              ]
        };
    }
  };

  const info = getProductSpecs(product.id);

  return (
    <div className={`w-full h-full bg-gradient-to-br ${info.bgColor} relative overflow-hidden flex flex-row p-3 select-none text-right border-b border-white/[0.04]`}>
      
      {/* Visual background grid layout */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)
          `,
          backgroundSize: '12px 12px'
        }}
      />

      {/* SVG Technical Drawing Schema (Left Hand Side) */}
      <div className="w-[45%] h-full flex flex-col items-center justify-center relative border-r border-dashed border-white/[0.06] pr-2.5">
        <div className="text-[7.5px] uppercase tracking-wider font-mono text-zinc-500 mb-1 flex items-center gap-0.5 self-center">
          <Sparkles className="h-2 w-2 text-[#EF4444]" />
          {isAr ? 'مخطط فني للمقاسات' : 'CAD DIMENSIONS'}
        </div>
        <div className="w-full h-full flex items-center justify-center px-0.5">
          {renderTechnicalDiagram(product.id)}
        </div>
      </div>

      {/* Attributes & Specs Metadata (Right Hand Side) */}
      <div className="w-[55%] h-full flex flex-col justify-between pl-2 relative z-10">
        
        {/* Spec table header */}
        <div className="flex items-center justify-between w-full">
          <span className="text-[9px] uppercase tracking-wider font-mono text-zinc-500 font-bold max-w-[90px] truncate">
            {info.brand}
          </span>
          <div className="flex items-center gap-1 px-1 py-0.5 rounded bg-white/[0.04] border border-white/[0.06]">
            {info.typeIcon}
          </div>
        </div>

        {/* Dense spec list */}
        <div className="space-y-1 my-1.5 flex-grow flex flex-col justify-center">
          {info.attributes.slice(0, 3).map((attr, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between gap-1 text-[9px] py-0.5 border-b border-dashed border-white/[0.03]"
            >
              {isAr ? (
                <>
                  <span className="text-zinc-300 font-medium truncate max-w-[72px] text-right">{attr.val}</span>
                  <span className="text-zinc-500 shrink-0 font-display text-left">{attr.label}</span>
                </>
              ) : (
                <>
                  <span className="text-zinc-500 shrink-0 font-display text-right">{attr.label}</span>
                  <span className="text-zinc-300 font-medium truncate max-w-[72px] text-left">{attr.val}</span>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Visual footer stamp */}
        <div className="pt-1 border-t border-white/[0.03] flex items-center justify-between">
          <span className="text-[7.5px] text-zinc-500 font-mono">
            REF: {product.sku || 'N/A'}
          </span>
          <span className="text-[8.5px] text-emerald-400 flex items-center gap-0.5 font-bold font-display">
            <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
            {isAr ? 'مطابق ومفحوص' : '100% Genuine'}
          </span>
        </div>
      </div>
    </div>
  );
}
