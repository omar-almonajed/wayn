import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { dbInstance } from './server_db';
import { User, Store, Product, InventoryItem, ProductRequest, Notification, Review } from './src/types';

dotenv.config();

// Lazy initialize Gemini client to avoid startup crash if key is missing/unconfigured.
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// Resilient wrapper with exponential backoff to handle transient Gemini API errors (e.g. 503 UNAVAILABLE, 429 rate limit)
async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 500,
  contextLabel = "Gemini API"
): Promise<T> {
  let lastError: any = null;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const errorMsg = String(error?.message || error || '');
      const statusCode = error?.status || error?.code || 0;
      const isTransient = statusCode === 503 || statusCode === 429 ||
                          errorMsg.includes('503') || errorMsg.includes('429') ||
                          errorMsg.toLowerCase().includes('unavailable') ||
                          errorMsg.toLowerCase().includes('rate limit') ||
                          errorMsg.toLowerCase().includes('high demand') ||
                          errorMsg.toLowerCase().includes('quota');
      
      if (isTransient && i < retries - 1) {
        console.warn(`[Transient ${contextLabel} Warning] Attempt ${i + 1}/${retries} failed: ${errorMsg}. Retrying in ${delayMs}ms...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
        delayMs *= 2;
      } else {
        throw error;
      }
    }
  }
  throw lastError;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Middleware to ensure Database is fully synced with Firebase Firestore on Serverless environments
app.use(async (req, res, next) => {
  // If we already have products loaded from the local cache/JSON file, we can respond
  // immediately to the user and let the Firebase sync run in the background.
  // This prevents gateway timeouts (504) on Vercel/serverless cold-starts.
  const hasLocalData = dbInstance && dbInstance.getProducts().length > 0;

  if (dbInstance && dbInstance.syncPromise && !hasLocalData) {
    try {
      console.log('Awaiting database sync with Firebase since local cache is empty...');
      await dbInstance.syncPromise;
    } catch (e) {
      console.error('Error awaiting db sync with Firebase:', e);
    }
  } else {
    // Sync in the background, don't block the request
    if (dbInstance && dbInstance.syncPromise) {
      dbInstance.syncPromise.catch(e => {
        console.error('Background Firebase sync failed:', e);
      });
    }
  }
  next();
});

// --- API ROUTES FIRST ---

// 1. Auth & Profiles
app.post('/api/auth/register', (req, res) => {
  const { email, password, username, fullName, role, phone } = req.body;
  
  if (!email || !username || !fullName) {
    return res.status(400).json({ error: 'الرجاء ملء جميع الحقول المطلوبة' });
  }

  const users = dbInstance.getUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'البريد الإلكتروني مسجل مسبقاً' });
  }

  const newUser: User = {
    id: 'usr-' + Math.random().toString(36).substring(2),
    email,
    username,
    fullName,
    role: (role as any) || 'customer',
    phone,
    createdAt: new Date().toISOString()
  };

  dbInstance.addUser(newUser);

  // If merchant registration, create an empty store profile automatically
  if (newUser.role === 'merchant') {
    const storeId = 'str-' + Math.random().toString(36).substring(2);
    dbInstance.addStore({
      id: storeId,
      merchantId: newUser.id,
      nameAr: `محل التجارة الخاص بـ ${newUser.fullName}`,
      nameEn: `${newUser.username}'s Marketplace`,
      cityAr: 'دمشق',
      cityEn: 'Damascus',
      neighborhoodAr: 'البحصة',
      neighborhoodEn: 'Al-Bahsa',
      addressAr: 'دمشق، البحصة التجاري، مبنى الياسمين',
      addressEn: 'Damascus, El Bahsa Commercial Center, Jasmine Tower',
      latitude: 33.5142,
      longitude: 36.2951,
      phone: newUser.phone || '+96311222333',
      rating: 5.0,
      reviewsCount: 0,
      isOpen: true,
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'
    });
  }

  res.json({ success: true, user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'البريد الالكتروني مطلوب' });
  }

  const users = dbInstance.getUsers();
  const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!found) {
    return res.status(404).json({ error: 'المستخدم غير موجود' });
  }

  res.json({ success: true, user: found });
});

// 2. Stores & Inventory Catalogue
app.get('/api/stores', (req, res) => {
  res.json(dbInstance.getStores());
});

app.get('/api/categories', (req, res) => {
  res.json(dbInstance.getCategories());
});

