import fs from 'fs';
import path from 'path';
import { User, Store, Category, Product, InventoryItem, Review, Notification, ProductRequest, ProductRequestReply, SearchLog, AIConversation } from './src/types';
import { initializeApp } from 'firebase/app';
import { initializeFirestore, getFirestore, doc, setDoc, getDocs, collection, writeBatch, deleteDoc } from 'firebase/firestore';

const DB_FILE = path.join(process.cwd(), 'data.json');
const TMP_DB_FILE = path.join('/tmp', 'data.json');
const CONFIG_FILE = path.join(process.cwd(), 'firebase-applet-config.json');

// Initialize Firebase if config exists
let firebaseDb: any = null;
try {
  if (fs.existsSync(CONFIG_FILE)) {
    const configRaw = fs.readFileSync(CONFIG_FILE, 'utf-8');
    const config = JSON.parse(configRaw);
    const firebaseApp = initializeApp(config);
    const dbId = config.firestoreDatabaseId || '(default)';
    firebaseDb = initializeFirestore(firebaseApp, {
      experimentalForceLongPolling: true,
    }, dbId);
    console.log('Firebase initialized successfully with long-polling in server_db.ts');
  } else {
    console.warn('firebase-applet-config.json not found, using local json storage only.');
  }
} catch (e) {
  console.error('Error initializing Firebase:', e);
}

export interface DatabaseSchema {
  users: User[];
  stores: Store[];
  categories: Category[];
  products: Product[];
  inventory: InventoryItem[];
  reviews: Review[];
  notifications: Notification[];
  requests: ProductRequest[];
  favorites: { [userId: string]: string[] }; // userId -> list of productIds
  searchLogs: SearchLog[];
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-medicines', nameAr: 'أدوية ومستلزمات طبية', nameEn: 'Medicines & Medical Specs', icon: 'Pill' },
  { id: 'cat-spareparts', nameAr: 'قطع غيار سيارات', nameEn: 'Car Spare Parts', icon: 'Wrench' },
  { id: 'cat-electronics', nameAr: 'إلكترونيات وهواتف', nameEn: 'Electronics & Mobiles', icon: 'Smartphone' },
  { id: 'cat-books', nameAr: 'كتب وقرطاسية', nameEn: 'Books & Stationery', icon: 'BookOpen' },
  { id: 'cat-services', nameAr: 'خدمات وتصليح', nameEn: 'Home & Professional Services', icon: 'Settings' },
  { id: 'cat-groceries', nameAr: 'غذائيات واستهلاكية', nameEn: 'Groceries & Household', icon: 'ShoppingBag' }
];

const DEFAULT_USERS: User[] = [
  { id: 'usr-admin', email: 'admin@wayn.sy', username: 'admin', role: 'admin', fullName: 'المشرف العام (وين؟)', phone: '+96311223344', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'usr-merchant1', email: 'samir@hamrapac.com', username: 'samir_hamra', role: 'merchant', fullName: 'أبو سمير للغذائيات والصيدلانيات', phone: '+963933111222', createdAt: '2026-02-15T10:30:00Z' },
  { id: 'usr-merchant2', email: 'ismail@autoparts.sy', username: 'ismail_parts', role: 'merchant', fullName: 'مؤسسة إسماعيل لقطع الغيار', phone: '+963955666777', createdAt: '2026-03-01T14:20:00Z' },
  { id: 'usr-merchant3', email: 'ghassan@electros.sy', username: 'ghassan_tech', role: 'merchant', fullName: 'غسان للاتصالات والإلكترونيات', phone: '+963944222333', createdAt: '2026-03-10T11:00:00Z' },
  { id: 'usr-customer1', email: 'ahmad@gmail.com', username: 'ahmad_demashq', role: 'customer', fullName: 'أحمد دمشقي', phone: '+963999888777', createdAt: '2026-04-01T09:00:00Z' },
  { id: 'usr-customer2', email: 'mralmnjd363@gmail.com', username: 'user_mralmnjd', role: 'customer', fullName: 'محمد المنجد', phone: '+963933555222', createdAt: '2026-06-11T00:00:00Z' }
];