app.get('/api/products', (req, res) => {
  const products = dbInstance.getProducts();
  const inventory = dbInstance.getInventory();
  
  // Attach stock status/prices to products where available
  const detailedProducts = products.map(p => {
    const stocks = inventory.filter(i => i.productId === p.id);
    return {
      ...p,
      stocks: stocks.map(st => {
        const store = dbInstance.getStores().find(s => s.id === st.storeId);
        return {
          ...st,
          storeNameAr: store?.nameAr,
          storeCityAr: store?.cityAr,
          storeNeighborhoodAr: store?.neighborhoodAr
        };
      })
    };
  });
  res.json(detailedProducts);
});

// Add products & Manage Inventory (Merchant operations)
app.post('/api/merchant/inventory', (req, res) => {
  const { storeId, productObj, priceSyp, quantity, isAvailable } = req.body;
  if (!storeId || !productObj) {
    return res.status(400).json({ error: 'بيانات غير مكتملة' });
  }

  // Create or retrieve product
  let product: Product;
  const existingProducts = dbInstance.getProducts();
  const matched = existingProducts.find(p => p.nameAr.includes(productObj.nameAr) || (productObj.sku && p.sku === productObj.sku));
  
  if (matched) {
    product = matched;
  } else {
    product = {
      id: 'prod-' + Math.random().toString(36).substring(2),
      nameAr: productObj.nameAr,
      nameEn: productObj.nameEn || productObj.nameAr,
      descriptionAr: productObj.descriptionAr || '',
      descriptionEn: productObj.descriptionEn || '',
      categoryId: productObj.categoryId || 'cat-groceries',
      sku: productObj.sku || ('SKU-' + Math.random().toString(36).substring(2).toUpperCase()),
      image: productObj.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
      estimatedPriceSyp: Number(priceSyp)
    };
    dbInstance.addProduct(product);
  }

  // Add Inventory item
  const newInv: InventoryItem = {
    id: 'inv-' + Math.random().toString(36).substring(2),
    productId: product.id,
    storeId,
    priceSyp: Number(priceSyp),
    quantity: Number(quantity),
    isAvailable: isAvailable !== undefined ? isAvailable : true,
    updatedAt: new Date().toISOString()
  };

  dbInstance.addInventoryItem(newInv);
  res.json({ success: true, product, inventoryItem: newInv });
});

app.put('/api/merchant/inventory/:id', (req, res) => {
  const { id } = req.params;
  const { priceSyp, quantity, isAvailable } = req.body;
  
  dbInstance.updateInventoryItem(id, {
    priceSyp: priceSyp !== undefined ? Number(priceSyp) : undefined,
    quantity: quantity !== undefined ? Number(quantity) : undefined,
    isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : undefined
  });
  res.json({ success: true });
});

app.delete('/api/merchant/inventory/:id', (req, res) => {
  const { id } = req.params;
  dbInstance.deleteInventoryItem(id);
  res.json({ success: true });
});

app.put('/api/merchant/store/:id', (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  dbInstance.updateStore(id, updateData);
  res.json({ success: true });
});

// Admin management
app.get('/api/admin/overview', (req, res) => {
  const users = dbInstance.getUsers();
  const stores = dbInstance.getStores();
  const products = dbInstance.getProducts();
  const inventory = dbInstance.getInventory();
  const requests = dbInstance.getProductRequests();
  const logs = dbInstance.getSearchLogs();

  res.json({
    totalUsers: users.length,
    totalMerchants: users.filter(u => u.role === 'merchant').length,
    totalCustomers: users.filter(u => u.role === 'customer').length,
    totalStores: stores.length,
    totalProducts: products.length,
    totalRequests: requests.length,
    totalSearches: logs.length,
    stores,
    users
  });
});

app.put('/api/admin/users/:id/role', (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  
  // We can treat this as an update to database
  const target = dbInstance.getUsers().find(u => u.id === id);
  if (target) {
    target.role = role;
    res.json({ success: true, updatedUser: target });
  } else {
    res.status(404).json({ error: 'المستخدم غير موجود' });
  }
});

// 3. User Requests system
app.get('/api/requests', (req, res) => {
  res.json(dbInstance.getProductRequests());
});