const DEFAULT_STORES: Store[] = [
  {
    id: 'str-shalan-grocery',
    merchantId: 'usr-merchant1',
    nameAr: 'بقالة الشعلان الكبرى',
    nameEn: 'Shaalan Grand Market',
    cityAr: 'دمشق',
    cityEn: 'Damascus',
    neighborhoodAr: 'الشعلان',
    neighborhoodEn: 'Al-Shaalan',
    addressAr: 'شارع الحبوب، بجانب بنك سوريا والمهجر، الشعلان، دمشق',
    addressEn: 'Al-Haboob Street, near Bank of Syria and Overseas, Shaalan, Damascus',
    latitude: 33.5156,
    longitude: 36.2912,
    phone: '+963113334445',
    rating: 4.8,
    reviewsCount: 12,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'str-hamra-medical',
    merchantId: 'usr-merchant1',
    nameAr: 'صيدلية النور الحديثة',
    nameEn: 'Al-Noor Modern Pharmacy',
    cityAr: 'دمشق',
    cityEn: 'Damascus',
    neighborhoodAr: 'شارع الحمرا',
    neighborhoodEn: 'Al-Hamra Street',
    addressAr: 'شارع الحمراء الرئيسي، مقابل سينما الكندي، دمشق',
    addressEn: 'Main Hamra Street, opposite Al-Kindi Cinema, Damascus',
    latitude: 33.5189,
    longitude: 36.2897,
    phone: '+963114441122',
    rating: 4.5,
    reviewsCount: 8,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'str-ismail-parts',
    merchantId: 'usr-merchant2',
    nameAr: 'الشركة السورية لقطع غيار هيونداي وكيا',
    nameEn: 'Syrian Hyundai & Kia Parts Co.',
    cityAr: 'حلب',
    cityEn: 'Aleppo',
    neighborhoodAr: 'الموغانبو',
    neighborhoodEn: 'Al-Mogambo',
    addressAr: 'حي الموغانبو العريق، بجانب مقهى الشلال، حلب',
    addressEn: 'Al-Mogambo district, next to Al-Shallal Café, Aleppo',
    latitude: 36.2234,
    longitude: 37.1345,
    phone: '+963212224445',
    rating: 4.9,
    reviewsCount: 23,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'str-ghassan-tech',
    merchantId: 'usr-merchant3',
    nameAr: 'غسان للاتصالات والصيانة الاحترافية',
    nameEn: 'Ghassan Telecom',
    cityAr: 'دمشق',
    cityEn: 'Damascus',
    neighborhoodAr: 'المزة',
    neighborhoodEn: 'Mezzeh',
    addressAr: 'أوتوستراد المزة، غرب فيلات، بجانب برج تالا، دمشق',
    addressEn: 'Mezzeh Highway, West Villas, near Tala Tower, Damascus',
    latitude: 33.5042,
    longitude: 36.2481,
    phone: '+963944222333',
    rating: 4.7,
    reviewsCount: 15,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1562408590-e32931084e23?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 'str-homs-parts',
    merchantId: 'usr-merchant2',
    nameAr: 'محل الفداء لقطع السيارات الفرعية',
    nameEn: 'Al-Fidaa Car Accessories',
    cityAr: 'حمص',
    cityEn: 'Homs',
    neighborhoodAr: 'الإنشاءات',
    neighborhoodEn: 'Inshaat',
    addressAr: 'شارع الإنشاءات التجاري، مقابل صيدلية الروضة، حمص',
    addressEn: 'Commercial Inshaat Street, opposite Al-Rawda Pharmacy, Homs',
    latitude: 34.7214,
    longitude: 36.7023,
    phone: '+96331221199',
    rating: 4.2,
    reviewsCount: 4,
    isOpen: true,
    image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&q=80&w=400'
  }
];

const DEFAULT_PRODUCTS: Product[] = [
  // Medicines
  {
    id: 'prod-panadol',
    nameAr: 'باندول إكسترا مسكن للألم خافض للحرارة',
    nameEn: 'Panadol Extra Pain Relief',
    descriptionAr: 'مسكن آمن لأوجاع الرأس والأسنان والظهر، علبة حمراء تحتوي على ٢٤ حبة.',
    descriptionEn: 'Safe analgesic for headaches, toothaches and back pain. Red box containing 24 tablets.',
    categoryId: 'cat-medicines',
    sku: 'MED-PAN-001',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 12000
  },
  {
    id: 'prod-augmentin',
    nameAr: 'أوكمنتين بتركيز ١ غرام مضاد حيوي واسع الطيف',
    nameEn: 'Augmentin 1g Broad Spectrum Antibiotic',
    descriptionAr: 'دواء مضاد للالتهابات الجرثومية والصدرية والأذن والبلعوم بتركيز ١٠٠٠ مغ.',
    descriptionEn: 'Antibiotic drug for bacterial, chest, ear and throat infections with 1000mg dosage.',
    categoryId: 'cat-medicines',
    sku: 'MED-AUG-1G',
    image: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 45000
  },
  {
    id: 'prod-concor',
    nameAr: 'كونكور ٥ مغ للضغط وتنظيم ضربات القلب',
    nameEn: 'Concor 5mg Blood Pressure Regulator',
    descriptionAr: 'علاج لضغط الدم الشرياني المرتفع وتنظيم النبض، علبة ٣٠ حبة.',
    descriptionEn: 'Treatment for arterial hypertension and heart rate regulation, box of 30 tabs.',
    categoryId: 'cat-medicines',
    sku: 'MED-CON-5M',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 28000
  },

  // Spare Parts
  {
    id: 'prod-brake-elantra',
    nameAr: 'فحمات فرامل أمامية هيونداي إلنترا (كوري أصلي)',
    nameEn: 'Hyundai Elantra Front Brake Pads (Korean Genuine)',
    descriptionAr: 'فحمات فرامل أمامية مناسبة لموديلات هيونداي إلنترا من ٢٠١٦ حتى ٢٠٢٢، كورية الصنع ذات عمر تشغيلي طويل.',
    descriptionEn: 'Front brake pads fit for Hyundai Elantra models from 2016 to 2022. Korean made. Long durability.',
    categoryId: 'cat-spareparts',
    sku: 'PAR-EL-BPA',
    image: 'https://images.unsplash.com/photo-1606577924006-27d39b132a6a?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 240000
  },
  {
    id: 'prod-filter-kia',
    nameAr: 'فلتر زيت كيا سيراتو وريو أصلي موبيس',
    nameEn: 'Kia Cerato & Rio Mobis Oil Filter',
    descriptionAr: 'فلتر تصفية الزيت لمحركات كيا ريو وسيراتو للحفاظ على كفاءة الزيت والحد من الشوائب.',
    descriptionEn: 'Engine oil filter for Kia Cerato & Rio to keep oil quality and filter micro impurities.',
    categoryId: 'cat-spareparts',
    sku: 'PAR-MO-FIL',
    image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 48000
  },
  {
    id: 'prod-battery-sol',
    nameAr: 'بطارية سائلة سولار كوريا ٧٠ أمبير للسيارات',
    nameEn: 'Solite 70Ah Korean Car Battery',
    descriptionAr: 'بطارية جافة ممتازة كورية الصنع للبدء السريع بالأجواء الباردة، استطاعة ٧٠ أمبير.',
    descriptionEn: 'High performance dry cell car battery. Korean made. Durable spark starting performance.',
    categoryId: 'cat-spareparts',
    sku: 'PAR-BAT-70S',
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 1450000
  },

  // Electronics & Phones
  {
    id: 'prod-iphone14-screen',
    nameAr: 'شاشة آيفون ١٤ برو مع التركيب والصيانة (أصلية دبي)',
    nameEn: 'iPhone 14 Pro Screen replacement & installation',
    descriptionAr: 'تبديل شاشة iPhone 14 Pro المعطلة بشاشة أصلية سوبر ريتينا، تشمل أجرة التركيب بروليفير ومعايرة الحساس بالألوان.',
    descriptionEn: 'Replacement of broken iPhone 14 Pro screen with a super retina original module, installation labor included.',
    categoryId: 'cat-electronics',
    sku: 'EL-IP14-SCR',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 3200000
  },
  {
    id: 'prod-dell-programming',
    nameAr: 'لابتوب ديل كور آي ٧ للطلاب والمبرمجين مستعمل نظيف',
    nameEn: 'Dell Inspiron Intel Core i7 Laptop for Students',
    descriptionAr: 'Intel Core i7, 16GB RAM, 512GB SSD. شاشة ١٥.٦ بوصة فل إتش دي، بطارية تدوم ٣ ساعات. ممتاز للدراسة وكتابة الأكواد والمحاكاة.',
    descriptionEn: 'Dell Inspiron Core i7, 16GB RAM, 512GB SSD. 15.6 Inch FHD Screen. Clean, prepackaged condition.',
    categoryId: 'cat-electronics',
    sku: 'EL-DEL-I7',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 6800000
  },

  // Books & Stationery
  {
    id: 'prod-civil-law',
    nameAr: 'كتاب القانون المدني السوري مع الشروحات والاجتهادات',
    nameEn: 'Syrian Civil Law Code with Explanations',
    descriptionAr: 'مجلد يضم نصوص القانون المدني الجمهوري السوري الصادر في دمشق، مع أحدث المبادئ الصادرة عن محكمة النقض.',
    descriptionEn: 'Detailed legal textbook housing the full legislative civil law articles of the Syrian Republic with cassation examples.',
    categoryId: 'cat-books',
    sku: 'BOK-SYR-LAW',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 75000
  },

  // Services
  {
    id: 'prod-ac-service',
    nameAr: 'صيانة وتعبئة غاز أجهزة تكييف الهواء (سبليت ومنزلي)',
    nameEn: 'AC Repair & Freon Gas Refill Service',
    descriptionAr: 'خدمة كاملة لتنظيف الفلاتر، فحص الضاغط والمحافظة على برودة الهواء المنزلي، تعبئة غاز R22 الأصلي.',
    descriptionEn: 'Comprehensive maintenance, cleaning filters, and complete high-grade Freon gas charging.',
    categoryId: 'cat-services',
    sku: 'SER-AC-REF',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400',
    estimatedPriceSyp: 350000
  }
];