app.post('/api/requests', (req, res) => {
  const { userId, userName, itemNameAr, itemNameEn, city, description } = req.body;
  if (!userId || !itemNameAr) {
    return res.status(400).json({ error: 'الرجاء توفير اسم المنتج والمدينة المطلوبة' });
  }

  const newRequest: ProductRequest = {
    id: 'req-' + Math.random().toString(36).substring(2),
    userId,
    userName,
    itemNameAr,
    itemNameEn: itemNameEn || itemNameAr,
    city: city || 'دمشق',
    description: description || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
    replies: []
  };

  dbInstance.addProductRequest(newRequest);
  res.json({ success: true, request: newRequest });
});

app.post('/api/requests/:id/reply', (req, res) => {
  const { id } = req.params;
  const { merchantId, merchantName, storeId, storeNameAr, storeNameEn, priceSyp, notes, isAvailable } = req.body;

  if (!merchantId || !storeId || !priceSyp) {
    return res.status(400).json({ error: 'بيانات الرد غير مكتملة' });
  }

  const reply = {
    id: 'reply-' + Math.random().toString(36).substring(2),
    merchantId,
    merchantName,
    storeId,
    storeNameAr,
    storeNameEn,
    priceSyp: Number(priceSyp),
    notes: notes || '',
    isAvailable: isAvailable !== undefined ? isAvailable : true,
    createdAt: new Date().toISOString()
  };

  dbInstance.addRequestReply(id, reply);
  res.json({ success: true });
});

// 4. Favorites & Notifications
app.get('/api/favorites/:userId', (req, res) => {
  const { userId } = req.params;
  res.json(dbInstance.getFavorites(userId));
});

app.post('/api/favorites/toggle', (req, res) => {
  const { userId, productId } = req.body;
  if (!userId || !productId) {
    return res.status(400).json({ error: 'userId and productId required' });
  }
  const updated = dbInstance.toggleFavorite(userId, productId);
  res.json({ success: true, favorites: updated });
});

app.get('/api/notifications/:userId', (req, res) => {
  const { userId } = req.params;
  res.json(dbInstance.getNotifications(userId));
});

app.post('/api/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  dbInstance.markNotificationRead(id);
  res.json({ success: true });
});

app.post('/api/reviews', (req, res) => {
  const { productId, storeId, userId, userName, rating, comment } = req.body;
  if (!userId || !rating || !comment) {
    return res.status(400).json({ error: 'بيانات التقييم غير مكتملة' });
  }

  const review: Review = {
    id: 'rev-' + Math.random().toString(36).substring(2),
    productId,
    storeId,
    userId,
    userName,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString()
  };

  dbInstance.addReview(review);
  res.json({ success: true, review });
});

// --- SMART AI FEATURES ---

// A. AI Dialect Parser & Search
app.post('/api/ai/search', async (req, res) => {
  const { query, userId } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }

  // Record key search
  dbInstance.addSearchLog({
    id: 'log-' + Math.random().toString(36).substring(2),
    query,
    userId,
    timestamp: new Date().toISOString(),
    resultsCount: 0
  });

  const ai = getGeminiClient();
  if (ai) {
    try {
      // Build dynamic Syrian Context Prompt
      const systemPrompt = `You are a Syrian market search dialect parser. You parse Syrian Arabic queries (Damascus, Aleppo, Coastal dialects) and extract precise search parameters in JSON format.
Your output must be strict JSON match this schema:
{
  "itemName": "The core product, service or medicine name in English or standard Arabic",
  "city": "Damascus or Aleppo or Homs or Lattakia or Hama or Tartus",
  "category": "medicines or spareparts or electronics or books or services or groceries",
  "priceLimit": number (or 0 if not mentioned),
  "isCheapest": boolean,
  "syrianDialectKeywords": ["dialect tokens like بدي, وين بلاقي, أرخص, تحت"]
}`;

      // Race Gemini API with a fast 1500ms timeout for lightning-quick responses
      const timeoutPromise = new Promise<null>((_, reject) => {
        setTimeout(() => reject(new Error('TIMEOUT')), 1500);
      });

      const response = await Promise.race([
        withRetry(
          () => ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: `Parse this Syrian search query: "${query}"`,
            config: {
              systemInstruction: systemPrompt,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  itemName: { type: Type.STRING },
                  city: { type: Type.STRING },
                  category: { type: Type.STRING },
                  priceLimit: { type: Type.NUMBER },
                  isCheapest: { type: Type.BOOLEAN },
                  syrianDialectKeywords: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            }
          }),
          3,
          200,
          "Gemini Search"
        ),
        timeoutPromise
      ]);

      if (response) {
        const parsedParameters = JSON.parse(response.text || '{}');
        
        // Perform lookup logic in database
        const filtered = performSmartProductLookup(parsedParameters);
        return res.json({
          success: true,
          method: 'Gemini AI Parser',
          aiExplanation: `تم تحليل طلبك ("${query}") بذكاء بالتعاون مع الذكاء الاصطناعي وجاري البحث عن ${parsedParameters.itemName || 'المنتجات'} في ${parsedParameters.city || 'جميع المحافظات'}.`,
          parameters: parsedParameters,
          results: filtered
        });
      }
    } catch (e: any) {
      if (e.message === 'TIMEOUT') {
        console.warn('Gemini Search timed out (>=1500ms). Invoking lightning local dialect parser fallback.');
      } else {
        console.warn('Gemini Search unavailable (gracefully falling back):', e);
      }
    }
  }

  // Fallback Rule-based engine (If Gemini key is empty, times out, or encounters transient failure)
  const fallbackParams = performFallbackDialectParsing(query);
  const matchedResults = performSmartProductLookup(fallbackParams);

  res.json({
    success: true,
    method: 'Local Dialect Rule Matcher',
    aiExplanation: `تم تحليل اللهجة المحلية سريعاً وبحثنا عن "${fallbackParams.itemName}" في ${fallbackParams.city || 'المدن السورية'}.`,
    parameters: fallbackParams,
    results: matchedResults
  });
});