const DEFAULT_INVENTORY: InventoryItem[] = [
  // Pharmacy (str-hamra-medical)
  { id: 'inv-1', productId: 'prod-panadol', storeId: 'str-hamra-medical', priceSyp: 11500, quantity: 45, isAvailable: true, updatedAt: '2026-06-10T12:00:00Z' },
  { id: 'inv-2', productId: 'prod-augmentin', storeId: 'str-hamra-medical', priceSyp: 44000, quantity: 12, isAvailable: true, updatedAt: '2026-06-11T08:30:00Z' },
  { id: 'inv-3', productId: 'prod-concor', storeId: 'str-hamra-medical', priceSyp: 27500, quantity: 20, isAvailable: true, updatedAt: '2026-06-09T15:00:00Z' },

  // Big Shaalan Market (str-shalan-grocery)
  { id: 'inv-4', productId: 'prod-panadol', storeId: 'str-shalan-grocery', priceSyp: 13000, quantity: 15, isAvailable: true, updatedAt: '2026-06-11T09:00:00Z' },

  // Syrian Hyundai & Kia (str-ismail-parts)
  { id: 'inv-5', productId: 'prod-brake-elantra', storeId: 'str-ismail-parts', priceSyp: 235000, quantity: 8, isAvailable: true, updatedAt: '2026-06-10T18:00:00Z' },
  { id: 'inv-6', productId: 'prod-filter-kia', storeId: 'str-ismail-parts', priceSyp: 46000, quantity: 30, isAvailable: true, updatedAt: '2026-06-10T18:00:00Z' },
  { id: 'inv-7', productId: 'prod-battery-sol', storeId: 'str-ismail-parts', priceSyp: 1420000, quantity: 5, isAvailable: true, updatedAt: '2026-06-11T07:15:00Z' },

  // Ghassan Telecom (str-ghassan-tech)
  { id: 'inv-8', productId: 'prod-iphone14-screen', storeId: 'str-ghassan-tech', priceSyp: 3100000, quantity: 3, isAvailable: true, updatedAt: '2026-06-11T08:10:00Z' },
  { id: 'inv-9', productId: 'prod-dell-programming', storeId: 'str-ghassan-tech', priceSyp: 6700000, quantity: 2, isAvailable: true, updatedAt: '2026-06-11T08:12:00Z' },

  // Homs Auto parts (str-homs-parts)
  { id: 'inv-10', productId: 'prod-filter-kia', storeId: 'str-homs-parts', priceSyp: 49500, quantity: 10, isAvailable: true, updatedAt: '2026-06-08T11:00:00Z' },
  { id: 'inv-11', productId: 'prod-battery-sol', storeId: 'str-homs-parts', priceSyp: 1460000, quantity: 2, isAvailable: true, updatedAt: '2026-06-08T11:15:00Z' }
];

const DEFAULT_REVIEWS: Review[] = [
  { id: 'rev-1', productId: 'prod-panadol', storeId: 'str-hamra-medical', userId: 'usr-customer1', userName: 'أحمد دمشقي', rating: 5, comment: 'سعر مناسب جداً وصيدلاني ودود للغاية ومتعاون.', createdAt: '2026-05-12T14:30:00Z' },
  { id: 'rev-2', productId: 'prod-brake-elantra', storeId: 'str-ismail-parts', userId: 'usr-customer1', userName: 'أحمد دمشقي', rating: 5, comment: 'الفحمات أصلية وممتازة كبحت السيارة بشكل فوري وأنصح الجميع بالشراء منهم.', createdAt: '2026-05-18T10:15:00Z' },
  { id: 'rev-3', productId: 'prod-iphone14-screen', storeId: 'str-ghassan-tech', userId: 'usr-customer1', userName: 'أحمد دمشقي', rating: 4, comment: 'الصيانة سريعة جداً استغرقت ساعة واحدة، السعر مرتفع قليلاً لكن الشاشة ممتازة.', createdAt: '2026-06-01T15:45:00Z' }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    userId: 'usr-customer2',
    titleAr: 'توثيق الحساب بنجاح',
    titleEn: 'Account verified successfully',
    messageAr: 'مرحباً بك في منصة وين؟ التفاعلية للبحث عن المنتجات السورية.',
    messageEn: 'Welcome to Wayn?, your smart platform for Syrian product searches.',
    isRead: false,
    type: 'general',
    createdAt: '2026-06-11T08:00:00Z'
  }
];

const DEFAULT_REQUESTS: ProductRequest[] = [
  {
    id: 'req-1',
    userId: 'usr-customer1',
    userName: 'أحمد دمشقي',
    itemNameAr: 'سماعات بلوتوث Anker Soundcore Life Q30',
    itemNameEn: 'Anker Soundcore Life Q30 Bluetooth Headphones',
    city: 'دمشق',
    description: 'بدي سماعات أنكر الأصلية مستعملة أو جديدة ومعها الكفالة والعلبة وبسعر معقول.',
    status: 'responded',
    createdAt: '2026-06-09T22:30:00Z',
    replies: [
      {
        id: 'reply-1',
        merchantId: 'usr-merchant3',
        merchantName: 'غسان للاتصالات',
        storeId: 'str-ghassan-tech',
        storeNameAr: 'غسان للاتصالات والصيانة الاحترافية',
        storeNameEn: 'Ghassan Telecom',
        priceSyp: 850000,
        notes: 'متوفرة لدينا جديدة كفالة سنة بالعلبة اللون الأسود. تفضل بزيارة فرع المزة.',
        isAvailable: true,
        createdAt: '2026-06-10T09:45:00Z'
      }
    ]
  },
  {
    id: 'req-2',
    userId: 'usr-customer2',
    userName: 'محمد المنجد',
    itemNameAr: 'حقنة ميثوتركسات طبية لعلاج المفاصل سويسرية',
    itemNameEn: 'Methotrexate Injection Swiss Brand',
    city: 'دمشق',
    description: 'عم دور على حقنة ميثوتركسات سويسرية لحالة مستعجلة، يرجى الرد لمن تتوفر لديه وشكراً.',
    status: 'pending',
    createdAt: '2026-06-11T06:00:00Z',
    replies: []
  }
];