// B. Smart Chatbot Assistant
app.post('/api/ai/chat', async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array is required' });
  }

  const latestText = messages[messages.length - 1]?.text || '';
  
  const ai = getGeminiClient();
  if (ai) {
    try {
      const systemInstruction = `You are "Wayn? AI Assistant (مساعد وين؟)", an expert local Syrian shopping, medicine, and price guide.
- Talk in a friendly, helpful Syrian Arabic dialect (لهجة شامية محببة أو حلبية خفيفة مع لغة فصحى مفهومة). Use warm phrases like "تكرم عيونك يا غالي", "أهلين بك يا طيب", "شلون فيني ساعدك؟".
- You have expert information regarding Damascus, Aleppo, Homs, Lattakia, and Hama marketplaces.
- Estimate prices in Syrian Pounds (ل.س) or USD. Make sure to clearly state that rates are approximate.
- Recommend visiting local stores such as "بقالة الشعلان", "صيدلية النور الحديثة", "غسان للاتصالات بالمزة".
- Avoid technical jargon, do not output JSON blocks directly to users unless asked. Speak like a real human guide. Keep replies concise and extremely courteous.`;

      // Build chat input
      const chatHistory = messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      // We pop the latest to send as model parameters or build chat context
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        history: chatHistory.slice(0, -1).map(h => ({
          role: h.role,
          parts: h.parts
        })),
        config: { systemInstruction }
      });

      const resContent = await withRetry(
        () => chat.sendMessage({ message: latestText }),
        3,
        500,
        "Gemini Chat"
      );
      return res.json({
        text: resContent.text,
        aiUsed: true
      });
    } catch (e) {
      console.warn('Gemini Chat unavailable (gracefully falling back):', e);
    }
  }

  // Beautiful Syrian Fallback responses
  const fallbackReply = generateFallbackChatReply(latestText);
  res.json({
    text: fallbackReply,
    aiUsed: false
  });
});

// C. MOCK Image/Voice Upload search
app.post('/api/ai/media-search', (req, res) => {
  const { fileType, blobName } = req.body;
  
  // High quality matching simulation
  let demoMatches: Product[] = [];
  let note = '';

  if (fileType === 'voice') {
    note = 'تم سماع نبرة صوتك باللهجة السورية: "عم دور على قطعه فرامل سيارة هيونداي بدمشق"';
    demoMatches = dbInstance.getProducts().filter(p => p.id === 'prod-brake-elantra');
  } else if (fileType === 'image') {
    note = 'تم مسح الصورة وفهم تفاصيلها: "علبة باندول إكسترا حمراء لعلاج الرأس والزكام"';
    demoMatches = dbInstance.getProducts().filter(p => p.id === 'prod-panadol');
  } else {
    note = 'تم الفحص بنجاح ولم يعثر على منتجات مطابقة تماماً.';
    demoMatches = dbInstance.getProducts().slice(0, 2);
  }

  // Attach stock status/prices to matched products
  const inventory = dbInstance.getInventory();
  const detailedProducts = demoMatches.map(p => {
    const stocks = inventory.filter(i => i.productId === p.id);
    return {
      ...p,
      stocks: stocks.map(st => {
        const store = dbInstance.getStores().find(s => s.id === st.storeId);
        return {
          ...st,
          storeNameAr: store?.nameAr,
          storeCityAr: store?.cityAr,
          storeNeighborhoodAr: store?.neighborhoodAr
        };
      })
    };
  });

  res.json({
    success: true,
    transcription: note,
    results: detailedProducts
  });
});