export class FileDatabase {
  private data: DatabaseSchema;
  public syncPromise: Promise<void> | null = null;

  constructor() {
    this.data = this.load();
    this.syncPromise = this.syncWithFirebase();
  }

  async saveToFirebaseDoc(collectionName: string, docId: string, data: any) {
    if (!firebaseDb) return;
    try {
      await setDoc(doc(firebaseDb, collectionName, docId), data);
    } catch (e) {
      console.error(`Error saving document ${docId} to collection ${collectionName} in Firebase:`, e);
    }
  }

  async deleteFromFirebaseDoc(collectionName: string, docId: string) {
    if (!firebaseDb) return;
    try {
      await deleteDoc(doc(firebaseDb, collectionName, docId));
    } catch (e) {
      console.error(`Error deleting document ${docId} from collection ${collectionName} in Firebase:`, e);
    }
  }

  async seedFirebase() {
    if (!firebaseDb) return;
    try {
      console.log('Seeding collections to Firebase Firestore...');
      const batch = writeBatch(firebaseDb);

      this.data.users.forEach(u => {
        const ref = doc(firebaseDb, 'users', u.id);
        batch.set(ref, u);
      });

      this.data.stores.forEach(s => {
        const ref = doc(firebaseDb, 'stores', s.id);
        batch.set(ref, s);
      });

      this.data.categories.forEach(c => {
        const ref = doc(firebaseDb, 'categories', c.id);
        batch.set(ref, c);
      });

      this.data.products.forEach(p => {
        const ref = doc(firebaseDb, 'products', p.id);
        batch.set(ref, p);
      });

      this.data.inventory.forEach(i => {
        const ref = doc(firebaseDb, 'inventory', i.id);
        batch.set(ref, i);
      });

      this.data.reviews.forEach(r => {
        const ref = doc(firebaseDb, 'reviews', r.id);
        batch.set(ref, r);
      });

      this.data.notifications.forEach(n => {
        const ref = doc(firebaseDb, 'notifications', n.id);
        batch.set(ref, n);
      });

      this.data.requests.forEach(req => {
        const ref = doc(firebaseDb, 'requests', req.id);
        batch.set(ref, req);
      });

      Object.entries(this.data.favorites).forEach(([userId, productIds]) => {
        const ref = doc(firebaseDb, 'favorites', userId);
        batch.set(ref, { productIds });
      });

      this.data.searchLogs.forEach(l => {
        const id = l.id || 'log-' + Math.random().toString(36).substring(2);
        const ref = doc(firebaseDb, 'searchLogs', id);
        batch.set(ref, l);
      });

      await batch.commit();
      console.log('Seeding completed successfully!');
    } catch (e) {
      console.error('Failed to seed Firebase:', e);
    }
  }

  async syncWithFirebase() {
    if (!firebaseDb) return;
    console.log('Starting sync with Firebase Firestore...');
    try {
      const collectionsToLoad = [
        'users', 'stores', 'categories', 'products', 'inventory', 
        'reviews', 'notifications', 'requests', 'favorites', 'searchLogs'
      ];
      
      const results: any = {};
      let hasData = false;

      for (const colName of collectionsToLoad) {
        try {
          const querySnapshot = await getDocs(collection(firebaseDb, colName));
          const items: any[] = [];
          querySnapshot.forEach((doc) => {
            items.push({ id: doc.id, ...doc.data() });
          });
          results[colName] = items;
          if (items.length > 0) {
            hasData = true;
          }
        } catch (err) {
          console.error(`Error loading collection ${colName} from Firebase:`, err);
        }
      }

      if (!hasData) {
        console.log('Firebase Firestore is empty. Seeding initial data from local JSON...');
        await this.seedFirebase();
      } else {
        console.log('Found existing data in Firebase Firestore. Merging with local memory cache...');
        
        const favoritesRecord: { [userId: string]: string[] } = {};
        if (results.favorites) {
          results.favorites.forEach((favDoc: any) => {
            favoritesRecord[favDoc.id] = favDoc.productIds || [];
          });
        }

        this.data = {
          users: results.users || [],
          stores: results.stores || [],
          categories: results.categories || [],
          products: results.products || [],
          inventory: results.inventory || [],
          reviews: results.reviews || [],
          notifications: results.notifications || [],
          requests: results.requests || [],
          favorites: favoritesRecord,
          searchLogs: results.searchLogs || []
        };

        // Cache the newly loaded data locally
        try {
          fs.writeFileSync(TMP_DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
        } catch (_) {}
        try {
          fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
        } catch (_) {}
        console.log('Database synced from Firebase successfully.');
      }
    } catch (e) {
      console.error('Error syncing with Firebase Firestore:', e);
    }
  }

  private load(): DatabaseSchema {
    // 1. Try reading from writable /tmp/data.json first to recover latest state in active lambda session
    try {
      if (fs.existsSync(TMP_DB_FILE)) {
        const raw = fs.readFileSync(TMP_DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading database from /tmp/data.json:', e);
    }

    // 2. Try reading from project root data.json
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading database from project root data.json:', e);
    }

    // 3. Fallback to bundled data.json via direct fs read to be safe in ESM/cjs environments
    try {
      const p = path.join(process.cwd(), 'data.json');
      if (fs.existsSync(p)) {
        return JSON.parse(fs.readFileSync(p, 'utf-8'));
      }
    } catch (e) {
      console.error('Error loading data.json from process.cwd():', e);
    }

    // 4. Hardcoded ultimate fallback
    return {
      users: DEFAULT_USERS,
      stores: DEFAULT_STORES,
      categories: DEFAULT_CATEGORIES,
      products: DEFAULT_PRODUCTS,
      inventory: DEFAULT_INVENTORY,
      reviews: DEFAULT_REVIEWS,
      notifications: DEFAULT_NOTIFICATIONS,
      requests: DEFAULT_REQUESTS,
      favorites: {
        'usr-customer1': ['prod-panadol', 'prod-battery-sol']
      },
      searchLogs: []
    };
  }

  private save(dataToSave: DatabaseSchema) {
    this.data = dataToSave;

    // 1. Write to /tmp/data.json (guaranteed to be writable in Vercel lambda env)
    try {
      fs.writeFileSync(TMP_DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving database to /tmp/data.json:', e);
    }

    // 2. Attempt writing to project root data.json (local dev, might fail in read-only prod Vercel)
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (e) {
      // Quietly ignore since read-only is normal in serverless lambdas
    }
  }

  // --- GETTERS & MUTATORS ---

  getUsers(): User[] {
    return this.data.users;
  }

  addUser(user: User): void {
    this.data.users.push(user);
    this.save(this.data);
    this.saveToFirebaseDoc('users', user.id, user);
  }

  getStores(): Store[] {
    return this.data.stores;
  }

  addStore(store: Store): void {
    this.data.stores.push(store);
    this.save(this.data);
    this.saveToFirebaseDoc('stores', store.id, store);
  }

  updateStore(id: string, updated: Partial<Store>): void {
    this.data.stores = this.data.stores.map(s => s.id === id ? { ...s, ...updated } : s);
    this.save(this.data);
    const store = this.data.stores.find(s => s.id === id);
    if (store) {
      this.saveToFirebaseDoc('stores', id, store);
    }
  }

  getCategories(): Category[] {
    return this.data.categories;
  }

  getProducts(): Product[] {
    return this.data.products;
  }

  addProduct(product: Product): void {
    this.data.products.push(product);
    this.save(this.data);
    this.saveToFirebaseDoc('products', product.id, product);
  }

  updateProduct(id: string, updated: Partial<Product>): void {
    this.data.products = this.data.products.map(p => p.id === id ? { ...p, ...updated } : p);
    this.save(this.data);
    const product = this.data.products.find(p => p.id === id);
    if (product) {
      this.saveToFirebaseDoc('products', id, product);
    }
  }

  getInventory(): InventoryItem[] {
    return this.data.inventory;
  }

  addInventoryItem(item: InventoryItem): void {
    this.data.inventory.push(item);
    this.save(this.data);
    this.saveToFirebaseDoc('inventory', item.id, item);
  }

  updateInventoryItem(id: string, updated: Partial<InventoryItem>): void {
    this.data.inventory = this.data.inventory.map(i => i.id === id ? { ...i, ...updated, updatedAt: new Date().toISOString() } : i);
    this.save(this.data);
    const item = this.data.inventory.find(i => i.id === id);
    if (item) {
      this.saveToFirebaseDoc('inventory', id, item);
    }
  }

  deleteInventoryItem(id: string): void {
    this.data.inventory = this.data.inventory.filter(i => i.id !== id);
    this.save(this.data);
    this.deleteFromFirebaseDoc('inventory', id);
  }

  getReviews(): Review[] {
    return this.data.reviews;
  }

  addReview(review: Review): void {
    this.data.reviews.push(review);
    // Recalculate store ratings
    if (review.storeId) {
      const storeReviews = this.data.reviews.filter(r => r.storeId === review.storeId);
      const totalRating = storeReviews.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = storeReviews.length > 0 ? parseFloat((totalRating / storeReviews.length).toFixed(1)) : 5;
      this.updateStore(review.storeId, {
        rating: averageRating,
        reviewsCount: storeReviews.length
      });
    }
    this.save(this.data);
    this.saveToFirebaseDoc('reviews', review.id, review);
  }

  getNotifications(userId: string): Notification[] {
    return this.data.notifications.filter(n => n.userId === userId);
  }

  addNotification(n: Notification): void {
    this.data.notifications.unshift(n);
    this.save(this.data);
    this.saveToFirebaseDoc('notifications', n.id, n);
  }

  markNotificationRead(id: string): void {
    this.data.notifications = this.data.notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
    this.save(this.data);
    const n = this.data.notifications.find(notif => notif.id === id);
    if (n) {
      this.saveToFirebaseDoc('notifications', id, n);
    }
  }

  getProductRequests(): ProductRequest[] {
    return this.data.requests;
  }

  addProductRequest(req: ProductRequest): void {
    this.data.requests.unshift(req);
    this.save(this.data);
    this.saveToFirebaseDoc('requests', req.id, req);
  }

  addRequestReply(requestId: string, reply: ProductRequestReply): void {
    this.data.requests = this.data.requests.map(r => {
      if (r.id === requestId) {
        // notify user
        this.addNotification({
          id: 'notif-' + Math.random().toString(36).substring(2),
          userId: r.userId,
          titleAr: `رد على طلبك: ${r.itemNameAr}`,
          titleEn: `Reply to your request: ${r.itemNameEn}`,
          messageAr: `قام التاجر ${reply.merchantName} بالرد على طلبك وتوفير المنتج بسعر ${reply.priceSyp.toLocaleString()} ل.س`,
          messageEn: `Merchant ${reply.merchantName} replied with price ${reply.priceSyp.toLocaleString()} SYP`,
          isRead: false,
          type: 'request_reply',
          createdAt: new Date().toISOString()
        });

        return {
          ...r,
          status: 'responded',
          replies: [...r.replies, reply]
        };
      }
      return r;
    });
    this.save(this.data);
    const req = this.data.requests.find(r => r.id === requestId);
    if (req) {
      this.saveToFirebaseDoc('requests', requestId, req);
    }
  }

  getFavorites(userId: string): string[] {
    return this.data.favorites[userId] || [];
  }

  toggleFavorite(userId: string, productId: string): string[] {
    if (!this.data.favorites[userId]) {
      this.data.favorites[userId] = [];
    }

    const current = this.data.favorites[userId];
    if (current.includes(productId)) {
      this.data.favorites[userId] = current.filter(id => id !== productId);
    } else {
      this.data.favorites[userId].push(productId);
    }
    this.save(this.data);
    this.saveToFirebaseDoc('favorites', userId, { productIds: this.data.favorites[userId] });
    return this.data.favorites[userId];
  }

  addSearchLog(log: SearchLog): void {
    const id = log.id || 'log-' + Math.random().toString(36).substring(2);
    const logWithId = { ...log, id };
    this.data.searchLogs.unshift(logWithId);
    this.save(this.data);
    this.saveToFirebaseDoc('searchLogs', id, logWithId);
  }

  getSearchLogs(): SearchLog[] {
    return this.data.searchLogs;
  }
}

export const dbInstance = new FileDatabase();