// --- AUXILIARY ALGORITHMS ---

function performSmartProductLookup(params: {
  itemName?: string;
  city?: string;
  category?: string;
  priceLimit?: number;
  isCheapest?: boolean;
}) {
  const products = dbInstance.getProducts();
  const stores = dbInstance.getStores();
  const inventory = dbInstance.getInventory();

  let matchedProducts = [...products];

  // 1. Filter by category if detected
  if (params.category && params.category !== 'groceries') {
    const term = params.category.toLowerCase();
    matchedProducts = matchedProducts.filter(p => p.categoryId.includes(term));
  }

  // 2. Score by word overlaps and exact match relevance for extremely accurate results
  if (params.itemName) {
    const rawTerm = params.itemName.trim();
    const queryTerm = rawTerm.toLowerCase();
    
    // Clean and split words, ignoring tiny non-specific tokens
    const queryWords = queryTerm
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'أإآ]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 1);

    const scoredProducts = matchedProducts.map(p => {
      let score = 0;
      const nameArLow = p.nameAr.toLowerCase();
      const nameEnLow = p.nameEn.toLowerCase();
      const descArLow = p.descriptionAr.toLowerCase();
      const descEnLow = p.descriptionEn.toLowerCase();

      // Giant boost for consecutive exact query matches
      if (nameArLow.includes(queryTerm) || nameEnLow.includes(queryTerm)) {
        score += 300;
      }

      // Overlap metrics for separate tokens
      queryWords.forEach(word => {
        let matchedWord = false;
        if (nameArLow.includes(word) || nameEnLow.includes(word)) {
          score += 60;
          matchedWord = true;
        }
        if (descArLow.includes(word) || descEnLow.includes(word)) {
          score += 15;
          matchedWord = true;
        }

        // Exact pattern match reward
        const regex = new RegExp(`\\b${word}\\b`, 'i');
        if (regex.test(nameArLow) || regex.test(nameEnLow)) {
          score += 25;
        }
      });

      return { product: p, score };
    });

    // Strip products with no positive matching score, and sort outputs by relevance rank
    matchedProducts = scoredProducts
      .filter(sp => sp.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(sp => sp.product);
  }

  // 3. Assemble detailed matches with stock information
  let finalResults = matchedProducts.map(p => {
    let stocks = inventory.filter(i => i.productId === p.id);
    
    // Filter stock by city if requested
    if (params.city) {
      stocks = stocks.filter(st => {
        const store = stores.find(s => s.id === st.storeId);
        return store?.cityAr.includes(params.city!) || store?.cityEn.toLowerCase().includes(params.city!.toLowerCase());
      });
    }

    // Filter by price limit
    if (params.priceLimit && params.priceLimit > 0) {
      stocks = stocks.filter(st => st.priceSyp <= params.priceLimit!);
    }

    // Sort stock if "cheapest" requested
    if (params.isCheapest) {
      stocks.sort((a, b) => a.priceSyp - b.priceSyp);
    }

    return {
      ...p,
      stocks: stocks.map(st => {
        const store = stores.find(s => s.id === st.storeId);
        return {
          ...st,
          storeNameAr: store?.nameAr,
          storeCityAr: store?.cityAr,
          storeNeighborhoodAr: store?.neighborhoodAr
        };
      })
    };
  });

  // Remove products with 0 matching stock in the target search
  finalResults = finalResults.filter(p => p.stocks.length > 0);

  // If no detailed inventory matched (due to city specific constraint), return raw product matches with general stocks
  if (finalResults.length === 0 && matchedProducts.length > 0) {
    return matchedProducts.map(p => {
      const stocks = inventory.filter(i => i.productId === p.id);
      return {
        ...p,
        stocks: stocks.map(st => {
          const store = stores.find(s => s.id === st.storeId);
          return {
            ...st,
            storeNameAr: store?.nameAr,
            storeCityAr: store?.cityAr,
            storeNeighborhoodAr: store?.neighborhoodAr
          };
        })
      };
    });
  }

  return finalResults;
}

function performFallbackDialectParsing(query: string) {
  const norm = query.toLowerCase();
  
  let city = '';
  if (norm.includes('دمشق') || norm.includes('شام')) city = 'دمشق';
  else if (norm.includes('حلب')) city = 'حلب';
  else if (norm.includes('حمص')) city = 'حمص';
  else if (norm.includes('لاذقية') || norm.includes('اللاذقية')) city = 'Lattakia';

  let category = '';
  let isCheapest = norm.includes('أرخص') || norm.includes('ارخص') || norm.includes('رخيص');

  // Mapped categories matching key items in database
  if (norm.includes('دواء') || norm.includes('بانادول') || norm.includes('باندول') || norm.includes('أوكمنتين') || norm.includes('التهاب') || norm.includes('ضغط')) {
    category = 'medicines';
  } else if (norm.includes('فرامل') || norm.includes('سيارة') || norm.includes('قطع') || norm.includes('غيار') || norm.includes('فلتر') || norm.includes('فحمات') || norm.includes('زيت')) {
    category = 'spareparts';
  } else if (norm.includes('شاشة') || norm.includes('ايفون') || norm.includes('آيفون') || norm.includes('لابتوب') || norm.includes('ديل') || norm.includes('جالكسي') || norm.includes('مستعمل') || norm.includes('آي')) {
    category = 'electronics';
  } else if (norm.includes('كتاب') || norm.includes('قانون') || norm.includes('قرطاسية')) {
    category = 'books';
  } else if (norm.includes('صيانة') || norm.includes('تنظيف') || norm.includes('تكييف') || norm.includes('مكيف')) {
    category = 'services';
  }

  // Advanced target term extraction: strips common Syrian prefixes and noises to preserve key query search terms
  let cleanItemName = query
    .replace(/(وين|بلاقي|بدي|دور|عم يدور|بدور|بتحصل|على|أرخص|ارخص|رخيص|أصلي|اصلي|في|بدمشق|بحلب|بحمص|بالشام|بالمزة|بالحمرا|بالموغانبو|السعر|شي|شو|موجود|متوفر|عندكم|عندكن|يا|شباب|لحالة|يرجى|الرد|تبيع|بكم|قديش|سعر)/g, '')
    .trim();

  return {
    itemName: cleanItemName || query,
    city,
    category,
    isCheapest,
    priceLimit: 0
  };
}

function generateFallbackChatReply(text: string): string {
  const norm = text.toLowerCase();
  if (norm.includes('مرحبا') || norm.includes('سلام') || norm.includes('أهلين') || norm.includes('اهلين')) {
    return 'تكرم عيونك يا غالي يا ميت أهلاً وسهلاً فيك بمنصة (وين؟) لتوفير وعرض المنتجات في سوريا. كيف فيني ساعدك اليوم؟ عم تدور على دواء معين أو لابتوب أو قطعة غيار؟';
  }
  if (norm.includes('دواء') || norm.includes('صيدلية')) {
    return 'أهلاً بك. متوفر لدينا تشكيلة واسعة من صيدليات دمشق (مثل صيدلية النور الحديثة في الحمرا) وحلب. يمكنك البحث عن "باندول" أو "كونكور" لرؤية الصيدليات المفتوحة والأسعار المقدرة بالليرة السورية.';
  }
  if (norm.includes('فرامل') || norm.includes('سيارة') || norm.includes('قطع')) {
    return 'أهلاً بك يا طيب. لقطع غيار السيارات الكورية، ننصحك بالاطلاع على "الشركة السورية لقطع الغيار" بحلب الموغانبو أو "محل الفداء" بحمص الإنشاءات. لديهم فحمات فرامل وفلاتر أصلية.';
  }
  if (norm.includes('لابتوب') || norm.includes('تلفون') || norm.includes('آيفون') || norm.includes('شاشة')) {
    return 'بالنسبة للإلكترونيات وصيانة الهواتف، يتوفر لدينا فني تركيب ممتاز لدى "غسان للاتصالات" بدمشق المزة. لديه صيانة شاشات آيفون ١٤ وأجهزة مستعملة Dell مكفولة بأسعار ممتازة.';
  }
  return 'تكرم، طلبك على راسي. يمكنك تجربة كتابة اسم المنتج في مربع البحث بالأعلى لمعرفة أقرب محل متوفر فيه، أو طرح طلبك في صفحة "طلبات المنتجات" لتصلك عروض فورية من التجار مباشرة!';
}

// --- VITE MIDDLEWARE SETUP ---

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
