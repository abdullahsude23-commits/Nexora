function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [lang, setLang] = useState('ar');
  const t = key => locales[lang] && locales[lang][key] ? locales[lang][key] : locales['ar'][key];
  const [currentView, setCurrentView] = useState('mainHub');
  const [showWelcomePromo, setShowWelcomePromo] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loginInput, setLoginInput] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regCountryCode, setRegCountryCode] = useState('963');
  const [registerData, setRegisterData] = useState({
    name: '',
    whatsapp: '',
    area: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [dialog, setDialog] = useState({
    isOpen: false,
    type: 'alert',
    message: '',
    onConfirm: null,
    inputType: 'password',
    inputPlaceholder: ''
  });
  const hashPassword = async password => {
    const msgBuffer = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };
  const seedCategories = [{
    id: 'CAT-001',
    name_ar: 'البرمجة والتطوير',
    name_en: 'Development',
    name_tr: 'Geliştirme',
    icon: 'Code',
    color: 'blue'
  }, {
    id: 'CAT-002',
    name_ar: 'تصميم وإبداع',
    name_en: 'Design & Creativity',
    name_tr: 'Tasarım ve Yaratıcılık',
    icon: 'PenTool',
    color: 'purple'
  }, {
    id: 'CAT-003',
    name_ar: 'تسويق رقمي',
    name_en: 'Digital Marketing',
    name_tr: 'Dijital Pazarlama',
    icon: 'Megaphone',
    color: 'cyan'
  }, {
    id: 'CAT-004',
    name_ar: 'شحن ألعاب',
    name_en: 'Game Top-up',
    name_tr: 'Oyun Yükleme',
    icon: 'ShoppingBag',
    color: 'orange'
  }, {
    id: 'CAT-005',
    name_ar: 'اشتراكات برامج',
    name_en: 'Software Subscriptions',
    name_tr: 'Yazılım Abonelikleri',
    icon: 'ShieldCheck',
    color: 'green'
  }, {
    id: 'CAT-006',
    name_ar: 'خدمات طلابية',
    name_en: 'Student Services',
    name_tr: 'Öğrenci Hizmetleri',
    icon: 'FileText',
    color: 'indigo'
  }, {
    id: 'CAT-013',
    name_ar: 'الجامعة الافتراضية السورية (SVU)',
    name_en: 'Syrian Virtual University (SVU)',
    name_tr: 'Suriye Sanal Üniversitesi (SVU)',
    icon: 'GraduationCap',
    color: 'purple'
  }, {
    id: 'CAT-007',
    name_ar: 'فواتير',
    name_en: 'Invoices',
    name_tr: 'Faturalar',
    icon: 'Activity',
    color: 'yellow'
  }, {
    id: 'CAT-008',
    name_ar: 'شبكة إنترنت',
    name_en: 'Internet Network',
    name_tr: 'İnternet Ağı',
    icon: 'Headphones',
    color: 'blue'
  }, {
    id: 'CAT-009',
    name_ar: 'خدمات سياحية',
    name_en: 'Tourism Services',
    name_tr: 'Turizm Hizmetleri',
    icon: 'Plane',
    color: 'cyan'
  }, {
    id: 'CAT-010',
    name_ar: 'بطاقات رقمية',
    name_en: 'Digital Cards',
    name_tr: 'Dijital Kartlar',
    icon: 'CreditCard',
    color: 'purple'
  }, {
    id: 'CAT-011',
    name_ar: 'تقنية عن بعد',
    name_en: 'Remote Tech',
    name_tr: 'Uzaktan Teknoloji',
    icon: 'Monitor',
    color: 'green'
  }, {
    id: 'CAT-012',
    name_ar: 'دورات تعليمية اونلاين',
    name_en: 'Online Courses',
    name_tr: 'Çevrimiçi Kurslar',
    icon: 'BookOpen',
    color: 'orange'
  }];
  const [catalog, setCatalog] = useState({
    items: seedCategories,
    version: 0,
    ready: false
  });
  const defaultCategories = catalog.items;
  const [allServices, setServices] = useState([]);
  const services = React.useMemo(() => currentView === 'adminDashboard' ? allServices : allServices.filter(s => categoryVisible(defaultCategories.find(c => c.id === s.categoryId), defaultCategories)), [allServices, currentView, defaultCategories]);
  useEffect(() => db.doc('categories/catalog').onSnapshot({
    includeMetadataChanges: true
  }, doc => {
    const data = doc.exists ? doc.data() : {
      items: seedCategories,
      version: 0
    };
    if (validTree(data.items) && Number.isInteger(data.version)) setCatalog({
      ...data,
      ready: !doc.metadata.fromCache
    });else setCatalog(p => ({
      ...p,
      ready: false
    }));
  }, () => setCatalog(p => ({
    ...p,
    ready: false
  }))), []);
  const catLabel = c => (c.parent ? (defaultCategories.find(p => p.id === c.parent) || {})['name_' + lang] + ' / ' : '') + c['name_' + lang];
  const [serviceReady, setServiceReady] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [isFetchingServices, setIsFetchingServices] = useState(true);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [discountInfo, setDiscountInfo] = useState({
    active: false,
    percent: 0
  });
  const [topupAmount, setTopupAmount] = useState('');
  const [receiptFile, setReceiptFile] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('electronic');
  const [electronicMethod, setElectronicMethod] = useState('');
  const [cashCenterName, setCashCenterName] = useState('');
  const [userTransactions, setUserTransactions] = useState([]);
  const [userRequests, setUserRequests] = useState([]);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminTasks, setAdminTasks] = useState([]);
  const [adminClients, setAdminClients] = useState([]);
  const [adminViewSection, setAdminViewSection] = useState('overview');
  const [adminOrderFilter, setAdminOrderFilter] = useState('all');
  const [newItem, setNewItem] = useState({
    name_ar: '',
    name_en: '',
    name_tr: '',
    desc_ar: '',
    desc_en: '',
    desc_tr: '',
    price: '',
    categoryId: 'CAT-001'
  });
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [activeLangTab, setActiveLangTab] = useState('ar');
  const [editingClient, setEditingClient] = useState(null);
  const [giftAmounts, setGiftAmounts] = useState({});
  const [adminClientsPage, setAdminClientsPage] = useState(1);
  const [adminOrdersPage, setAdminOrdersPage] = useState(1);
  const [adminServiceFilter, setAdminServiceFilter] = useState('all');
  useEffect(() => {
    if (!defaultCategories.some(c => c.id === newItem.categoryId) && defaultCategories.length) setNewItem(p => ({
      ...p,
      categoryId: defaultCategories[0].id
    }));
    if (adminServiceFilter !== 'all' && !defaultCategories.some(c => c.id === adminServiceFilter)) setAdminServiceFilter('all');
  }, [defaultCategories, newItem.categoryId, adminServiceFilter]);
  const [liveNotification, setLiveNotification] = useState(null);
  const [flashDeal, setFlashDeal] = useState(null);
  const [adminFlashDealInput, setAdminFlashDealInput] = useState({
    serviceId: '',
    discount: 50,
    hours: 24
  });
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [publicTestimonials, setPublicTestimonials] = useState([]);
  const [adminTestimonials, setAdminTestimonials] = useState([]);
  const [userReviewInput, setUserReviewInput] = useState('');
  const [hasSubmittedReview, setHasSubmittedReview] = useState(false);
  const [isCustomReqOpen, setIsCustomReqOpen] = useState(false);
  const [customReqDesc, setCustomReqDesc] = useState('');
  const [adminCustomPrice, setAdminCustomPrice] = useState({});
  const [isAuthReady, setIsAuthReady] = useState(false);
  const itemsPerPage = 10;
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState(15000);
  const [newExchangeRateInput, setNewExchangeRateInput] = useState('');
  const [bonusTiers, setBonusTiers] = useState([{
    threshold: 25,
    bonus: 5
  }, {
    threshold: 50,
    bonus: 10
  }, {
    threshold: 100,
    bonus: 25
  }]);
  const [newTier, setNewTier] = useState({
    threshold: '',
    bonus: ''
  });
  const previousTaskCount = useRef(0);
  const showAlert = message => setDialog({
    isOpen: true,
    type: 'alert',
    message,
    onConfirm: null
  });
  const showConfirm = (message, onConfirm) => setDialog({
    isOpen: true,
    type: 'confirm',
    message,
    onConfirm
  });
  const showPrompt = (message, onConfirm, inputType = 'password', inputPlaceholder = 'أدخل الرمز السري') => {
    setDialog({
      isOpen: true,
      type: 'prompt',
      message,
      onConfirm,
      inputType,
      inputPlaceholder
    });
  };
  const closeDialog = () => setDialog({
    isOpen: false,
    type: 'alert',
    message: '',
    onConfirm: null
  });
  const formatWhatsAppNumber = number => {
    if (!number) return '';
    let cleaned = number.toString().replace(/\D/g, '');
    if (cleaned.startsWith('00')) cleaned = cleaned.substring(2);
    if (cleaned.startsWith('0')) return '963' + cleaned.substring(1);
    if (cleaned.length === 9 && !cleaned.startsWith('963')) return '963' + cleaned;
    return cleaned;
  };
  const handleCopyText = text => {
    navigator.clipboard.writeText(text);
    setToastMessage(t('copied'));
    setTimeout(() => setToastMessage(''), 2000);
  };
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);
  const handleFileUpload = (e, setter) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      showAlert('الحد الأقصى 3 ميجابايت.');
      return;
    }
    setter(file);
  };
  useEffect(() => {
    let stop = () => {};
    localStorage.removeItem('nexoraSession');
    localStorage.removeItem('nexoraCart');
    let previousUser;
    const unsubscribe = auth.onAuthStateChanged(user => {
      const changed = previousUser !== user;
      previousUser = user;
      setIsAdmin(false);
      setIsAuthReady(false);
      setAdminTasks([]);
      setAdminClients([]);
      setAdminTestimonials([]);
      setEditingClient(null);
      setAdminCustomPrice({});
      setGiftAmounts({});
      previousTaskCount.current = 0;
      stop();
      setUserData(null);
      if (changed) setCart([]);
      setUserRequests([]);
      setUserTransactions([]);
      setHasSubmittedReview(false);
      const admin = !!user && user.uid === ADMIN_UID;
      if (user && !admin) {
        stop = db.collection('clientsV2').doc(user.uid).onSnapshot(d => {
          if (auth.currentUser && auth.currentUser.uid === user.uid) setUserData(d.exists ? d.data() : null);
        });
      }
      setIsAdmin(admin);
      setIsAuthReady(true);
    });
    return () => {
      stop();
      unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (services.length === 0 || currentView !== 'mainHub') return;
    const syrianCities = ['دمشق', 'حلب', 'حمص', 'اللاذقية', 'حماة', 'طرطوس', 'درعا', 'السويداء'];
    const randomNames = ['محمد', 'أحمد', 'عمر', 'سارة', 'ليلى', 'نور', 'يوسف', 'محمود', 'فاطمة', 'علي', 'رامي', 'رندة'];
    const actions = ['اشترى للتو', 'قام بطلب', 'حجز الآن'];
    const interval = setInterval(() => {
      if (Math.random() > 0.4) {
        const randomService = services[Math.floor(Math.random() * services.length)];
        const serviceName = randomService[`name_${lang}`] || randomService.name_ar;
        const randomCity = syrianCities[Math.floor(Math.random() * syrianCities.length)];
        const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];
        const randomAction = actions[Math.floor(Math.random() * actions.length)];
        setLiveNotification({
          id: Date.now(),
          message: `${randomName} من ${randomCity} ${randomAction}`,
          service: serviceName,
          time: 'الآن 🟢'
        });
        setTimeout(() => setLiveNotification(null), 6000);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [services, currentView, lang]);
  useEffect(() => {
    if (!sessionStorage.getItem('nexoraWelcomeShown')) {
      setShowWelcomePromo(true);
      sessionStorage.setItem('nexoraWelcomeShown', 'true');
    }
  }, []);
  useEffect(() => {
    if (!flashDeal || !flashDeal.active || flashDeal.endTime < Date.now()) {
      setTimeRemaining(null);
      return;
    }
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = flashDeal.endTime - now;
      if (diff <= 0) {
        setTimeRemaining(null);
        clearInterval(interval);
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60));
        const m = Math.floor(diff % (1000 * 60 * 60) / (1000 * 60));
        const s = Math.floor(diff % (1000 * 60) / 1000);
        setTimeRemaining({
          h,
          m,
          s
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [flashDeal]);
  useEffect(() => {
    if (!isAuthReady) return;
    const unsub = db.collection('testimonialsV2').where('status', '==', 'approved').onSnapshot(snap => {
      const tests = [];
      snap.forEach(doc => tests.push({
        id: doc.id,
        ...doc.data()
      }));
      tests.sort((a, b) => b.timestamp - a.timestamp);
      setPublicTestimonials(tests);
    });
    return () => unsub();
  }, [isAuthReady]);
  useEffect(() => {
    if (userData && userData.serialId && isAuthReady) {
      const unsub = db.collection('testimonialsV2').where('serialId', '==', userData.serialId).onSnapshot(snap => {
        setHasSubmittedReview(!snap.empty);
      });
      return () => unsub();
    }
  }, [userData, isAuthReady]);
  useEffect(() => {
    if (!isAuthReady) return;
    const unsubscribeGlobals = db.collection('settings').doc('storefront').onSnapshot(doc => {
      if (doc.exists) {
        const data = doc.data();
        if (data.exchangeRate) {
          setExchangeRate(data.exchangeRate);
          setNewExchangeRateInput(data.exchangeRate);
        }
        if (data.bonusTiers) {
          setBonusTiers(data.bonusTiers);
        }
        if (data.flashDeal) {
          setFlashDeal(data.flashDeal);
        }
      }
    }, error => console.error("Error loading settings", error));
    const unsubscribeServices = db.collection('services').onSnapshot({
      includeMetadataChanges: true
    }, snapshot => {
      setServiceReady(!snapshot.metadata.fromCache);
      const servs = [];
      snapshot.forEach(doc => servs.push({
        id: doc.id,
        ...doc.data()
      }));
      setServices(servs);
      setIsFetchingServices(false);
    });
    return () => {
      unsubscribeServices();
      unsubscribeGlobals();
    };
  }, [isAuthReady, isAdmin]);
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.includes('admin-gateway')) {
        setShowAdminLogin(true);
      } else if (hash.startsWith('#/cat-')) {
        const catId = hash.replace('#/cat-', '');
        const foundCat = defaultCategories.find(c => c.id === catId);
        if (categoryVisible(foundCat, defaultCategories)) {
          setActiveCategory(foundCat);
          setCurrentView('mainHub');
        } else {
          setCurrentView('mainHub');
          setActiveCategory(null);
        }
      } else if (hash === '#/login') {
        setCurrentView('login');
        setActiveCategory(null);
      } else if (hash === '#/register') {
        setCurrentView('register');
        setActiveCategory(null);
      } else if (hash === '#/about') {
        setCurrentView('about');
        setActiveCategory(null);
      } else if (hash === '#/terms') {
        setCurrentView('terms');
        setActiveCategory(null);
      } else if (hash === '#/wallet') {
        setCurrentView('wallet');
        setActiveCategory(null);
      } else if (hash === '#admin-dashboard') {
        setCurrentView(isAdmin ? 'adminDashboard' : 'mainHub');
        setShowAdminLogin(!isAdmin);
      } else {
        setCurrentView('mainHub');
        setActiveCategory(null);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [defaultCategories, isAuthReady, isAdmin]);
  useEffect(() => {
    if (isAdmin && !showAdminLogin && currentView === 'adminDashboard') {
      const unsubscribeOrders = db.collection('requestsV2').onSnapshot(snapshot => {
        const allTasks = [];
        snapshot.forEach(doc => allTasks.push({
          ...doc.data(),
          id: doc.id
        }));
        allTasks.sort((a, b) => b.timestamp - a.timestamp);
        if (previousTaskCount.current !== 0 && allTasks.length > previousTaskCount.current) {
          setToastMessage('🔔 تنبيه: تم استلام طلب جديد!');
          setTimeout(() => setToastMessage(''), 5000);
        }
        previousTaskCount.current = allTasks.length;
        setAdminTasks(allTasks);
      });
      const unsubscribeClients = db.collection('clientsV2').onSnapshot(snapshot => {
        const clients = [];
        snapshot.forEach(doc => clients.push({
          ...doc.data(),
          id: doc.id
        }));
        clients.sort((a, b) => b.timestamp - a.timestamp);
        setAdminClients(clients);
      });
      const unsubscribeTestimonials = db.collection('testimonialsV2').onSnapshot(snapshot => {
        const tests = [];
        snapshot.forEach(doc => tests.push({
          ...doc.data(),
          id: doc.id
        }));
        tests.sort((a, b) => b.timestamp - a.timestamp);
        setAdminTestimonials(tests);
      });
      return () => {
        unsubscribeOrders();
        unsubscribeClients();
        unsubscribeTestimonials();
      };
    }
  }, [currentView, showAdminLogin, isAdmin]);
  useEffect(() => {
    if (userData && userData.serialId) {
      const unsubscribeUserReqs = db.collection('requestsV2').where('serialId', '==', userData.serialId).onSnapshot(snapshot => {
        const reqs = [];
        snapshot.forEach(doc => reqs.push({
          ...doc.data(),
          id: doc.id
        }));
        reqs.sort((a, b) => b.timestamp - a.timestamp);
        setUserRequests(reqs);
      });
      const unsubscribeTrans = db.collection('transactionsV2').where('serialId', '==', userData.serialId).onSnapshot(snapshot => {
        const trans = [];
        snapshot.forEach(doc => trans.push({
          ...doc.data(),
          id: doc.id
        }));
        trans.sort((a, b) => b.timestamp - a.timestamp);
        setUserTransactions(trans);
      });
      return () => {
        unsubscribeUserReqs();
        unsubscribeTrans();
      };
    } else {
      setUserRequests([]);
      setUserTransactions([]);
    }
  }, [userData ? userData.serialId : null]);
  const changeView = (view, cat = null) => {
    setCategorySearchQuery('');
    if (cat) window.location.hash = `/cat-${cat.id}`;else if (view === 'mainHub') window.location.hash = '';else window.location.hash = `#/${view}`;
  };
  const formatPrice = usdAmount => {
    const val = parseFloat(usdAmount) || 0;
    if (currency === 'SYP') return (val * exchangeRate).toLocaleString('en-US') + ' ل.س';
    return '$' + val.toLocaleString('en-US', {
      maximumFractionDigits: 2
    });
  };
  const calculateBonus = amount => {
    const val = parseFloat(amount) || 0;
    const sortedTiers = [...bonusTiers].sort((a, b) => b.threshold - a.threshold);
    const matchingTier = sortedTiers.find(tier => val >= tier.threshold);
    return matchingTier ? parseFloat(matchingTier.bonus) : 0;
  };
  const generatePDFInvoice = raw => {
    if (!raw.id || typeof html2pdf !== 'function') return showAlert('تعذر إنشاء المستند. تحقق من رقم الطلب وتحميل مكتبة PDF.');
    const order = {
      ...raw
    };
    for (const k of ['id', 'serialId', 'dateString', 'clientName', 'status', 'details']) order[k] = String(raw[k] ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const element = document.createElement('div');
    const isAr = lang === 'ar';
    element.innerHTML = `
            <div style="font-family: 'Cairo', sans-serif; direction: ${isAr ? 'rtl' : 'ltr'}; padding: 30px; color: #333; background: #fff; width: 800px; max-width: 100%;">
               <div style="text-align: center; border-bottom: 3px solid #E58B5B; padding-bottom: 20px; margin-bottom: 30px;">
                  <h1 style="color: #93451F; font-size: 38px; margin: 0; font-weight: 900; letter-spacing: 2px;">NEXORA SYRIA</h1>
                  <p style="color: #666; font-size: 16px; margin-top: 5px;">فاتورة خدمات رقمية رسمية / Official Digital Service Invoice</p>
               </div>
               <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 15px;">
                  <tr>
                     <td style="padding: 10px; width: 50%;"><strong>رقم الفاتورة (Invoice ID):</strong><br> NX-INV-${order.id}</td>
                     <td style="padding: 10px; text-align: ${isAr ? 'left' : 'right'}; width: 50%;"><strong>تاريخ الإصدار (Date):</strong><br> ${order.dateString}</td>
                  </tr>
                  <tr>
                     <td style="padding: 10px; width: 50%;"><strong>اسم العميل (Client Name):</strong><br> ${order.clientName}</td>
                     <td style="padding: 10px; text-align: ${isAr ? 'left' : 'right'}; width: 50%; color: #10b981;"><strong>الحالة (Status):</strong><br> ${order.status}</td>
                  </tr>
               </table>
               <div style="background-color: #f8f9fa; padding: 25px; border-radius: 12px; border: 1px solid #e5e7eb;">
                  <h3 style="margin-top: 0; color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 15px; font-size: 18px;">تفاصيل الطلب / Order Details</h3>
                  <div style="white-space: pre-wrap; font-size: 15px; line-height: 1.8; color: #4b5563; margin-top: 15px;">${order.details}</div>
               </div>
               <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #E58B5B; text-align: ${isAr ? 'left' : 'right'};">
                  <h2 style="color: #E58B5B; margin: 0; font-size: 28px;">الإجمالي / Total: $${parseFloat(order.total || 0).toLocaleString('en-US', {
      maximumFractionDigits: 2
    })}</h2>
               </div>
               <div style="margin-top: 50px; text-align: center; color: #9ca3af; font-size: 13px;">
                  <p>نشكركم لثقتكم بخدماتنا - Thank you for trusting NEXORA SYRIA</p>
               </div>
            </div>
         `;
    const opt = {
      margin: 0,
      filename: `NX-INV-${order.id}.pdf`,
      image: {
        type: 'jpeg',
        quality: 0.98
      },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait'
      }
    };
    html2pdf().from(element).set(opt).save();
  };
  const handleExportData = () => {
    setLoading(true);
    setToastMessage('جاري تجميع البيانات وتجهيز الملف...');
    try {
      let csv = "\uFEFF";
      csv += "--- Clients ---\nID,Name,WhatsApp,Area,Balance(USD),Date\n";
      const safeCell = v => '"' + String(v ?? '').replace(/^\s*[=+@-]/, m => "'" + m).replaceAll('"', '""') + '"';
      adminClients.forEach(c => csv += `${safeCell(c.serialId)},${safeCell(c.name)},${safeCell(c.whatsapp)},${safeCell(c.area)},${safeCell(c.balance)},${safeCell(c.dateString)}\n`);
      csv += "\n--- Orders ---\nID,Client,Type,Total(USD),Status,Date\n";
      adminTasks.forEach(t => csv += `${safeCell(t.id)},${safeCell(t.clientName)},${safeCell(t.type)},${safeCell(t.total)},${safeCell(t.status)},${safeCell(t.dateString)}\n`);
      const blob = new Blob([csv], {
        type: 'text/csv;charset=utf-8;'
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `NEXORA_Report_${new Date().toLocaleDateString('en-GB')}.csv`;
      link.click();
      setToastMessage('تم طلب تنزيل تقرير العملاء والطلبات');
    } catch (e) {
      showAlert('حدث خطأ أثناء تصدير البيانات.');
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleFactoryReset = () => showAlert('إعادة الضبط الشامل معطلة لحماية السجلات');
  const openAccount = async (e, register) => {
    e.preventDefault();
    setLoading(true);
    try {
      const digits = register ? regCountryCode + registerData.whatsapp.replace(/\D/g, '').replace(/^0+/, '') : loginInput.replace(/\D/g, '');
      const phone = register ? digits : digits.startsWith('00') ? digits.slice(2) : digits.startsWith('0') ? '963' + digits.slice(1) : digits.length === 9 && !digits.startsWith('963') ? '963' + digits : digits;
      if (!/^[0-9]{8,15}$/.test(phone)) throw Error('phone');
      const mail = phone + '@nexora.sy',
        pass = register ? registerData.password : loginPassword;
      await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      let u;
      if (register) {
        try {
          u = (await auth.createUserWithEmailAndPassword(mail, pass)).user;
        } catch (err) {
          if (err.code !== 'auth/email-already-in-use') throw err;
          u = (await auth.signInWithEmailAndPassword(mail, pass)).user;
        }
      } else u = (await auth.signInWithEmailAndPassword(mail, pass)).user;
      const ref = db.collection('clientsV2').doc(u.uid),
        profile = await ref.get({
          source: 'server'
        });
      if (!profile.exists) {
        if (!register) {
          await auth.signOut();
          showAlert('للحسابات التجريبية السابقة، أكمل التسجيل برقمك وكلمة المرور السابقة لإنشاء ملف جديد برصيد صفر.');
          return;
        }
        await ref.set({
          uid: u.uid,
          serialId: u.uid,
          name: registerData.name.trim(),
          area: registerData.area.trim(),
          whatsapp: phone,
          balance: 0,
          timestamp: Date.now(),
          dateString: new Date().toLocaleDateString('ar-SA')
        });
      }
      setLoginPassword('');
      setRegisterData({
        name: '',
        area: '',
        whatsapp: '',
        password: ''
      });
      changeView('mainHub');
    } catch (err) {
      await auth.signOut();
      showAlert('تعذر الدخول. تحقق من الرقم وكلمة المرور والاتصال. استخدم كلمة مرور من ستة أحرف على الأقل.');
    } finally {
      setLoading(false);
    }
  };
  const handleRegister = e => openAccount(e, true);
  const handleLoginAction = e => openAccount(e, false);
  const logout = () => {
    showConfirm('هل أنت متأكد من تسجيل الخروج؟', async () => {
      await auth.signOut();
      void 0;
      setUserData(null);
      setCart([]);
      changeView('mainHub');
    });
  };
  const handleSubmitReview = async e => {
    e.preventDefault();
    if (!userReviewInput.trim()) return showAlert('يرجى كتابة رأيك أولاً قبل الإرسال.');
    setLoading(true);
    try {
      await db.collection('testimonialsV2').add({
        serialId: userData.serialId,
        clientName: userData.name,
        content: userReviewInput.trim(),
        rating: 5,
        status: 'pending',
        timestamp: Date.now(),
        dateString: new Date().toLocaleDateString('ar-SA')
      });
      setToastMessage('تم إرسال تقييمك بنجاح. شكراً لك! 🌟');
      setUserReviewInput('');
      setHasSubmittedReview(true);
    } catch (e) {
      showAlert('حدث خطأ أثناء الإرسال: ' + e.message);
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleTestimonialStatus = async (id, newStatus) => {
    try {
      await db.collection('testimonialsV2').doc(id).update({
        status: newStatus
      });
      setToastMessage('تم تحديث حالة التقييم بنجاح!');
      setTimeout(() => setToastMessage(''), 2000);
    } catch (e) {
      showAlert('حدث خطأ: ' + e.message);
    }
  };
  const handleSubmitCustomRequest = async e => {
    e.preventDefault();
    if (!customReqDesc.trim()) return showAlert('يرجى كتابة تفاصيل طلبك بدقة أولاً.');
    setLoading(true);
    try {
      await db.collection('requestsV2').add({
        serialId: userData.serialId,
        clientName: userData.name,
        clientWhatsapp: userData.whatsapp,
        type: 'طلب خدمة خاصة',
        details: customReqDesc.trim(),
        status: 'بانتظار التسعير 🕒',
        total: 0,
        fileUrl: null,
        timestamp: Date.now(),
        dateString: new Date().toLocaleDateString('ar-SA')
      });
      setToastMessage('تم إرسال طلبك الخاص بنجاح! الإدارة ستقوم بدراسته وتسعيره قريباً.');
      setIsCustomReqOpen(false);
      setCustomReqDesc('');
    } catch (e) {
      showAlert('حدث خطأ أثناء إرسال الطلب: ' + e.message);
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 4000);
  };
  const handleClientAcceptCustomPrice = async req => {
    try {
      await db.collection('requestsV2').doc(req.id).update({
        status: 'قيد المراجعة ⏳',
        acceptedTotal: req.total
      });
      showAlert('تمت الموافقة. يُخصم الرصيد عند اعتماد الإدارة.');
    } catch (e) {
      showAlert('تعذر تأكيد العرض. راجع السعر الحالي.');
    }
  };
  const handleAdminSetCustomPrice = async taskId => {
    const price = parseFloat(adminCustomPrice[taskId]);
    if (!price || price <= 0) return showAlert('يرجى إدخال سعر صحيح (بالدولار).');
    setLoading(true);
    try {
      await db.runTransaction(async tx => {
        const ref = db.collection('requestsV2').doc(taskId),
          doc = await tx.get(ref);
        if (doc.data().status !== 'بانتظار التسعير 🕒' || !Number.isFinite(price) || price !== money(price)) throw Error('تحقق من حالة الطلب والسعر');
        tx.update(ref, {
          total: price,
          status: 'بانتظار موافقة العميل ⏳',
          adminNote: `تمت دراسة طلبك وتسعيره بـ $${price}. يرجى الموافقة ليتم الخصم من محفظتك والبدء بالتنفيذ.`
        });
      });
      setToastMessage('تم إرسال السعر للعميل لانتظار موافقته!');
    } catch (e) {
      showAlert('حدث خطأ: ' + e.message);
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleTopUpRequest = async e => {
    e.preventDefault();
    if (!receiptFile && paymentMethod === 'electronic') return showAlert('أدخل رقم مرجع التحويل');
    if (paymentMethod === 'electronic' && !electronicMethod) return showAlert(t('selectElectronicMethod'));
    if (paymentMethod === 'cash' && !cashCenterName.trim()) return showAlert(t('enterCenterName'));
    if (!topupAmount || parseFloat(topupAmount) <= 0) return showAlert(t('enterAmount'));
    setLoading(true);
    try {
      let receiptUrl = null;
      if (paymentMethod === 'electronic' && !receiptFile.trim()) throw Error('أدخل مرجع التحويل');
      const baseAmt = parseFloat(topupAmount) || 0;
      const bonusAmt = calculateBonus(baseAmt);
      const finalTotal = money(baseAmt + bonusAmt);
      const methodText = paymentMethod === 'electronic' ? `تحويل إلكتروني (${electronicMethod === 'usdt' ? 'USDT TRC20' : 'شام كاش'})` : `دفع نقدي (المكتب/المركز: ${cashCenterName})`;
      let detailsTxt = `طلب شحن محفظة بقيمة ${baseAmt}$ عبر ${methodText}`;
      if (bonusAmt > 0) {
        detailsTxt += `\n🎁 قيمة المكافأة الممنوحة: ${bonusAmt}$`;
        detailsTxt += `\n💰 الإجمالي الذي سيضاف للرصيد: ${finalTotal}$`;
      }
      const reqData = {
        serialId: userData.serialId || 'غير-محدد',
        clientName: userData.name || 'عميل',
        clientWhatsapp: userData.whatsapp || '',
        clientArea: userData.area || '',
        type: 'شحن رصيد محفظة',
        details: detailsTxt + (paymentMethod === 'electronic' ? ' • مرجع التحويل ' + receiptFile.trim() : ''),
        total: finalTotal,
        baseAmount: baseAmt,
        bonusAmount: bonusAmt,
        fileUrl: null,
        reference: paymentMethod === 'electronic' ? receiptFile.trim() : '',
        status: 'قيد المراجعة ⏳',
        timestamp: Date.now(),
        dateString: new Date().toLocaleDateString('ar-SA')
      };
      await db.collection('requestsV2').add(reqData);
      setTopupAmount('');
      setReceiptFile(null);
      setElectronicMethod('');
      setCashCenterName('');
      setToastMessage('تم استلام طلب الشحن. سيتم إضافة المبلغ مع المكافأة فور تأكيده!');
    } catch (e) {
      showAlert('حدث خطأ: ' + e.message);
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 4000);
  };
  const handleAddToCart = item => {
    setCart(prev => [...prev, item]);
    const itemName = item[`name_${lang}`] || item.name_ar || item.name || 'خدمة';
    setToastMessage(`تمت إضافة "${itemName}" للسلة`);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleRequestService = item => {
    if (!userData) {
      showAlert('يجب تسجيل الدخول لطلب الخدمات.');
      changeView('login');
    } else {
      handleAddToCart(item);
    }
  };
  const money = n => Math.round(n * 100) / 100;
  const handleCheckoutFromWallet = async () => {
    if (!userData || !cart.length || loading) return;
    setLoading(true);
    try {
      const total = money(cart.reduce((a, x) => a + Number(x.price), 0));
      if (!catalog.ready || !serviceReady || total <= 0 || total > userData.balance || cart.length > 30 || cart.some(x => !services.some(s => s.id === x.id))) throw Error('راجع الرصيد والخدمات. الحد الأقصى 30 عنصراً.');
      await db.collection('requestsV2').add({
        serialId: userData.serialId,
        clientName: userData.name,
        clientWhatsapp: userData.whatsapp,
        type: 'طلب متجر وخدمات',
        details: cart.map(x => x.name_ar || x.name).join(' • '),
        lines: cart.map(x => ({
          id: x.id,
          deal: !!x.isFlashDeal
        })),
        total,
        status: 'قيد المراجعة ⏳',
        timestamp: Date.now(),
        dateString: new Date().toLocaleDateString('ar-SA')
      });
      setCart([]);
      setIsCartOpen(false);
      showAlert('تم إرسال الطلب. الخصم عند اعتماد الإدارة فقط.');
    } catch (err) {
      showAlert(err.message);
    } finally {
      setLoading(false);
    }
  };
  const handleAdminLogin = async e => {
    e.preventDefault();
    const email = e.target.elements.email.value.trim();
    setLoading(true);
    try {
      await auth.setPersistence(firebase.auth.Auth.Persistence.NONE);
      const credential = await auth.signInWithEmailAndPassword(email, adminPin);
      if (credential.user.uid !== ADMIN_UID) {
        await auth.signOut();
        throw Error('denied');
      }
      setUserData(null);
      setCart([]);
      setIsAdmin(true);
      setShowAdminLogin(false);
      window.location.hash = '#admin-dashboard';
    } catch (err) {
      window.alert('تعذر دخول الإدارة. تحقق من الحساب والصلاحيات.');
    } finally {
      setAdminPin('');
      setLoading(false);
    }
  };
  const handleUpdateClientData = async e => {
    e.preventDefault();
    if (!editingClient) return;
    setLoading(true);
    try {
      await db.collection('clientsV2').doc(editingClient.serialId).update({
        name: editingClient.name,
        area: editingClient.area
      });
      setToastMessage('تم تحديث بيانات العميل بنجاح!');
      setEditingClient(null);
    } catch (error) {
      showAlert('حدث خطأ أثناء تحديث العميل.');
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleDeleteClient = async clientId => {
    return showAlert('حذف الحساب معطل لحماية سجل العمليات');
    showConfirm('هل أنت متأكد من حذف هذا العميل نهائياً؟ سيتم مسح حسابه من قاعدة البيانات.', async () => {
      setLoading(true);
      try {
        await db.collection('clientsV2').doc(clientId).delete();
        setToastMessage('تم حذف العميل بنجاح!');
      } catch (error) {
        showAlert('حدث خطأ أثناء حذف العميل: ' + error.message);
      }
      setLoading(false);
      setTimeout(() => setToastMessage(''), 3000);
    });
  };
  const handleSendWelcomeGift = async client => {
    const amount = parseFloat(giftAmounts[client.serialId]) || 0;
    if (amount <= 0) return showAlert('يرجى إدخال مبلغ صحيح للهدية.');
    try {
      await db.runTransaction(async tx => {
        const ref = db.collection('clientsV2').doc(client.serialId),
          p = (await tx.get(ref)).data();
        if (p.welcomeGiftSent || !Number.isFinite(amount) || money(amount) !== amount) throw Error('تحقق من قيمة الهدية وعدم إرسالها مسبقاً');
        tx.update(ref, {
          welcomeGiftSent: true,
          balance: money(p.balance + amount)
        });
        tx.set(db.collection('transactionsV2').doc(), {
          serialId: p.serialId,
          type: 'إيداع 🟢',
          amount,
          desc: 'هدية ترحيبية',
          timestamp: Date.now(),
          dateString: new Date().toLocaleString('ar-SA')
        });
      });
      showAlert('أُضيفت الهدية');
    } catch (e) {
      showAlert(e.message);
    }
  };
  const handleStatusChange = async (task, status) => {
    const done = 'تم الحل / مكتمل ✅',
      progress = 'جاري التنفيذ 🚀',
      reject = 'مرفوض ❌',
      pending = 'قيد المراجعة ⏳';
    if (![done, progress, reject].includes(status)) return showAlert('استخدم إجراءات التسعير أو التنفيذ أو الرفض');
    try {
      let key = '',
        amount;
      if (task.type === 'شحن رصيد محفظة' && status === done) {
        amount = Number(prompt('تحقق من وصول الدفعة لصاحب الحساب ' + task.clientWhatsapp + ' وأدخل المبلغ المستلم بالدولار دون المكافأة'));
        const code = (prompt('أدخل معرّف العملية الفريد من سجل الدفع أو سند القبض') || '').normalize('NFKC').toUpperCase().replace(/\s/g, '');
        if (!code || amount !== task.baseAmount) throw Error('تحقق من المرجع والمبلغ');
        key = await hashPassword(code);
      }
      const note = prompt('تأكيد ' + status + ' للطلب ' + task.id + '؟ أضف ملاحظة اختيارية أو اضغط إلغاء');
      if (note === null) return;
      await db.runTransaction(async tx => {
        const ref = db.collection('requestsV2').doc(task.id),
          o = (await tx.get(ref)).data();
        if (o.status !== task.status || o.total !== task.total || [done, reject, status].includes(o.status)) throw Error('تغيرت حالة الطلب أو سعره');
        const patch = {
            status
          },
          client = db.collection('clientsV2').doc(o.serialId);
        if (note.trim()) patch.adminNote = note.trim();
        let delta = 0;
        if (status === reject) {
          if (o.paid) {
            delta = o.total;
            patch.paid = false;
            patch.refunded = true;
          }
        } else if (o.type === 'شحن رصيد محفظة') {
          if (status === done) {
            if (!key || amount !== o.baseAmount || amount <= 0 || money(amount) !== amount) throw Error('راجع مبلغ التحويل');
            const receipt = db.collection('paymentRefs').doc(key);
            if ((await tx.get(receipt)).exists) throw Error('سبق اعتماد هذا المرجع');
            const config = (await tx.get(db.collection('settings').doc('storefront'))).data() || {};
            const tier = (config.bonusTiers || [{
              threshold: 25,
              bonus: 5
            }, {
              threshold: 50,
              bonus: 10
            }, {
              threshold: 100,
              bonus: 25
            }]).slice().sort((a, b) => b.threshold - a.threshold).find(t => amount >= t.threshold);
            const bonus = tier ? Number(tier.bonus) : 0;
            delta = money(amount + bonus);
            if (delta !== o.total || bonus !== o.bonusAmount || bonus < 0) throw Error('المكافأة لا تطابق الإعدادات');
            patch.paymentKey = key;
          }
        } else if (!o.paid) {
          if (o.status !== pending || o.total <= 0 || money(o.total) !== o.total) throw Error('راجع السعر وموافقة العميل');
          if (o.type === 'طلب متجر وخدمات') {
            const cats = (await tx.get(db.collection('categories').doc('catalog'))).data()?.items || seedCategories;
            const deal = (await tx.get(db.collection('settings').doc('storefront'))).data()?.flashDeal;
            let sum = 0,
              names = [];
            for (const line of o.lines) {
              if (typeof line?.id !== 'string' || !line.id || line.id.includes('/')) throw Error('عنصر غير صالح');
              const item = (await tx.get(db.collection('services').doc(line.id))).data();
              if (!item || !categoryVisible(cats.find(c => c.id === item.categoryId), cats)) throw Error('خدمة غير متاحة');
              let price = Number(item.price);
              if (line.deal) {
                if (!deal?.active || deal.serviceId !== line.id || !(deal.endTime > Date.now())) throw Error('العرض غير متاح');
                price -= price * (deal.discount / 100);
              }
              if (!(price > 0)) throw Error('سعر غير صالح');
              sum += price;
              names.push(item.name_ar || item.name);
            }
            if (money(sum) !== o.total || names.join(' • ') !== o.details) throw Error('الخدمات أو الأسعار لا تطابق الكتالوج');
          } else if (o.type !== 'طلب خدمة خاصة' || o.acceptedTotal !== o.total) throw Error('بانتظار موافقة العميل');
          delta = -o.total;
          patch.paid = true;
        }
        if (delta) {
          const p = (await tx.get(client)).data(),
            balance = money(p.balance + delta);
          if (balance < 0 || !Number.isSafeInteger(Math.round(balance * 100))) throw Error('تحقق من الرصيد');
          if (patch.paymentKey) tx.set(db.collection('paymentRefs').doc(key), {
            order: task.id,
            amount
          });
          tx.update(client, {
            balance
          });
          tx.set(db.collection('transactionsV2').doc(), {
            serialId: o.serialId,
            type: delta < 0 ? 'خصم 🔴' : status === reject ? 'استرداد 🔵' : 'إيداع 🟢',
            amount: Math.abs(delta),
            desc: o.type + ' ' + task.id,
            timestamp: Date.now(),
            dateString: new Date().toLocaleString('ar-SA')
          });
        }
        tx.update(ref, patch);
      });
      showAlert('تم تحديث الطلب');
    } catch (e) {
      showAlert(e.message);
    }
  };
  const handleAddOrUpdateItem = async () => {
    if (!newItem.name_ar || !defaultCategories.some(c => c.id === newItem.categoryId)) return showAlert('يرجى إدخال الاسم باللغة العربية على الأقل');
    setLoading(true);
    try {
      const serviceData = {
        categoryId: newItem.categoryId,
        name_ar: newItem.name_ar,
        name_en: newItem.name_en || newItem.name_ar,
        name_tr: newItem.name_tr || newItem.name_ar,
        desc_ar: newItem.desc_ar,
        desc_en: newItem.desc_en || newItem.desc_ar,
        desc_tr: newItem.desc_tr || newItem.desc_ar,
        name: newItem.name_ar,
        desc: newItem.desc_ar,
        price: parseFloat(newItem.price) || 0,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      if (editingServiceId) {
        await db.collection('services').doc(editingServiceId).update(serviceData);
        setToastMessage('تم التحديث بنجاح!');
      } else {
        serviceData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await db.collection('services').add(serviceData);
        setToastMessage('تمت الإضافة بنجاح!');
      }
      setNewItem({
        name_ar: '',
        name_en: '',
        name_tr: '',
        desc_ar: '',
        desc_en: '',
        desc_tr: '',
        price: '',
        categoryId: 'CAT-001'
      });
      setEditingServiceId(null);
      setActiveLangTab('ar');
    } catch (e) {
      showAlert('حدث خطأ أثناء الحفظ.');
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleEditClick = srv => {
    setNewItem({
      name_ar: srv.name_ar || srv.name || '',
      name_en: srv.name_en || '',
      name_tr: srv.name_tr || '',
      desc_ar: srv.desc_ar || srv.desc || '',
      desc_en: srv.desc_en || '',
      desc_tr: srv.desc_tr || '',
      price: parseFloat(srv.price) || 0,
      categoryId: srv.categoryId
    });
    setEditingServiceId(srv.id);
    setActiveLangTab('ar');
    const target = document.getElementById('service-form');
    if (target) target.scrollIntoView({
      behavior: 'smooth'
    });
  };
  const handleDeleteItem = async id => {
    showConfirm('تأكيد الحذف نهائياً؟', async () => {
      setLoading(true);
      await db.collection('services').doc(id).delete();
      setToastMessage('تم الحذف بنجاح!');
      setLoading(false);
      setTimeout(() => setToastMessage(''), 3000);
    });
  };
  const handleUpdateExchangeRate = async () => {
    if (!newExchangeRateInput) return showAlert('يرجى إدخال سعر الصرف');
    setLoading(true);
    await db.collection('settings').doc('storefront').set({
      exchangeRate: parseFloat(newExchangeRateInput) || 15000
    }, {
      merge: true
    });
    setExchangeRate(parseFloat(newExchangeRateInput) || 15000);
    setToastMessage('تم تحديث سعر الصرف عالمياً!');
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleSaveBonusTiers = async () => {
    setLoading(true);
    await db.collection('settings').doc('storefront').set({
      bonusTiers: bonusTiers
    }, {
      merge: true
    });
    setToastMessage('تم تحديث عروض الشحن والمكافآت بنجاح!');
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleStartFlashDeal = async () => {
    if (!adminFlashDealInput.serviceId) return showAlert('يرجى اختيار خدمة لإطلاق العرض عليها.');
    if (!adminFlashDealInput.discount || adminFlashDealInput.discount <= 0) return showAlert('نسبة الخصم غير صحيحة.');
    setLoading(true);
    try {
      const endTime = Date.now() + parseFloat(adminFlashDealInput.hours) * 60 * 60 * 1000;
      await db.collection('settings').doc('storefront').set({
        flashDeal: {
          active: true,
          serviceId: adminFlashDealInput.serviceId,
          discount: parseFloat(adminFlashDealInput.discount),
          endTime: endTime
        }
      }, {
        merge: true
      });
      setToastMessage('⚡ تم إطلاق العرض الخاطف بنجاح!');
    } catch (e) {
      showAlert('حدث خطأ: ' + e.message);
    }
    setLoading(false);
    setTimeout(() => setToastMessage(''), 3000);
  };
  const handleStopFlashDeal = async () => {
    showConfirm('هل أنت متأكد من إيقاف العرض الحالي؟', async () => {
      setLoading(true);
      try {
        await db.collection('settings').doc('storefront').set({
          flashDeal: {
            active: false,
            serviceId: null,
            discount: 0,
            endTime: 0
          }
        }, {
          merge: true
        });
        setToastMessage('تم إيقاف العرض.');
      } catch (e) {
        showAlert('خطأ: ' + e.message);
      }
      setLoading(false);
      setTimeout(() => setToastMessage(''), 3000);
    });
  };
  const customStyles = `
        * { font-family: 'Cairo', sans-serif; }
        .tech-animated-bg {
           position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: -2;
           background-color: #071B22;
           background-image: 
             linear-gradient(rgba(229,139,91, 0.05) 1px, transparent 1px),
             linear-gradient(90deg, rgba(229,139,91, 0.05) 1px, transparent 1px);
           background-size: 50px 50px;
           animation: techGridMove 15s linear infinite;
        }
        @keyframes techGridMove { 0% { background-position: 0 0; } 100% { background-position: 50px 50px; } }
        .glowing-orb {
           position: fixed; top: 10%; right: 20%; width: 400px; height: 400px; border-radius: 50%;
           background: radial-gradient(circle, rgba(101,198,180, 0.1) 0%, transparent 70%);
           animation: floatOrb 10s ease-in-out infinite alternate; z-index: -1; pointer-events: none;
        }
        .glowing-orb-2 {
           position: fixed; bottom: 10%; left: 10%; width: 600px; height: 600px; border-radius: 50%;
           background: radial-gradient(circle, rgba(229,139,91, 0.05) 0%, transparent 70%);
           animation: floatOrb2 15s ease-in-out infinite alternate; z-index: -1; pointer-events: none;
        }
        @keyframes floatOrb { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(50px, 50px) scale(1.1); } }
        @keyframes floatOrb2 { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(-50px, -50px) scale(1.2); } }

        .glass-card { background: rgba(255, 255, 255, 0.03); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 24px; transition: all 0.3s ease; }
        .glass-card:hover { box-shadow: 0 0 25px rgba(229,139,91, 0.15); border-color: rgba(229,139,91, 0.3); transform: translateY(-3px); }
        .glass-input { background: rgba(0, 0, 0, 0.4); border: 1px solid rgba(255, 255, 255, 0.1); color: white; transition: all 0.3s; }
        .glass-input:focus { outline: none; border-color: #E58B5B; box-shadow: 0 0 15px rgba(229,139,91, 0.3); background: rgba(0, 0, 0, 0.6); }
        .btn-cyan { background: linear-gradient(135deg, #E58B5B, #C3764D); box-shadow: 0 0 15px rgba(229,139,91, 0.4); border: none; color: white; }
        .btn-cyan:hover { box-shadow: 0 0 25px rgba(229,139,91, 0.6); transform: scale(1.02); }
        .scrollbar-hide::-webkit-scrollbar { display: none; } .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        
        /* التحديث الجديد لشريط الإعلانات: حركة بطيئة ومستمرة وبدون فراغات */
        @keyframes tickerScrollSeamless { 
            0% { transform: translateX(0); } 
            100% { transform: translateX(-50%); } 
        }
        .ticker-animate { 
            display: flex; 
            width: max-content; 
            animation: tickerScrollSeamless 40s linear infinite; 
        }
        .ticker-animate:hover { animation-play-state: paused; }

        /* --- تأثيرات 2026: الإشعارات الحية وتوهج النيون الأرجواني --- */
        @keyframes slideInUpNeon {
            0% { transform: translateY(150%) scale(0.9); opacity: 0; }
            100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .live-notification-card {
            animation: slideInUpNeon 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            background: rgba(7, 27, 34, 0.85); /* Deep Blue Background */
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid rgba(101,198,180, 0.4); /* Neon Purple Border */
            box-shadow: 0 10px 30px rgba(101,198,180, 0.15), inset 0 0 15px rgba(101,198,180, 0.05);
        }
      `;
  const getIconComponent = (iconName, className) => {
    switch (iconName) {
      case 'Code':
        return React.createElement(CodeIcon, {
          className: className
        });
      case 'Headphones':
        return React.createElement(HeadphonesIcon, {
          className: className
        });
      case 'FileText':
        return React.createElement(FileTextIcon, {
          className: className
        });
      case 'PenTool':
        return React.createElement(PenToolIcon, {
          className: className
        });
      case 'Megaphone':
        return React.createElement(MegaphoneIcon, {
          className: className
        });
      case 'ShieldCheck':
        return React.createElement(ShieldCheckIcon, {
          className: className
        });
      case 'Activity':
        return React.createElement(ActivityIcon, {
          className: className
        });
      case 'Plane':
        return React.createElement(PlaneIcon, {
          className: className
        });
      case 'CreditCard':
        return React.createElement(CreditCardIcon, {
          className: className
        });
      case 'Monitor':
        return React.createElement(MonitorIcon, {
          className: className
        });
      case 'GraduationCap':
        return React.createElement("svg", {
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          className: className,
          "aria-hidden": "true"
        }, React.createElement("path", {
          d: "M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v7"
        }));
      case 'BookOpen':
        return React.createElement(BookOpenIcon, {
          className: className
        });
      default:
        return React.createElement(ShoppingBagIcon, {
          className: className
        });
    }
  };
  const getColorClasses = colorName => {
    const colors = {
      blue: 'text-[#E58B5B] bg-[#E58B5B]/10 border-[#E58B5B]/30 group-hover:border-[#E58B5B]',
      green: 'text-green-400 bg-green-500/10 border-green-500/30 group-hover:border-green-400',
      orange: 'text-orange-400 bg-orange-500/10 border-orange-500/30 group-hover:border-orange-400',
      purple: 'text-[#65C6B4] bg-[#65C6B4]/10 border-[#65C6B4]/30 group-hover:border-[#65C6B4]',
      cyan: 'text-[#E58B5B] bg-[#E58B5B]/10 border-[#E58B5B]/30 group-hover:border-[#E58B5B]',
      indigo: 'text-[#65C6B4] bg-[#65C6B4]/10 border-[#65C6B4]/30 group-hover:border-[#65C6B4]',
      yellow: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30 group-hover:border-yellow-400'
    };
    return colors[colorName] || colors.blue;
  };
  const renderWelcomePromo = () => {
    if (!showWelcomePromo) return null;
    return React.createElement("div", {
      className: "fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-[fadeIn_0.5s_ease-out]"
    }, React.createElement("div", {
      className: "glass-card w-full max-w-md p-8 text-center border-[#E58B5B]/50 shadow-[0_0_50px_rgba(229,139,91,0.3)] relative overflow-hidden"
    }, React.createElement("div", {
      className: "absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#E58B5B] to-[#65C6B4]"
    }), React.createElement("img", {
      src: LOGO_BASE64,
      alt: "Logo",
      className: "w-20 h-20 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(229,139,91,0.8)] animate-pulse"
    }), React.createElement("h2", {
      className: "text-3xl font-black text-white mb-4"
    }, t('promoTitle'), " ", React.createElement("span", {
      className: "text-[#E58B5B]"
    }, "NEXORA")), React.createElement("p", {
      className: "text-[#D6E2E2] font-semibold leading-relaxed mb-8 text-lg"
    }, t('promoMsg1'), React.createElement("br", null), t('promoMsg2')), React.createElement("button", {
      onClick: () => setShowWelcomePromo(false),
      className: "btn-cyan w-full py-4 rounded-xl text-lg font-bold shadow-lg"
    }, t('promoBtn'))));
  };
  const renderDialog = () => {
    if (!dialog.isOpen) return null;
    return React.createElement("div", {
      className: "fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
    }, React.createElement("div", {
      className: "glass-card w-full max-w-sm p-6 text-center border-[#E58B5B]/50 shadow-[0_0_30px_rgba(229,139,91,0.2)]"
    }, dialog.type === 'alert' || dialog.type === 'prompt' ? React.createElement(ActivityIcon, {
      className: "w-12 h-12 text-[#E58B5B] mx-auto mb-4"
    }) : React.createElement(ShieldCheckIcon, {
      className: "w-12 h-12 text-[#E58B5B] mx-auto mb-4"
    }), React.createElement("h3", {
      className: "text-lg font-bold mb-6 text-white leading-relaxed"
    }, dialog.message), dialog.type === 'prompt' && React.createElement("input", {
      type: dialog.inputType || 'password',
      id: "prompt-input-val",
      className: "glass-input w-full rounded-xl py-3 px-4 mb-6 text-center text-lg font-bold",
      placeholder: dialog.inputPlaceholder || 'أدخل الرمز السري'
    }), React.createElement("div", {
      className: "flex gap-3 justify-center"
    }, (dialog.type === 'confirm' || dialog.type === 'prompt') && React.createElement("button", {
      onClick: () => {
        const inputEl = document.getElementById('prompt-input-val');
        const val = dialog.type === 'prompt' ? inputEl ? inputEl.value : null : null;
        dialog.onConfirm(val);
        closeDialog();
      },
      className: "px-6 py-2 rounded-xl bg-[#E58B5B]/20 text-[#E58B5B] font-bold hover:bg-[#E58B5B]/30 transition-colors border border-[#E58B5B]/30"
    }, "\u062A\u0623\u0643\u064A\u062F"), React.createElement("button", {
      onClick: closeDialog,
      className: "px-6 py-2 rounded-xl border border-white/10 text-[#D6E2E2] hover:bg-white/5 transition-colors font-bold"
    }, dialog.type === 'alert' ? 'حسناً' : 'إلغاء'))));
  };
  const renderLogin = () => React.createElement("div", {
    className: "min-h-screen flex flex-col items-center justify-center p-4 relative z-10 animate-[fadeIn_0.5s_ease-out]"
  }, React.createElement("button", {
    onClick: () => changeView('mainHub'),
    className: `absolute top-6 ${lang === 'ar' ? 'right-6' : 'left-6'} text-[#B5C8CB] hover:text-white font-bold flex items-center gap-2`
  }, React.createElement(ArrowRightIcon, {
    className: `w-5 h-5 ${lang !== 'ar' && 'rotate-180'}`
  }), " ", t('backToPlat')), React.createElement("div", {
    className: "text-center mb-8 flex flex-col items-center justify-center select-none"
  }, React.createElement("img", {
    src: LOGO_BASE64,
    alt: "NEXORA Logo",
    className: "w-24 h-24 object-contain drop-shadow-[0_0_15px_rgba(229,139,91,0.6)] mb-4"
  }), React.createElement("h1", {
    className: "text-5xl font-black tracking-widest mb-2"
  }, React.createElement("span", {
    className: "text-white"
  }, "NEXORA"), " ", React.createElement("span", {
    className: "text-[#E58B5B]"
  }, "SYRIA"))), React.createElement("div", {
    className: "glass-card w-full max-w-md p-8 border-[#E58B5B]/20"
  }, React.createElement("h2", {
    className: "text-2xl font-bold text-white mb-6 flex items-center gap-2"
  }, React.createElement(LockIcon, {
    className: "w-6 h-6 text-[#E58B5B]"
  }), " ", t('loginTitle')), React.createElement("form", {
    onSubmit: handleLoginAction,
    className: "space-y-4"
  }, React.createElement("div", {
    className: "relative"
  }, React.createElement(UserIcon, {
    className: `absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-[#9AB2B6]`
  }), React.createElement("input", {
    required: true,
    type: "text",
    placeholder: t('phoneNum'),
    className: `glass-input w-full rounded-xl py-3 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-sm font-bold`,
    value: loginInput,
    onChange: e => setLoginInput(e.target.value)
  })), React.createElement("div", {
    className: "relative"
  }, React.createElement(LockIcon, {
    className: `absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-[#9AB2B6]`
  }), React.createElement("input", {
    required: true,
    type: "password",
    placeholder: t('pass'),
    className: `glass-input w-full rounded-xl py-3 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-sm font-bold`,
    value: loginPassword,
    onChange: e => setLoginPassword(e.target.value)
  })), React.createElement("div", {
    className: "flex justify-end mt-1"
  }, React.createElement("button", {
    type: "button",
    onClick: () => showAlert('لاستعادة حسابك، يرجى التواصل مع إدارة المنصة وطلب "تصفير الأمان". بعد ذلك ستتمكن من عمل "إنشاء حساب جديد" بنفس رقمك وسيتم استعادة رصيدك وطلباتك تلقائياً.'),
    className: "text-[#E58B5B] text-xs font-bold hover:underline transition-colors"
  }, "\u0646\u0633\u064A\u062A \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631\u061F")), React.createElement("button", {
    type: "submit",
    disabled: loading,
    className: "btn-cyan w-full rounded-xl py-3 text-lg font-bold flex justify-center items-center mt-6"
  }, loading ? t('verifying') : t('loginBtn'))), React.createElement("div", {
    className: "mt-8 text-center border-t border-white/10 pt-4"
  }, React.createElement("p", {
    className: "text-[#B5C8CB] text-sm"
  }, t('noAccount'), " ", React.createElement("button", {
    onClick: () => changeView('register'),
    className: "text-[#E58B5B] font-bold hover:underline"
  }, t('createAcc'))))));
  const renderRegister = () => React.createElement("div", {
    className: "min-h-screen flex flex-col items-center justify-center p-4 relative z-10 animate-[fadeIn_0.5s_ease-out]"
  }, React.createElement("button", {
    onClick: () => changeView('mainHub'),
    className: `absolute top-6 ${lang === 'ar' ? 'right-6' : 'left-6'} text-[#B5C8CB] hover:text-white font-bold flex items-center gap-2`
  }, React.createElement(ArrowRightIcon, {
    className: `w-5 h-5 ${lang !== 'ar' && 'rotate-180'}`
  }), " ", t('backToPlat')), React.createElement("div", {
    className: "text-center mb-8 flex flex-col items-center select-none"
  }, React.createElement("img", {
    src: LOGO_BASE64,
    alt: "NEXORA Logo",
    className: "w-16 h-16 object-contain drop-shadow-[0_0_10px_rgba(229,139,91,0.6)] mb-2"
  }), React.createElement("h1", {
    className: "text-4xl font-black tracking-widest mb-2"
  }, React.createElement("span", {
    className: "text-white"
  }, "NEXORA"), " ", React.createElement("span", {
    className: "text-[#E58B5B]"
  }, "SYRIA"))), React.createElement("div", {
    className: "glass-card w-full max-w-md p-8 border-[#E58B5B]/20"
  }, React.createElement("h2", {
    className: "text-2xl font-bold text-white mb-6 flex items-center gap-2"
  }, React.createElement(UserIcon, {
    className: "w-6 h-6 text-[#E58B5B]"
  }), " ", t('createAcc')), React.createElement("form", {
    onSubmit: handleRegister,
    className: "space-y-4"
  }, React.createElement("div", {
    className: "relative"
  }, React.createElement(UserIcon, {
    className: `absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-[#9AB2B6]`
  }), React.createElement("input", {
    required: true,
    type: "text",
    placeholder: t('fullName'),
    className: `glass-input w-full rounded-xl py-3 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-sm font-bold`,
    value: registerData.name,
    onChange: e => setRegisterData({
      ...registerData,
      name: e.target.value
    })
  })), React.createElement("div", {
    className: "flex gap-2 relative"
  }, React.createElement("select", {
    className: `glass-input rounded-xl py-3 px-2 text-sm font-bold w-28 text-center`,
    value: regCountryCode,
    onChange: e => setRegCountryCode(e.target.value),
    dir: "ltr"
  }, React.createElement("option", {
    value: "963"
  }, "+963 \uD83C\uDDF8\uD83C\uDDFE"), React.createElement("option", {
    value: "971"
  }, "+971 \uD83C\uDDE6\uD83C\uDDEA"), React.createElement("option", {
    value: "966"
  }, "+966 \uD83C\uDDF8\uD83C\uDDE6"), React.createElement("option", {
    value: "962"
  }, "+962 \uD83C\uDDEF\uD83C\uDDF4"), React.createElement("option", {
    value: "961"
  }, "+961 \uD83C\uDDF1\uD83C\uDDE7"), React.createElement("option", {
    value: "964"
  }, "+964 \uD83C\uDDEE\uD83C\uDDF6"), React.createElement("option", {
    value: "965"
  }, "+965 \uD83C\uDDF0\uD83C\uDDFC"), React.createElement("option", {
    value: "974"
  }, "+974 \uD83C\uDDF6\uD83C\uDDE6"), React.createElement("option", {
    value: "968"
  }, "+968 \uD83C\uDDF4\uD83C\uDDF2"), React.createElement("option", {
    value: "973"
  }, "+973 \uD83C\uDDE7\uD83C\uDDED"), React.createElement("option", {
    value: "20"
  }, "+20 \uD83C\uDDEA\uD83C\uDDEC"), React.createElement("option", {
    value: "90"
  }, "+90 \uD83C\uDDF9\uD83C\uDDF7")), React.createElement("div", {
    className: "relative flex-1"
  }, React.createElement(PhoneIcon, {
    className: `absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-4 w-4 h-4 text-[#9AB2B6]`
  }), React.createElement("input", {
    required: true,
    type: "tel",
    placeholder: "\u0631\u0642\u0645\u0643 \u0628\u062F\u0648\u0646 \u0635\u0641\u0631",
    className: `glass-input w-full rounded-xl py-3 ${lang === 'ar' ? 'pr-9 pl-3' : 'pl-9 pr-3'} text-sm font-bold`,
    value: registerData.whatsapp,
    onChange: e => setRegisterData({
      ...registerData,
      whatsapp: e.target.value
    }),
    dir: "ltr"
  }))), React.createElement("div", {
    className: "relative"
  }, React.createElement(MapPinIcon, {
    className: `absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-[#9AB2B6]`
  }), React.createElement("input", {
    required: true,
    type: "text",
    placeholder: t('area'),
    className: `glass-input w-full rounded-xl py-3 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-sm font-bold`,
    value: registerData.area,
    onChange: e => setRegisterData({
      ...registerData,
      area: e.target.value
    })
  })), React.createElement("div", {
    className: "relative"
  }, React.createElement(LockIcon, {
    className: `absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-[#9AB2B6]`
  }), React.createElement("input", {
    required: true,
    type: "password",
    placeholder: t('choosePass'),
    className: `glass-input w-full rounded-xl py-3 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-sm font-bold`,
    value: registerData.password,
    onChange: e => setRegisterData({
      ...registerData,
      password: e.target.value
    })
  })), React.createElement("button", {
    type: "submit",
    disabled: loading,
    className: "btn-cyan w-full rounded-xl py-3 text-lg font-bold mt-6"
  }, t('regBtn'))), React.createElement("div", {
    className: "mt-6 text-center border-t border-white/10 pt-4"
  }, React.createElement("p", {
    className: "text-[#B5C8CB] text-sm"
  }, t('haveAcc'), " ", React.createElement("button", {
    onClick: () => changeView('login'),
    className: "text-[#E58B5B] font-bold hover:underline"
  }, t('loginHere'))))));
  const renderAbout = () => React.createElement("div", {
    className: "min-h-screen max-w-4xl mx-auto p-4 md:p-8 pt-12 relative z-10 animate-[fadeIn_0.3s_ease-out]"
  }, React.createElement("button", {
    onClick: () => changeView('mainHub'),
    className: `mb-8 flex items-center gap-2 text-[#B5C8CB] hover:text-white font-bold transition-colors`
  }, React.createElement(ArrowRightIcon, {
    className: `w-5 h-5 ${lang !== 'ar' && 'rotate-180'}`
  }), " ", t('backToPlat')), React.createElement("div", {
    className: "glass-card p-10 border-t-4 border-t-[#E58B5B]"
  }, React.createElement("div", {
    className: "flex justify-center mb-8"
  }, React.createElement("div", {
    className: "p-5 rounded-3xl bg-[#E58B5B]/10 border border-[#E58B5B]/30 shadow-[0_0_30px_rgba(229,139,91,0.2)]"
  }, React.createElement(InfoIcon, {
    className: "w-16 h-16 text-[#E58B5B]"
  }))), React.createElement("h1", {
    className: "text-4xl font-black text-center text-white mb-6"
  }, t('aboutTitle')), React.createElement("div", {
    className: "space-y-6 text-[#D6E2E2] font-semibold leading-loose text-lg text-center"
  }, React.createElement("p", null, t('aboutDesc1')), React.createElement("p", null, t('aboutDesc2'))), React.createElement("div", {
    className: "mt-16 pt-10 border-t border-white/10"
  }, React.createElement("h3", {
    className: "text-2xl font-black text-center text-white mb-8"
  }, t('contactUs')), React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-3 gap-6"
  }, React.createElement("a", {
    href: "https://wa.me/963988893928",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "glass-card p-6 flex flex-col items-center justify-center text-center group hover:bg-green-500/10 border-white/5 hover:border-green-500/30 transition-all"
  }, React.createElement("div", {
    className: "w-16 h-16 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(34,197,94,0.3)]"
  }, React.createElement(WhatsAppIcon, {
    className: "w-8 h-8"
  })), React.createElement("h4", {
    className: "font-bold text-white text-lg mb-1"
  }, t('whatsappTitle')), React.createElement("p", {
    className: "text-sm text-[#B5C8CB]"
  }, t('supportMsg'))), React.createElement("a", {
    href: "https://www.instagram.com/nexora233?igsh=MTdsOXQ2d2tvaXh3MA==",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "glass-card p-6 flex flex-col items-center justify-center text-center group hover:bg-[#65C6B4]/10 border-white/5 hover:border-[#65C6B4]/30 transition-all"
  }, React.createElement("div", {
    className: "w-16 h-16 rounded-full bg-[#65C6B4]/20 text-[#65C6B4] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(236,72,153,0.3)]"
  }, React.createElement(InstagramIcon, {
    className: "w-8 h-8"
  })), React.createElement("h4", {
    className: "font-bold text-white text-lg mb-1"
  }, t('instaTitle')), React.createElement("p", {
    className: "text-sm text-[#B5C8CB]"
  }, t('followMsg'))), React.createElement("a", {
    href: "https://www.facebook.com/share/18NVL9PX3Q/",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "glass-card p-6 flex flex-col items-center justify-center text-center group hover:bg-[#E58B5B]/10 border-white/5 hover:border-[#E58B5B]/30 transition-all"
  }, React.createElement("div", {
    className: "w-16 h-16 rounded-full bg-[#E58B5B]/20 text-[#E58B5B] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(229,139,91,0.3)]"
  }, React.createElement(FacebookIcon, {
    className: "w-8 h-8"
  })), React.createElement("h4", {
    className: "font-bold text-white text-lg mb-1"
  }, t('fbTitle')), React.createElement("p", {
    className: "text-sm text-[#B5C8CB]"
  }, t('communityMsg')))))));
  const renderTerms = () => React.createElement("div", {
    className: "min-h-screen max-w-4xl mx-auto p-4 md:p-8 pt-12 relative z-10 animate-[fadeIn_0.3s_ease-out]"
  }, React.createElement("button", {
    onClick: () => changeView('mainHub'),
    className: `mb-8 flex items-center gap-2 text-[#B5C8CB] hover:text-white font-bold transition-colors`
  }, React.createElement(ArrowRightIcon, {
    className: `w-5 h-5 ${lang !== 'ar' && 'rotate-180'}`
  }), " ", t('backToPlat')), React.createElement("div", {
    className: "glass-card p-10 border-t-4 border-t-purple-500"
  }, React.createElement("div", {
    className: "flex items-center gap-4 mb-8 pb-4 border-b border-white/10"
  }, React.createElement(FileTextIcon, {
    className: "w-10 h-10 text-[#65C6B4]"
  }), React.createElement("h1", {
    className: "text-3xl font-black text-white"
  }, t('termsTitle'))), React.createElement("div", {
    className: "space-y-6 text-[#D6E2E2] font-semibold leading-relaxed"
  }, React.createElement("div", null, React.createElement("h3", {
    className: "text-xl font-bold text-[#65C6B4] mb-2"
  }, "1. ", t('t1')), React.createElement("p", null, t('t1d'))), React.createElement("div", null, React.createElement("h3", {
    className: "text-xl font-bold text-[#65C6B4] mb-2"
  }, "2. ", t('t2')), React.createElement("p", null, t('t2d'))), React.createElement("div", null, React.createElement("h3", {
    className: "text-xl font-bold text-[#65C6B4] mb-2"
  }, "3. ", t('t3')), React.createElement("p", null, t('t3d'))))));
  const renderWallet = () => {
    if (!userData) return renderLogin();
    const currentBonus = calculateBonus(topupAmount);
    const expectedTotal = parseFloat(topupAmount || 0) + currentBonus;
    return React.createElement("div", {
      className: "min-h-screen max-w-6xl mx-auto p-4 md:p-8 pt-12 relative z-10 animate-[fadeIn_0.3s_ease-out]"
    }, React.createElement("button", {
      onClick: () => changeView('mainHub'),
      className: `mb-8 flex items-center gap-2 text-[#B5C8CB] hover:text-white font-bold transition-colors`
    }, React.createElement(ArrowRightIcon, {
      className: `w-5 h-5 ${lang !== 'ar' && 'rotate-180'}`
    }), " ", t('backToPlat')), React.createElement("h2", {
      className: "text-4xl font-black text-white mb-8 border-b border-white/10 pb-4 flex items-center gap-3"
    }, React.createElement(WalletIcon, {
      className: "text-emerald-400 w-10 h-10"
    }), " ", t('wallet')), React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-2 gap-8"
    }, React.createElement("div", {
      className: "space-y-8"
    }, React.createElement("div", {
      className: "glass-card p-8 bg-gradient-to-br from-emerald-900/40 to-transparent border-emerald-500/50 shadow-[0_0_40px_rgba(16,185,129,0.15)] relative overflow-hidden"
    }, React.createElement("div", {
      className: "absolute top-0 left-0 w-full h-1 bg-emerald-500"
    }), React.createElement("p", {
      className: "text-emerald-200 font-bold mb-2"
    }, t('balance')), React.createElement("h3", {
      className: "text-5xl font-black text-white tracking-wider",
      dir: "ltr"
    }, formatPrice(userData.balance || 0))), React.createElement("div", {
      className: "glass-card p-6 border-t-4 border-t-[#E58B5B]"
    }, React.createElement("h3", {
      className: "text-xl font-bold text-white mb-6"
    }, t('topup')), React.createElement("div", {
      className: "mb-6 p-4 rounded-xl bg-[#65C6B4]/10 border border-[#65C6B4]/30"
    }, React.createElement("h4", {
      className: "text-[#65C6B4] font-bold text-sm mb-2 flex items-center gap-2"
    }, React.createElement(GiftIcon, {
      className: "w-5 h-5"
    }), " ", t('exclusiveOffers')), React.createElement("ul", {
      className: "text-[#D6E2E2] text-xs space-y-1 font-semibold"
    }, bonusTiers.sort((a, b) => a.threshold - b.threshold).map((tier, i) => React.createElement("li", {
      key: i
    }, "\u2022 ", t('topupGet'), " ", React.createElement("span", {
      className: "text-white font-bold"
    }, "$", tier.threshold), " ", t('getBonus'), " ", React.createElement("span", {
      className: "text-green-400 font-bold"
    }, "$", tier.bonus, " ", t('freeBonus')))))), React.createElement("form", {
      onSubmit: handleTopUpRequest,
      className: "space-y-4"
    }, React.createElement("div", null, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-3 block"
    }, t('payMethod')), React.createElement("div", {
      className: "flex gap-2 mb-4"
    }, React.createElement("button", {
      type: "button",
      onClick: () => setPaymentMethod('electronic'),
      className: `flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${paymentMethod === 'electronic' ? 'bg-[#E58B5B]/20 border-[#E58B5B] text-[#E58B5B] shadow-[0_0_15px_rgba(229,139,91,0.2)]' : 'border-white/10 text-[#B5C8CB] hover:bg-white/5'}`
    }, t('electronicTransfer')), React.createElement("button", {
      type: "button",
      onClick: () => setPaymentMethod('cash'),
      className: `flex-1 py-3 rounded-xl border text-sm font-bold transition-all ${paymentMethod === 'cash' ? 'bg-[#E58B5B]/20 border-[#E58B5B] text-[#E58B5B] shadow-[0_0_15px_rgba(229,139,91,0.2)]' : 'border-white/10 text-[#B5C8CB] hover:bg-white/5'}`
    }, t('cashPay'))), paymentMethod === 'electronic' && React.createElement("div", {
      className: "bg-black/30 border border-white/10 rounded-xl p-4 space-y-3 animate-[fadeIn_0.3s_ease-out] mb-4"
    }, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-2 block"
    }, t('selectElectronicMethod')), React.createElement("div", {
      className: "flex gap-2 mb-4"
    }, React.createElement("button", {
      type: "button",
      onClick: () => setElectronicMethod('usdt'),
      className: `flex-1 py-2 rounded-lg text-sm font-bold transition-all border ${electronicMethod === 'usdt' ? 'bg-[#65C6B4]/20 border-[#65C6B4] text-[#65C6B4] shadow-[0_0_15px_rgba(101,198,180,0.2)]' : 'border-white/10 text-[#B5C8CB] hover:bg-white/5'}`
    }, "USDT TRC20"), React.createElement("button", {
      type: "button",
      onClick: () => setElectronicMethod('chamcash'),
      className: `flex-1 py-2 rounded-lg text-sm font-bold transition-all border ${electronicMethod === 'chamcash' ? 'bg-[#E58B5B]/20 border-[#E58B5B] text-[#E58B5B] shadow-[0_0_15px_rgba(229,139,91,0.2)]' : 'border-white/10 text-[#B5C8CB] hover:bg-white/5'}`
    }, t('chamCash'))), electronicMethod === 'usdt' && React.createElement("a", {
      href: `https://wa.me/963988893928?text=${encodeURIComponent(`مرحباً منصة NEXORA،\nأريد شحن محفظتي عبر (USDT).\nالرجاء تزويدي برقم حساب التحويل.\n\nالاسم: ${userData ? userData.name : 'عميل'}\nرقم الحساب (ID): ${userData ? userData.serialId : ''}`)}`,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "w-full flex items-center justify-center gap-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/30 py-3 rounded-lg font-bold transition-all text-sm shadow-[0_0_10px_rgba(34,197,94,0.1)]"
    }, React.createElement(WhatsAppIcon, {
      className: "w-5 h-5"
    }), " ", t('reqCryptoBtn')), electronicMethod === 'chamcash' && React.createElement("a", {
      href: `https://wa.me/963988893928?text=${encodeURIComponent(`مرحباً منصة NEXORA،\nأريد شحن محفظتي عبر (شام كاش).\nالرجاء تزويدي برقم الحساب.\n\nالاسم: ${userData ? userData.name : 'عميل'}\nرقم الحساب (ID): ${userData ? userData.serialId : ''}`)}`,
      target: "_blank",
      rel: "noopener noreferrer",
      className: "w-full flex items-center justify-center gap-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/30 py-3 rounded-lg font-bold transition-all text-sm shadow-[0_0_10px_rgba(34,197,94,0.1)]"
    }, React.createElement(WhatsAppIcon, {
      className: "w-5 h-5"
    }), " ", t('reqChamCashBtn'))), paymentMethod === 'cash' && React.createElement("div", {
      className: "bg-black/30 border border-white/10 rounded-xl p-4 animate-[fadeIn_0.3s_ease-out] mb-4"
    }, React.createElement("label", {
      className: "text-xs text-amber-400 font-bold mb-3 flex items-center gap-2"
    }, React.createElement(MapPinIcon, {
      className: "w-4 h-4"
    }), " ", t('enterCenterName')), React.createElement("input", {
      required: true,
      type: "text",
      placeholder: t('centerNamePlaceholder'),
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-bold placeholder-gray-500 focus:border-amber-400 focus:shadow-[0_0_15px_rgba(251,191,36,0.3)] transition-all",
      value: cashCenterName,
      onChange: e => setCashCenterName(e.target.value)
    }))), React.createElement("div", {
      className: "relative"
    }, React.createElement(DollarSignIcon, {
      className: `absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-[#9AB2B6]`
    }), React.createElement("input", {
      required: true,
      type: "number",
      min: "1",
      step: "0.01",
      placeholder: t('enterAmount'),
      className: `glass-input w-full rounded-xl py-3 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} text-lg font-black text-[#E58B5B]`,
      value: topupAmount,
      onChange: e => setTopupAmount(e.target.value)
    })), topupAmount > 0 && currentBonus > 0 && React.createElement("div", {
      className: "bg-green-500/10 border border-green-500/30 rounded-xl p-3 text-center animate-[fadeIn_0.3s_ease-out]"
    }, React.createElement("p", {
      className: "text-green-400 text-sm font-bold"
    }, t('congrats'), " ", React.createElement("span", {
      className: "text-white text-lg"
    }, "$", currentBonus), " ", t('extraFree')), React.createElement("p", {
      className: "text-xs text-[#B5C8CB] mt-1"
    }, t('expectedTotal'), " ", React.createElement("span", {
      className: "text-white font-bold"
    }, "$", expectedTotal))), paymentMethod === 'electronic' && React.createElement("label", null, "\u0631\u0642\u0645 \u0645\u0631\u062C\u0639 \u0627\u0644\u062A\u062D\u0648\u064A\u0644", React.createElement("input", {
      className: "glass-input w-full p-3 rounded-xl",
      required: true,
      maxLength: 100,
      value: receiptFile || '',
      onChange: e => setReceiptFile(e.target.value)
    })), React.createElement("button", {
      type: "submit",
      disabled: loading,
      className: "btn-cyan w-full rounded-xl py-3 text-sm font-bold"
    }, loading ? t('processing') : t('reqTopup'))))), React.createElement("div", {
      className: "glass-card p-6 border-[#E58B5B]/20 flex flex-col max-h-[750px]"
    }, React.createElement("h3", {
      className: "text-xl font-bold text-white mb-6 pb-4 border-b border-white/10 flex items-center gap-2"
    }, React.createElement(ActivityIcon, {
      className: "text-[#65C6B4] w-5 h-5"
    }), " ", t('transHistory')), React.createElement("div", {
      className: "flex-1 overflow-y-auto scrollbar-hide space-y-3"
    }, userTransactions.length === 0 ? React.createElement("p", {
      className: "text-center text-[#9AB2B6] py-10 font-bold border border-dashed border-[#31545E] rounded-xl"
    }, t('noTrans')) : userTransactions.map((tr, idx) => React.createElement("div", {
      key: idx,
      className: "bg-black/30 p-4 rounded-xl border border-white/5 flex justify-between items-center"
    }, React.createElement("div", null, React.createElement("p", {
      className: "text-xs text-[#B5C8CB] mb-1"
    }, tr.dateString), React.createElement("p", {
      className: "text-sm font-bold text-white"
    }, tr.desc)), React.createElement("div", {
      className: "text-left"
    }, React.createElement("p", {
      className: "text-xs mb-1 font-bold"
    }, tr.type.includes('استرداد') ? t('refund') : tr.type.includes('إيداع') ? t('deposit') : t('withdraw')), React.createElement("p", {
      className: `text-lg font-black ${(tr.type.includes('خصم') || tr.type.includes('سداد')) ? 'text-red-400' : 'text-emerald-400'}`,
      dir: "ltr"
    }, (tr.type.includes('خصم') || tr.type.includes('سداد')) ? '-' : '+', "$", parseFloat(tr.amount).toLocaleString('en-US', {
      maximumFractionDigits: 2
    })))))))));
  };
  const renderMainHub = () => React.createElement("div", {
    className: "min-h-screen max-w-6xl mx-auto p-4 md:p-8 pt-12 relative z-10 animate-[fadeIn_0.5s_ease-out] flex flex-col justify-between"
  }, React.createElement("div", null, React.createElement("div", {
    className: "flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6"
  }, React.createElement("div", {
    className: "flex items-center gap-4"
  }, React.createElement("img", {
    src: LOGO_BASE64,
    alt: "Logo",
    className: "w-14 h-14 object-contain drop-shadow-[0_0_10px_rgba(229,139,91,0.8)]"
  }), React.createElement("div", null, userData ? React.createElement(React.Fragment, null, React.createElement("h2", {
    className: "text-3xl font-black text-white mb-1"
  }, t('welcome'), " ", React.createElement("span", {
    className: "text-[#E58B5B]"
  }, userData.name)), React.createElement("div", {
    className: "flex items-center gap-3 text-[#B5C8CB] text-xs font-bold"
  }, React.createElement(ShieldCheckIcon, {
    className: "w-3 h-3 text-green-400"
  }), " ", t('id'), " ", userData.serialId)) : React.createElement("h2", {
    className: "text-3xl font-black text-white"
  }, "NEXORA ", React.createElement("span", {
    className: "text-[#E58B5B]"
  }, "PLATFORM")))), React.createElement("div", {
    className: "flex items-center gap-3 flex-wrap"
  }, React.createElement("div", {
    className: "glass-card p-1 flex bg-black/50 border-white/10 rounded-full"
  }, React.createElement("button", {
    onClick: () => setLang('ar'),
    className: `px-3 py-1.5 rounded-full text-xs font-bold transition-all ${lang === 'ar' ? 'bg-[#E58B5B] text-black' : 'text-[#B5C8CB]'}`
  }, "AR"), React.createElement("button", {
    onClick: () => setLang('en'),
    className: `px-3 py-1.5 rounded-full text-xs font-bold transition-all ${lang === 'en' ? 'bg-[#E58B5B] text-black' : 'text-[#B5C8CB]'}`
  }, "EN"), React.createElement("button", {
    onClick: () => setLang('tr'),
    className: `px-3 py-1.5 rounded-full text-xs font-bold transition-all ${lang === 'tr' ? 'bg-[#E58B5B] text-black' : 'text-[#B5C8CB]'}`
  }, "TR")), React.createElement("div", {
    className: "glass-card p-1 flex bg-black/50 border-white/10 rounded-full"
  }, React.createElement("button", {
    onClick: () => setCurrency('USD'),
    className: `px-4 py-1.5 rounded-full text-xs font-bold transition-all ${currency === 'USD' ? 'bg-[#E58B5B] text-black' : 'text-[#B5C8CB]'}`
  }, "$"), React.createElement("button", {
    onClick: () => setCurrency('SYP'),
    className: `px-4 py-1.5 rounded-full text-xs font-bold transition-all ${currency === 'SYP' ? 'bg-[#E58B5B] text-black' : 'text-[#B5C8CB]'}`
  }, "\u0644.\u0633")), userData ? React.createElement(React.Fragment, null, React.createElement("button", {
    onClick: () => changeView('wallet'),
    className: "glass-card px-4 py-2 flex items-center gap-2 text-emerald-400 font-bold hover:bg-emerald-500/10 transition-colors"
  }, React.createElement(WalletIcon, {
    className: "w-5 h-5"
  }), React.createElement("span", {
    dir: "ltr"
  }, formatPrice(userData.balance || 0))), React.createElement("button", {
    onClick: () => setIsCartOpen(true),
    className: "glass-card px-4 py-2 flex items-center gap-2 text-[#E58B5B] font-bold hover:bg-[#E58B5B]/10 relative"
  }, React.createElement(ShoppingBagIcon, {
    className: "w-5 h-5"
  }), " ", cart.length > 0 && React.createElement("span", {
    className: "absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
  }, cart.length)), React.createElement("button", {
    onClick: logout,
    className: "glass-card px-4 py-2 text-sm font-bold text-red-400 hover:bg-red-500/10"
  }, t('logout'))) : React.createElement("button", {
    onClick: () => changeView('login'),
    className: "btn-cyan px-6 py-2 rounded-xl text-sm font-bold shadow-lg flex items-center gap-2"
  }, React.createElement(UserIcon, {
    className: "w-4 h-4"
  }), " ", t('loginPlatform')))), React.createElement("div", {
    className: "text-center mb-16 mt-8"
  }, React.createElement("h1", {
    className: "text-5xl md:text-7xl font-black tracking-widest mb-4 select-none"
  }, React.createElement("span", {
    className: "text-white"
  }, "NEXORA"), " ", React.createElement("span", {
    className: "text-[#E58B5B]"
  }, "SYRIA")), React.createElement("p", {
    className: "text-[#B5C8CB] font-bold tracking-wide border-t border-[#E58B5B]/30 pt-4 mx-auto w-fit text-lg"
  }, t('explore'))), flashDeal && flashDeal.active && timeRemaining && (() => {
    const dealService = services.find(s => s.id === flashDeal.serviceId);
    if (!dealService) return null;
    const originalPrice = parseFloat(dealService.price);
    const discountedPrice = originalPrice - originalPrice * (flashDeal.discount / 100);
    return React.createElement("div", {
      className: "mb-12 relative overflow-hidden glass-card p-1 border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)] group animate-[fadeIn_0.5s_ease-out]"
    }, React.createElement("div", {
      className: "absolute inset-0 bg-gradient-to-r from-red-500/10 via-orange-500/10 to-transparent animate-pulse pointer-events-none"
    }), React.createElement("div", {
      className: "relative z-10 bg-[#071B22]/90 p-6 md:p-8 rounded-[20px] flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-md"
    }, React.createElement("div", {
      className: "flex items-center gap-4 w-full md:w-auto"
    }, React.createElement("div", {
      className: "w-16 h-16 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/40 shrink-0 shadow-[0_0_20px_rgba(239,68,68,0.4)] relative overflow-hidden"
    }, React.createElement("div", {
      className: "absolute inset-0 bg-red-500/20 animate-ping rounded-2xl"
    }), React.createElement(ZapIcon, {
      className: "w-8 h-8 relative z-10"
    })), React.createElement("div", null, React.createElement("h3", {
      className: "text-red-400 font-black text-xl mb-1 flex items-center gap-2"
    }, "\u0639\u0631\u0636 \u062E\u0627\u0637\u0641 \u26A1 \u062E\u0635\u0645 ", flashDeal.discount, "%"), React.createElement("p", {
      className: "text-white font-bold text-lg"
    }, dealService[`name_${lang}`] || dealService.name_ar))), React.createElement("div", {
      className: "flex items-center gap-6 w-full md:w-auto flex-col sm:flex-row"
    }, React.createElement("div", {
      className: "flex gap-3 text-center",
      dir: "ltr"
    }, React.createElement("div", {
      className: "glass-card bg-red-950/40 border-red-500/30 w-14 h-16 flex flex-col items-center justify-center rounded-xl shadow-[0_0_15px_rgba(239,68,68,0.2)]"
    }, React.createElement("span", {
      className: "text-2xl font-black text-white"
    }, timeRemaining.h.toString().padStart(2, '0')), React.createElement("span", {
      className: "text-[10px] text-red-300 font-bold mt-1"
    }, "\u0633\u0627\u0639\u0627\u062A")), React.createElement("span", {
      className: "text-2xl font-black text-red-500 mt-2"
    }, ":"), React.createElement("div", {
      className: "glass-card bg-red-950/40 border-red-500/30 w-14 h-16 flex flex-col items-center justify-center rounded-xl shadow-[0_0_15px_rgba(239,68,68,0.2)]"
    }, React.createElement("span", {
      className: "text-2xl font-black text-white"
    }, timeRemaining.m.toString().padStart(2, '0')), React.createElement("span", {
      className: "text-[10px] text-red-300 font-bold mt-1"
    }, "\u062F\u0642\u0627\u0626\u0642")), React.createElement("span", {
      className: "text-2xl font-black text-red-500 mt-2"
    }, ":"), React.createElement("div", {
      className: "glass-card bg-red-950/40 border-red-500/30 w-14 h-16 flex flex-col items-center justify-center rounded-xl shadow-[0_0_15px_rgba(239,68,68,0.2)]"
    }, React.createElement("span", {
      className: "text-2xl font-black text-red-400 animate-pulse"
    }, timeRemaining.s.toString().padStart(2, '0')), React.createElement("span", {
      className: "text-[10px] text-red-300 font-bold mt-1"
    }, "\u062B\u0648\u0627\u0646\u064A"))), React.createElement("div", {
      className: "flex flex-col items-center sm:items-end w-full sm:w-auto mt-4 sm:mt-0"
    }, React.createElement("div", {
      className: "flex items-center gap-3 mb-3",
      dir: "ltr"
    }, React.createElement("span", {
      className: "text-[#9AB2B6] line-through text-sm font-bold"
    }, formatPrice(originalPrice)), React.createElement("span", {
      className: "text-3xl font-black text-emerald-400"
    }, formatPrice(discountedPrice))), React.createElement("button", {
      onClick: () => handleRequestService({
        ...dealService,
        price: discountedPrice,
        isFlashDeal: true
      }),
      className: "w-full sm:w-auto bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-transform hover:scale-105 border border-red-400/50"
    }, React.createElement(ShoppingBagIcon, {
      className: "w-5 h-5"
    }), " \u0627\u0642\u062A\u0646\u0635 \u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0622\u0646")))));
  })(), services.length > 0 && React.createElement("div", {
    className: "w-full bg-[#E58B5B]/5 border-y border-[#E58B5B]/30 py-4 mb-12 overflow-hidden relative shadow-[0_0_15px_rgba(229,139,91,0.1)] rounded-xl backdrop-blur-md",
    dir: "ltr"
  }, React.createElement("div", {
    className: "absolute top-0 right-0 h-full w-20 bg-gradient-to-l from-[#071B22] to-transparent z-10 pointer-events-none"
  }), React.createElement("div", {
    className: "absolute top-0 left-0 h-full w-20 bg-gradient-to-r from-[#071B22] to-transparent z-10 pointer-events-none"
  }), React.createElement("div", {
    className: "ticker-animate text-sm font-bold"
  }, React.createElement("div", {
    className: "flex",
    dir: "rtl"
  }, [...services].sort((a, b) => {
    const tA = a.createdAt && a.createdAt.seconds || 0;
    const tB = b.createdAt && b.createdAt.seconds || 0;
    return tB - tA;
  }).slice(0, 10).map((s, i) => React.createElement("span", {
    key: i,
    className: "text-emerald-400 mx-8 flex items-center gap-2 whitespace-nowrap"
  }, React.createElement(ActivityIcon, {
    className: "w-5 h-5 text-[#E58B5B]"
  }), "\u0623\u062D\u062F\u062B \u0625\u0636\u0627\u0641\u0627\u062A\u0646\u0627: ", React.createElement("span", {
    className: "text-white text-base mx-1"
  }, s[`name_${lang}`] || s.name_ar), " \u0628\u0633\u0639\u0631 ", React.createElement("span", {
    dir: "ltr",
    className: "text-yellow-400"
  }, "$", s.price)))), React.createElement("div", {
    className: "flex",
    dir: "rtl"
  }, [...services].sort((a, b) => {
    const tA = a.createdAt && a.createdAt.seconds || 0;
    const tB = b.createdAt && b.createdAt.seconds || 0;
    return tB - tA;
  }).slice(0, 10).map((s, i) => React.createElement("span", {
    key: i + 'clone',
    className: "text-emerald-400 mx-8 flex items-center gap-2 whitespace-nowrap"
  }, React.createElement(ActivityIcon, {
    className: "w-5 h-5 text-[#E58B5B]"
  }), "\u0623\u062D\u062F\u062B \u0625\u0636\u0627\u0641\u0627\u062A\u0646\u0627: ", React.createElement("span", {
    className: "text-white text-base mx-1"
  }, s[`name_${lang}`] || s.name_ar), " \u0628\u0633\u0639\u0631 ", React.createElement("span", {
    dir: "ltr",
    className: "text-yellow-400"
  }, "$", s.price)))))), React.createElement("div", {
    id: "services-section",
    className: "mb-12"
  }, React.createElement("h3", {
    className: `text-2xl font-black text-white mb-6 border-${lang === 'ar' ? 'r' : 'l'}-4 border-[#E58B5B] p${lang === 'ar' ? 'r' : 'l'}-4`
  }, t('servicesCats')), React.createElement("div", {
    className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-16"
  }, defaultCategories.filter(c => !c.parent && !c.hidden).map((cat, idx) => {
    const colorClass = getColorClasses(cat.color);
    const catName = cat[`name_${lang}`] || cat.name_ar || cat.name;
    return React.createElement("div", {
      key: cat.id,
      onClick: () => changeView('mainHub', cat),
      className: "glass-card p-6 cursor-pointer group flex flex-col items-center text-center justify-center min-h-[160px]"
    }, React.createElement("div", {
      className: `w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 border ${colorClass.split(' ')[1]} ${colorClass.split(' ')[2]}`
    }, getIconComponent(cat.icon, `w-7 h-7 ${colorClass.split(' ')[0]}`)), React.createElement("h3", {
      className: "font-bold text-sm text-[#F1F5F4] group-hover:text-white transition-colors"
    }, catName), cat['desc_' + lang] && React.createElement("p", {
      className: "text-xs mt-2"
    }, cat['desc_' + lang]));
  }))), publicTestimonials.length > 0 && React.createElement("div", {
    className: "mb-16 animate-[fadeIn_0.8s_ease-out]"
  }, React.createElement("h3", {
    className: `text-2xl font-black text-white mb-8 border-${lang === 'ar' ? 'r' : 'l'}-4 border-yellow-500 p${lang === 'ar' ? 'r' : 'l'}-4 flex items-center gap-3`
  }, React.createElement(StarIcon, {
    className: "w-7 h-7 text-yellow-500"
  }), " \u0622\u0631\u0627\u0621 \u0639\u0645\u0644\u0627\u0621 NEXORA"), React.createElement("div", {
    className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
  }, publicTestimonials.map(t => React.createElement("div", {
    key: t.id,
    className: "glass-card p-6 border-yellow-500/20 hover:border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.05)] hover:shadow-[0_0_25px_rgba(234,179,8,0.2)] transition-all duration-300 group relative overflow-hidden flex flex-col"
  }, React.createElement("div", {
    className: "absolute -top-12 -right-12 w-28 h-28 bg-yellow-500/10 rounded-full blur-2xl group-hover:bg-yellow-500/20 transition-all pointer-events-none"
  }), React.createElement("div", {
    className: "flex gap-1 mb-4"
  }, [...Array(5)].map((_, i) => React.createElement(StarIcon, {
    key: i,
    className: "w-4 h-4 text-yellow-500"
  }))), React.createElement("p", {
    className: "text-[#F1F5F4] font-bold text-sm leading-relaxed mb-6 flex-1"
  }, "\"", t.content, "\""), React.createElement("div", {
    className: "flex items-center gap-4 border-t border-white/5 pt-4 mt-auto"
  }, React.createElement("div", {
    className: "w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center font-black text-black text-lg"
  }, t.clientName.charAt(0)), React.createElement("div", null, React.createElement("p", {
    className: "text-white font-bold text-sm"
  }, t.clientName), React.createElement("p", {
    className: "text-xs text-yellow-500/80 font-mono mt-0.5"
  }, t.dateString))))))), userData && React.createElement("div", {
    className: "border-t border-white/10 pt-12 mb-12 animate-[fadeIn_0.8s_ease-out]"
  }, !hasSubmittedReview && React.createElement("div", {
    className: "glass-card p-6 md:p-8 border-yellow-500/30 mb-12 shadow-[0_0_30px_rgba(234,179,8,0.1)] relative overflow-hidden group"
  }, React.createElement("div", {
    className: "absolute top-0 right-0 w-full h-full bg-gradient-to-l from-yellow-500/5 to-transparent pointer-events-none"
  }), React.createElement("h4", {
    className: "text-xl font-black text-yellow-500 mb-2 flex items-center gap-2"
  }, React.createElement(MessageSquareIcon, {
    className: "w-6 h-6"
  }), " \u0634\u0627\u0631\u0643\u0646\u0627 \u0631\u0623\u064A\u0643 \u0628\u062E\u062F\u0645\u0627\u062A\u0646\u0627"), React.createElement("p", {
    className: "text-sm text-[#D6E2E2] mb-6 font-bold"
  }, "\u0631\u0623\u064A\u0643 \u064A\u0647\u0645\u0646\u0627 \u0648\u064A\u0633\u0627\u0639\u062F\u0646\u0627 \u0639\u0644\u0649 \u062A\u0642\u062F\u064A\u0645 \u0627\u0644\u0623\u0641\u0636\u0644. \u0642\u064A\u0651\u0645 \u062A\u062C\u0631\u0628\u062A\u0643 \u0628\u0640 5 \u0646\u062C\u0648\u0645 \u0648\u0627\u0643\u062A\u0628 \u0631\u0633\u0627\u0644\u0629 \u0642\u0635\u064A\u0631\u0629!"), React.createElement("form", {
    onSubmit: handleSubmitReview,
    className: "flex flex-col sm:flex-row gap-4 relative z-10"
  }, React.createElement("input", {
    type: "text",
    maxLength: "150",
    required: true,
    placeholder: "\u0643\u064A\u0641 \u0643\u0627\u0646\u062A \u062A\u062C\u0631\u0628\u062A\u0643 \u0645\u0639 \u0645\u0646\u0635\u0629 NEXORA\u061F (\u0627\u0643\u062A\u0628 \u0631\u0623\u064A\u0643 \u0647\u0646\u0627)",
    className: "glass-input flex-1 rounded-xl py-4 px-5 font-bold text-sm focus:border-yellow-500 focus:shadow-[0_0_20px_rgba(234,179,8,0.2)] transition-all",
    value: userReviewInput,
    onChange: e => setUserReviewInput(e.target.value)
  }), React.createElement("button", {
    type: "submit",
    disabled: loading,
    className: "bg-gradient-to-r from-yellow-600 to-orange-500 hover:from-yellow-500 hover:to-orange-400 text-white font-bold py-4 px-8 rounded-xl shadow-[0_0_20px_rgba(234,179,8,0.3)] transition-transform hover:scale-105 whitespace-nowrap flex items-center justify-center gap-2 border border-yellow-400/50"
  }, "\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u062A\u0642\u064A\u064A\u0645 ", React.createElement(StarIcon, {
    className: "w-5 h-5"
  })))), isCustomReqOpen ? React.createElement("div", {
    className: "glass-card p-6 md:p-8 border-[#65C6B4]/50 mb-12 shadow-[0_0_40px_rgba(101,198,180,0.15)] animate-[fadeIn_0.3s_ease-out]"
  }, React.createElement("div", {
    className: "flex justify-between items-center mb-6"
  }, React.createElement("h4", {
    className: "text-xl font-black text-[#65C6B4] flex items-center gap-2"
  }, React.createElement(ToolIcon, {
    className: "w-6 h-6"
  }), " \u062A\u0642\u062F\u064A\u0645 \u0637\u0644\u0628 \u062E\u062F\u0645\u0629 \u062E\u0627\u0635\u0629"), React.createElement("button", {
    onClick: () => {
      setIsCustomReqOpen(false);
      setCustomReqDesc('');
    },
    className: "text-[#B5C8CB] hover:text-white transition-colors"
  }, React.createElement(Trash2Icon, {
    className: "w-5 h-5"
  }))), React.createElement("form", {
    onSubmit: handleSubmitCustomRequest,
    className: "space-y-4"
  }, React.createElement("textarea", {
    rows: "4",
    required: true,
    placeholder: "\u064A\u0631\u062C\u0649 \u0643\u062A\u0627\u0628\u0629 \u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u062E\u062F\u0645\u0629 \u0627\u0644\u062A\u064A \u062A\u062D\u062A\u0627\u062C\u0647\u0627 \u0628\u062F\u0642\u0629 (\u0645\u062B\u0627\u0644: \u0623\u0631\u064A\u062F \u062A\u0635\u0645\u064A\u0645 \u0634\u0639\u0627\u0631 \u0644\u0634\u0631\u0643\u0629 \u0639\u0642\u0627\u0631\u0627\u062A \u0628\u0623\u0644\u0648\u0627\u0646 \u0632\u0631\u0642\u0627\u0621...)",
    className: "glass-input w-full rounded-xl py-4 px-5 font-bold text-sm resize-none focus:border-[#65C6B4] focus:shadow-[0_0_20px_rgba(101,198,180,0.2)] transition-all",
    value: customReqDesc,
    onChange: e => setCustomReqDesc(e.target.value)
  }), React.createElement("button", {
    type: "submit",
    disabled: loading,
    className: "w-full bg-[#166558] hover:bg-[#21776A] text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(101,198,180,0.3)] transition-transform hover:scale-[1.02] flex items-center justify-center gap-2 border border-[#65C6B4]/50"
  }, loading ? t('processing') : 'إرسال الطلب للدراسة 📤'))) : React.createElement("div", {
    className: "mb-12 animate-[fadeIn_0.5s_ease-out]"
  }, React.createElement("div", {
    className: "glass-card p-8 border-t-4 border-t-purple-500 bg-gradient-to-br from-[#65C6B4]/20 to-transparent flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(101,198,180,0.1)]"
  }, React.createElement("div", null, React.createElement("h3", {
    className: "text-2xl font-black text-[#65C6B4] mb-2 flex items-center gap-2"
  }, React.createElement(ToolIcon, {
    className: "w-6 h-6"
  }), " \u0647\u0644 \u062A\u0628\u062D\u062B \u0639\u0646 \u062E\u062F\u0645\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629\u061F"), React.createElement("p", {
    className: "text-[#D6E2E2] font-bold text-sm"
  }, "\u0627\u0634\u0631\u062D \u0644\u0646\u0627 \u0645\u0627 \u062A\u062D\u062A\u0627\u062C\u0647 \u0628\u0627\u0644\u062A\u0641\u0635\u064A\u0644\u060C \u0648\u0633\u064A\u0642\u0648\u0645 \u0641\u0631\u064A\u0642 NEXORA \u0628\u062F\u0631\u0627\u0633\u0629 \u0637\u0644\u0628\u0643 \u0648\u062A\u0642\u062F\u064A\u0645 \u0623\u0641\u0636\u0644 \u062A\u0633\u0639\u064A\u0631 \u0644\u0643 \u0644\u0644\u0628\u062F\u0621 \u0641\u0648\u0631\u0627\u064B!")), React.createElement("button", {
    onClick: () => setIsCustomReqOpen(true),
    className: "bg-[#166558] hover:bg-[#21776A] text-white font-bold py-3 px-6 rounded-xl shadow-[0_0_20px_rgba(101,198,180,0.3)] transition-transform hover:scale-105 whitespace-nowrap border border-[#65C6B4]/50"
  }, "\u0637\u0644\u0628 \u062E\u062F\u0645\u0629 \u062E\u0627\u0635\u0629 \uD83D\uDEE0\uFE0F"))), React.createElement("h3", {
    className: `text-2xl font-black text-white mb-8 flex items-center gap-2 border-${lang === 'ar' ? 'r' : 'l'}-4 border-[#E58B5B] p${lang === 'ar' ? 'r' : 'l'}-4`
  }, React.createElement(ActivityIcon, {
    className: `w-6 h-6 text-[#E58B5B] m${lang === 'ar' ? 'l' : 'r'}-2`
  }), " ", t('myLiveOrders')), React.createElement("div", {
    className: "space-y-4"
  }, userRequests.length === 0 ? React.createElement("p", {
    className: "text-[#9AB2B6] font-bold text-center py-6 glass-card border-dashed"
  }, t('noOrders')) : userRequests.map((req, idx) => React.createElement("div", {
    key: idx,
    className: `glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-${lang === 'ar' ? 'r' : 'l'}-4 ${req.type === 'طلب خدمة خاصة' ? 'border-[#65C6B4]' : 'border-[#E58B5B]'}`
  }, React.createElement("div", {
    className: "flex-1 w-full"
  }, React.createElement("p", {
    className: "text-xs text-[#B5C8CB] font-bold mb-1"
  }, req.dateString), React.createElement("h3", {
    className: `text-lg font-bold mb-2 ${req.type === 'طلب خدمة خاصة' ? 'text-[#65C6B4]' : 'text-white'}`
  }, req.type), React.createElement("p", {
    className: "text-sm text-[#B5C8CB] font-semibold whitespace-pre-wrap"
  }, req.details), req.adminNote && React.createElement("div", {
    className: "mt-4 p-4 rounded-xl bg-[#65C6B4]/20 border border-[#65C6B4]/30 w-full shadow-[0_0_15px_rgba(101,198,180,0.1)]"
  }, React.createElement("span", {
    className: "text-[#65C6B4] font-bold text-xs flex items-center gap-1 mb-1"
  }, React.createElement(ActivityIcon, {
    className: "w-3 h-3"
  }), " ", t('adminReply')), React.createElement("span", {
    className: "text-[#F1F5F4] text-sm font-semibold"
  }, req.adminNote))), React.createElement("div", {
    className: "flex flex-col gap-2 items-end w-full md:w-auto mt-4 md:mt-0"
  }, React.createElement("div", {
    className: `px-5 py-2.5 rounded-xl font-bold text-sm border whitespace-nowrap shadow-lg ${(req.status || '').includes('مكتمل') || (req.status || '').includes('تم الحل') ? 'bg-green-500/10 border-green-500/30 text-green-400' : (req.status || '').includes('مرفوض') ? 'bg-red-500/10 border-red-500/30 text-red-400' : (req.status || '').includes('بانتظار التسعير') ? 'bg-[#65C6B4]/10 border-[#65C6B4]/30 text-[#65C6B4]' : (req.status || '').includes('بانتظار موافقة العميل') ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 animate-pulse' : 'bg-[#E58B5B]/10 border-[#E58B5B]/30 text-[#E58B5B]'}`
  }, t('status'), " ", req.status || 'قيد المراجعة ⏳'), req.type === 'طلب خدمة خاصة' && req.status === 'بانتظار موافقة العميل ⏳' && React.createElement("button", {
    onClick: () => handleClientAcceptCustomPrice(req),
    disabled: loading,
    className: "mt-2 bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-white font-bold py-2 px-6 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.3)] text-sm animate-[bounce_2s_infinite] border border-green-400/50 transition-transform hover:scale-105"
  }, "\u0645\u0648\u0627\u0641\u0642 \u0639\u0644\u0649 \u0627\u0644\u062E\u0635\u0645 \u0639\u0646\u062F \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F ($", req.total, ")"))))))), React.createElement("div", {
    className: "mt-20 border-t border-white/5 pt-8 pb-8 flex flex-col items-center gap-8 text-sm text-[#B5C8CB] font-bold"
  }, React.createElement("div", {
    className: "flex gap-4"
  }, React.createElement("a", {
    href: "https://wa.me/963988893928",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "p-3 rounded-full bg-white/5 hover:bg-green-500/20 text-[#B5C8CB] hover:text-green-400 transition-all shadow-[0_0_0_rgba(34,197,94,0)] hover:shadow-[0_0_15px_rgba(34,197,94,0.4)] border border-white/10 hover:border-green-500/30"
  }, React.createElement(WhatsAppIcon, {
    className: "w-5 h-5"
  })), React.createElement("a", {
    href: "https://www.facebook.com/share/18NVL9PX3Q/",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "p-3 rounded-full bg-white/5 hover:bg-[#E58B5B]/20 text-[#B5C8CB] hover:text-[#E58B5B] transition-all shadow-[0_0_0_rgba(229,139,91,0)] hover:shadow-[0_0_15px_rgba(229,139,91,0.4)] border border-white/10 hover:border-[#E58B5B]/30"
  }, React.createElement(FacebookIcon, {
    className: "w-5 h-5"
  })), React.createElement("a", {
    href: "https://www.instagram.com/nexora233?igsh=MTdsOXQ2d2tvaXh3MA==",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "p-3 rounded-full bg-white/5 hover:bg-[#65C6B4]/20 text-[#B5C8CB] hover:text-[#65C6B4] transition-all shadow-[0_0_0_rgba(236,72,153,0)] hover:shadow-[0_0_15px_rgba(236,72,153,0.4)] border border-white/10 hover:border-[#65C6B4]/30"
  }, React.createElement(InstagramIcon, {
    className: "w-5 h-5"
  }))), React.createElement("div", {
    className: "flex flex-col md:flex-row justify-between items-center w-full gap-6"
  }, React.createElement("p", null, t('rights')), React.createElement("div", {
    className: "flex gap-6"
  }, React.createElement("button", {
    onClick: () => changeView('about'),
    className: "hover:text-[#E58B5B] transition-colors flex items-center gap-1"
  }, React.createElement(InfoIcon, {
    className: "w-4 h-4"
  }), " ", t('about')), React.createElement("button", {
    onClick: () => {
      const target = document.getElementById('services-section');
      if (target) target.scrollIntoView({
        behavior: 'smooth'
      });
    },
    className: "hover:text-[#E58B5B] transition-colors flex items-center gap-1"
  }, React.createElement(CodeIcon, {
    className: "w-4 h-4"
  }), " ", t('ourServices')), React.createElement("button", {
    onClick: () => changeView('terms'),
    className: "hover:text-[#E58B5B] transition-colors flex items-center gap-1"
  }, React.createElement(FileTextIcon, {
    className: "w-4 h-4"
  }), " ", t('terms'))))));
  const renderCategoryView = () => {
    const catServices = services.filter(s => s.categoryId === activeCategory.id);
    const sortedServices = [...catServices].sort((a, b) => {
      const nameA = (a[`name_${lang}`] || a.name_ar || a.name || '').toLowerCase();
      const nameB = (b[`name_${lang}`] || b.name_ar || b.name || '').toLowerCase();
      return nameA.localeCompare(nameB, lang === 'ar' ? 'ar' : 'en');
    });
    const filteredServices = sortedServices.filter(srv => {
      if (!categorySearchQuery) return true;
      const term = categorySearchQuery.toLowerCase();
      const name = (srv[`name_${lang}`] || srv.name_ar || srv.name || '').toLowerCase();
      const desc = (srv[`desc_${lang}`] || srv.desc_ar || srv.desc || '').toLowerCase();
      return name.includes(term) || desc.includes(term);
    });
    const colorClass = getColorClasses(activeCategory.color);
    const activeCatName = activeCategory[`name_${lang}`] || activeCategory.name_ar || activeCategory.name;
    return React.createElement("div", {
      className: "min-h-screen max-w-5xl mx-auto p-4 md:p-8 pt-12 relative z-10 animate-[fadeIn_0.3s_ease-out]"
    }, React.createElement("button", {
      onClick: () => changeView('mainHub'),
      className: `mb-8 flex items-center gap-2 text-[#B5C8CB] hover:text-white font-bold transition-colors`
    }, React.createElement(ArrowRightIcon, {
      className: `w-5 h-5 ${lang !== 'ar' && 'rotate-180'}`
    }), " ", t('backToCats')), React.createElement("div", {
      className: "flex justify-between items-center mb-6 border-b border-white/10 pb-6"
    }, React.createElement("div", {
      className: "flex items-center gap-4"
    }, React.createElement("div", {
      className: `p-3 rounded-xl bg-white/5 border ${colorClass.split(' ')[2]}`
    }, getIconComponent(activeCategory.icon, `w-8 h-8 ${colorClass.split(' ')[0]}`)), React.createElement("h2", {
      className: "text-3xl font-black text-white"
    }, activeCatName))), activeCategory.parent && React.createElement("button", {
      className: "mb-4 text-[#E58B5B]",
      onClick: () => changeView('mainHub', defaultCategories.find(c => c.id === activeCategory.parent))
    }, catLabel(activeCategory).split(' / ')[0]), activeCategory['desc_' + lang] && React.createElement("p", {
      className: "mb-5"
    }, activeCategory['desc_' + lang]), React.createElement("div", {
      className: "flex gap-3 flex-wrap"
    }, defaultCategories.filter(c => c.parent === activeCategory.id && !c.hidden).map(c => React.createElement("button", {
      key: c.id,
      className: "glass-card p-4 mb-6",
      onClick: () => changeView('mainHub', c)
    }, getIconComponent(c.icon, 'w-6 h-6 ' + getColorClasses(c.color).split(' ')[0]), c['name_' + lang]))), activeCategory.id === 'CAT-013' && React.createElement("p", {
      className: "mb-6 text-sm text-white"
    }, lang === 'ar' ? 'تقدّم نيكسورا خدمات دعم مستقلة لطلاب الجامعة الافتراضية السورية، ولا تمثّل الجامعة رسمياً.' : lang === 'tr' ? 'Nexora, Suriye Sanal Üniversitesi öğrencilerine bağımsız destek sunar ve üniversiteyi resmen temsil etmez.' : 'Nexora provides independent support for SVU students and does not officially represent the university.'), catServices.length > 0 && React.createElement("div", {
      className: "relative mb-10 max-w-2xl mx-auto animate-[fadeIn_0.4s_ease-out]"
    }, React.createElement(SearchIcon, {
      className: `absolute ${lang === 'ar' ? 'right-5' : 'left-5'} top-4 w-5 h-5 text-[#E58B5B] opacity-70`
    }), React.createElement("input", {
      type: "text",
      placeholder: t('searchService'),
      className: `glass-input w-full rounded-2xl py-4 ${lang === 'ar' ? 'pr-14 pl-4' : 'pl-14 pr-4'} text-sm font-bold border-[#E58B5B]/30 focus:border-[#E58B5B] focus:shadow-[0_0_20px_rgba(229,139,91,0.2)] bg-black/40 backdrop-blur-xl transition-all`,
      value: categorySearchQuery,
      onChange: e => setCategorySearchQuery(e.target.value)
    })), React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    }, isFetchingServices ? Array.from({
      length: 6
    }).map((_, i) => React.createElement(SkeletonCard, {
      key: i
    })) : catServices.length === 0 ? React.createElement("p", {
      className: "text-[#9AB2B6] col-span-full text-center py-10 font-bold glass-card border-dashed"
    }, t('emptyCat')) : filteredServices.length === 0 ? React.createElement("div", {
      className: "col-span-full text-center py-12 glass-card border-dashed border-red-500/30"
    }, React.createElement(SearchIcon, {
      className: "w-12 h-12 mx-auto mb-4 text-[#9AB2B6]"
    }), React.createElement("p", {
      className: "text-[#B5C8CB] font-bold"
    }, t('noSearchResults'))) : filteredServices.map(srv => {
      const srvName = srv[`name_${lang}`] || srv.name_ar || srv.name;
      const srvDesc = srv[`desc_${lang}`] || srv.desc_ar || srv.desc;
      return React.createElement("div", {
        key: srv.id,
        className: "glass-card p-6 flex flex-col justify-between group"
      }, React.createElement("div", {
        className: "mb-4"
      }, React.createElement("h3", {
        className: "text-xl font-bold mb-2 text-white group-hover:text-[#E58B5B] transition-colors"
      }, srvName), React.createElement("p", {
        className: "text-[#B5C8CB] text-xs leading-relaxed whitespace-pre-wrap"
      }, srvDesc)), React.createElement("div", {
        className: "mt-auto pt-5 border-t border-white/5 flex flex-col gap-3"
      }, React.createElement("div", {
        className: "w-full text-center py-2 rounded-xl bg-black/40 border border-white/5"
      }, React.createElement("span", {
        className: `text-xl font-black ${colorClass.split(' ')[0]} whitespace-nowrap block`,
        dir: "ltr",
        style: {
          unicodeBidi: 'plaintext'
        }
      }, formatPrice(srv.price))), React.createElement("button", {
        onClick: () => handleRequestService(srv),
        className: `w-full py-3 rounded-xl font-bold text-sm transition-all duration-300 ${colorClass.split(' ')[1]} hover:bg-white/10 text-white shadow-[0_0_15px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(0,0,0,0.5)] hover:-translate-y-0.5 flex items-center justify-center gap-2`
      }, React.createElement(ShoppingBagIcon, {
        className: "w-5 h-5"
      }), " ", t('addToOrder'))));
    })));
  };
  const renderCartModal = () => {
    const rawTotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
    const percentVal = parseFloat(discountInfo.percent) || 0;
    const finalTotal = discountInfo.active ? rawTotal - rawTotal * (percentVal / 100) : rawTotal;
    const userBalance = userData ? parseFloat(userData.balance) || 0 : 0;
    const isBalanceSufficient = userBalance >= finalTotal;
    return React.createElement("div", {
      className: "fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]"
    }, React.createElement("div", {
      className: "glass-card w-full max-w-lg max-h-[90vh] flex flex-col shadow-[0_0_50px_rgba(229,139,91,0.15)] border-[#E58B5B]/30"
    }, React.createElement("div", {
      className: "p-6 border-b border-white/10 shrink-0 flex justify-between items-center"
    }, React.createElement("h3", {
      className: "text-xl font-black text-white flex items-center gap-2"
    }, React.createElement(ShoppingBagIcon, {
      className: "text-[#E58B5B] w-6 h-6"
    }), " ", t('checkoutTitle')), React.createElement("button", {
      onClick: () => setIsCartOpen(false),
      className: "text-[#B5C8CB] hover:text-white font-bold transition-colors text-2xl"
    }, "\xD7")), React.createElement("div", {
      className: "flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide"
    }, React.createElement("div", {
      className: "space-y-3"
    }, cart.length === 0 ? React.createElement("p", {
      className: "text-center text-[#9AB2B6] my-4 font-bold"
    }, t('emptyCart')) : cart.map((item, idx) => {
      const itemName = item[`name_${lang}`] || item.name_ar || item.name || 'خدمة غير محددة';
      return React.createElement("div", {
        key: idx,
        className: "glass-card p-3 flex justify-between items-center bg-white/5 border-transparent"
      }, React.createElement("div", null, React.createElement("p", {
        className: "font-bold text-sm text-[#F1F5F4]"
      }, itemName), React.createElement("p", {
        className: "text-[#E58B5B] font-black text-xs",
        dir: "ltr"
      }, formatPrice(item.price))), React.createElement("button", {
        onClick: () => setCart(cart.filter((_, i) => i !== idx)),
        className: "text-red-400 p-2 hover:bg-red-500/20 rounded-lg"
      }, React.createElement(Trash2Icon, {
        className: "w-4 h-4"
      })));
    })), cart.length > 0 && React.createElement("div", {
      className: "glass-card p-5 bg-black/30 border-white/5 mb-6"
    }, React.createElement("div", {
      className: "flex justify-between items-center mb-2"
    }, React.createElement("span", {
      className: "text-[#B5C8CB] font-bold text-sm"
    }, t('balance')), React.createElement("span", {
      className: `text-lg font-black ${isBalanceSufficient ? 'text-emerald-400' : 'text-red-400'}`,
      dir: "ltr"
    }, formatPrice(userBalance))), !isBalanceSufficient && React.createElement("div", {
      className: "mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold text-center"
    }, t('insufficient'), React.createElement("button", {
      onClick: () => {
        setIsCartOpen(false);
        changeView('wallet');
      },
      className: "block mt-2 mx-auto underline"
    }, t('goToTopup'))))), cart.length > 0 && React.createElement("div", {
      className: "p-6 border-t border-white/10 shrink-0 bg-black/40 rounded-b-2xl"
    }, React.createElement("div", {
      className: "flex justify-between items-center mb-4"
    }, React.createElement("span", {
      className: "text-[#B5C8CB] font-bold text-sm"
    }, t('totalRequired')), React.createElement("span", {
      className: "text-2xl font-black text-[#E58B5B]",
      dir: "ltr"
    }, formatPrice(finalTotal))), React.createElement("button", {
      onClick: handleCheckoutFromWallet,
      disabled: loading || !isBalanceSufficient,
      className: `w-full rounded-xl py-4 text-sm font-bold flex justify-center items-center gap-2 transition-all ${isBalanceSufficient ? 'btn-cyan' : 'bg-[#173C47] text-[#9AB2B6] cursor-not-allowed border border-[#31545E]'}`
    }, loading ? t('processing') : React.createElement(React.Fragment, null, React.createElement(WalletIcon, {
      className: "w-5 h-5"
    }), " ", t('payFromWallet'))))));
  };
  const renderAdminDashboard = () => {
    const totalRevenue = adminTasks.filter(t => (t.status || '').includes('مكتمل') && !(t.type || '').includes('شحن')).reduce((sum, t) => sum + parseFloat(t.total || 0), 0);
    const pendingCount = adminTasks.filter(t => (t.status || '').includes('قيد المراجعة') || (t.status || '').includes('بانتظار التسعير')).length;
    const totalTrust = adminClients.reduce((sum, client) => sum + (parseFloat(client.balance) || 0), 0);
    const totalBonusesGiven = adminTasks.filter(t => (t.status || '').includes('مكتمل') && (t.type || '').includes('شحن')).reduce((sum, t) => sum + (parseFloat(t.bonusAmount) || 0), 0);
    const filteredOrders = adminTasks.filter(task => {
      const s = task.status || 'قيد المراجعة ⏳';
      if (adminOrderFilter === 'all') return true;
      if (adminOrderFilter === 'pending') return s.includes('مراجعة') || s.includes('بانتظار التسعير');
      if (adminOrderFilter === 'progress') return s.includes('تنفيذ') || s.includes('بانتظار موافقة العميل');
      if (adminOrderFilter === 'completed') return s.includes('مكتمل') || s.includes('تم الحل');
      if (adminOrderFilter === 'rejected') return s.includes('مرفوض');
      return true;
    });
    const paginatedOrders = filteredOrders.slice((adminOrdersPage - 1) * itemsPerPage, adminOrdersPage * itemsPerPage);
    const totalOrderPages = Math.ceil(filteredOrders.length / itemsPerPage);
    const paginatedClients = adminClients.slice((adminClientsPage - 1) * itemsPerPage, adminClientsPage * itemsPerPage);
    const totalClientPages = Math.ceil(adminClients.length / itemsPerPage);
    return React.createElement("div", {
      className: "min-h-screen max-w-7xl mx-auto p-4 md:p-8 pt-12 relative z-10 animate-[fadeIn_0.5s_ease-out]"
    }, editingClient && React.createElement("div", {
      className: "fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]"
    }, React.createElement("div", {
      className: "glass-card w-full max-w-md p-8 border-[#E58B5B]/50 shadow-[0_0_40px_rgba(229,139,91,0.2)]"
    }, React.createElement("h3", {
      className: "text-xl font-bold text-white mb-6 flex items-center gap-2"
    }, React.createElement(EditIcon, {
      className: "w-6 h-6 text-[#E58B5B]"
    }), " \u062A\u062D\u062F\u064A\u062B \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0639\u0645\u064A\u0644"), React.createElement("form", {
      onSubmit: handleUpdateClientData,
      className: "space-y-4"
    }, React.createElement("div", null, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-1 block"
    }, "\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644"), React.createElement("input", {
      required: true,
      type: "text",
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-bold",
      value: editingClient.name,
      onChange: e => setEditingClient({
        ...editingClient,
        name: e.target.value
      })
    })), React.createElement("div", null, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-1 block"
    }, "\u0631\u0642\u0645 \u0627\u0644\u0648\u0627\u062A\u0633\u0627\u0628 (\u0628\u0627\u0644\u0635\u064A\u063A\u0629 \u0627\u0644\u062F\u0648\u0644\u064A\u0629)"), React.createElement("input", {
      required: true,
      type: "text",
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-bold",
      readOnly: true,
      value: editingClient.whatsapp,
      onChange: e => setEditingClient({
        ...editingClient,
        whatsapp: e.target.value
      }),
      dir: "ltr"
    })), React.createElement("div", null, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-1 block"
    }, "\u0627\u0644\u0645\u0646\u0637\u0642\u0629"), React.createElement("input", {
      required: true,
      type: "text",
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-bold",
      value: editingClient.area,
      onChange: e => setEditingClient({
        ...editingClient,
        area: e.target.value
      })
    })), React.createElement("div", null, React.createElement("label", {
      className: "text-xs text-emerald-400 font-bold mb-1 block"
    }, "\u0631\u0635\u064A\u062F \u0627\u0644\u0645\u062D\u0641\u0638\u0629 ($ USD)"), React.createElement("input", {
      required: true,
      type: "number",
      step: "0.01",
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-black text-emerald-400",
      readOnly: true,
      value: editingClient.balance,
      onChange: e => setEditingClient({
        ...editingClient,
        balance: e.target.value
      })
    })), React.createElement("div", {
      className: "flex gap-2 mt-6"
    }, React.createElement("button", {
      type: "button",
      onClick: () => setEditingClient(null),
      className: "flex-1 py-3 rounded-xl border border-white/10 text-[#B5C8CB] hover:bg-white/5 transition-colors font-bold"
    }, "\u0625\u0644\u063A\u0627\u0621"), React.createElement("button", {
      type: "submit",
      disabled: loading,
      className: "flex-1 btn-cyan py-3 rounded-xl font-bold"
    }, loading ? 'جاري الحفظ...' : 'حفظ التعديلات'))))), React.createElement("div", {
      className: "flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
    }, React.createElement("div", null, React.createElement("h2", {
      className: "text-3xl font-black text-[#E58B5B] flex items-center gap-3"
    }, React.createElement(SettingsIcon, {
      className: "w-8 h-8"
    }), " ", t('adminDash'))), React.createElement("button", {
      onClick: async () => {
        await auth.signOut();
        window.location.replace(window.location.pathname);
        window.location.reload();
      },
      className: "glass-card px-4 py-2 text-sm font-bold text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors"
    }, t('endSession'))), React.createElement("div", {
      className: "flex overflow-x-auto bg-black/40 rounded-xl p-1 mb-8 border border-white/5 w-full gap-1 scrollbar-hide"
    }, React.createElement("button", {
      onClick: () => setAdminViewSection('overview'),
      className: `px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'overview' ? 'bg-[#E58B5B]/20 text-[#E58B5B]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(ActivityIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " ", t('overview')), React.createElement("button", {
      onClick: () => setAdminViewSection('clients'),
      className: `px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'clients' ? 'bg-[#E58B5B]/20 text-[#E58B5B]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(UsersIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " ", t('clientsDb')), React.createElement("button", {
      onClick: () => setAdminViewSection('catalog'),
      className: `px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'catalog' ? 'bg-[#E58B5B]/20 text-[#E58B5B]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(ShoppingBagIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " ", t('catalog')), React.createElement("button", {
      onClick: () => setAdminViewSection('categories'),
      className: `px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'categories' ? 'bg-[#E58B5B]/20 text-[#E58B5B]' : 'text-[#B5C8CB] hover:text-white'}`
    }, "\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0623\u0642\u0633\u0627\u0645"), React.createElement("button", {
      onClick: () => setAdminViewSection('orders'),
      className: `relative px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'orders' ? 'bg-[#E58B5B]/20 text-[#E58B5B]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(FileTextIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " ", t('ordersAdmin'), pendingCount > 0 && React.createElement("span", {
      className: "absolute top-2 right-2 flex h-3 w-3"
    }, React.createElement("span", {
      className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"
    }), React.createElement("span", {
      className: "relative inline-flex rounded-full h-3 w-3 bg-amber-500"
    }))), React.createElement("button", {
      onClick: () => setAdminViewSection('flash'),
      className: `relative px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'flash' ? 'bg-red-500/20 text-red-400 border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(ZapIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " \u0627\u0644\u0639\u0631\u0648\u0636 \u0627\u0644\u062E\u0627\u0637\u0641\u0629", flashDeal && flashDeal.active && React.createElement("span", {
      className: "absolute top-2 right-2 flex h-3 w-3"
    }, React.createElement("span", {
      className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"
    }), React.createElement("span", {
      className: "relative inline-flex rounded-full h-3 w-3 bg-red-500"
    }))), React.createElement("button", {
      onClick: () => setAdminViewSection('testimonials'),
      className: `relative px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'testimonials' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(StarIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " \u0627\u0644\u062A\u0642\u064A\u064A\u0645\u0627\u062A \u0648\u0627\u0644\u0622\u0631\u0627\u0621", adminTestimonials.filter(t => t.status === 'pending').length > 0 && React.createElement("span", {
      className: "absolute top-2 right-2 flex h-3 w-3"
    }, React.createElement("span", {
      className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"
    }), React.createElement("span", {
      className: "relative inline-flex rounded-full h-3 w-3 bg-yellow-500"
    }))), React.createElement("button", {
      onClick: () => setAdminViewSection('gifts'),
      className: `relative px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'gifts' ? 'bg-[#65C6B4]/20 text-[#65C6B4] border border-[#65C6B4]/30 shadow-[0_0_15px_rgba(101,198,180,0.2)]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(GiftIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " ", t('giftsAdmin'), adminClients.filter(c => !c.welcomeGiftSent).length > 0 && React.createElement("span", {
      className: "absolute top-2 right-2 flex h-3 w-3"
    }, React.createElement("span", {
      className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-[#65C6B4] opacity-75"
    }), React.createElement("span", {
      className: "relative inline-flex rounded-full h-3 w-3 bg-[#21776A]"
    }))), React.createElement("button", {
      onClick: () => setAdminViewSection('settings'),
      className: `px-6 py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-all ${adminViewSection === 'settings' ? 'bg-[#E58B5B]/20 text-[#E58B5B]' : 'text-[#B5C8CB] hover:text-white'}`
    }, React.createElement(SettingsIcon, {
      className: "w-4 h-4 inline mx-2"
    }), " ", t('settingsAdmin'))), adminViewSection === 'overview' && React.createElement("div", {
      className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8"
    }, React.createElement("div", {
      className: "glass-card p-5 border-b-4 border-b-blue-500"
    }, React.createElement("div", {
      className: "flex justify-between items-start"
    }, React.createElement("div", null, React.createElement("p", {
      className: "text-[#B5C8CB] text-xs font-bold mb-1"
    }, t('totalClients')), React.createElement("h3", {
      className: "text-2xl font-black text-white"
    }, adminClients.length)), React.createElement(UsersIcon, {
      className: "w-8 h-8 text-[#E58B5B] opacity-50"
    }))), React.createElement("div", {
      className: "glass-card p-5 border-b-4 border-b-amber-500"
    }, React.createElement("div", {
      className: "flex justify-between items-start"
    }, React.createElement("div", null, React.createElement("p", {
      className: "text-[#B5C8CB] text-xs font-bold mb-1"
    }, t('pendingOrders')), React.createElement("h3", {
      className: "text-2xl font-black text-white"
    }, pendingCount)), React.createElement(ActivityIcon, {
      className: "w-8 h-8 text-amber-400 opacity-50"
    }))), React.createElement("div", {
      className: "glass-card p-5 border-b-4 border-b-purple-500"
    }, React.createElement("div", {
      className: "flex justify-between items-start"
    }, React.createElement("div", null, React.createElement("p", {
      className: "text-[#B5C8CB] text-xs font-bold mb-1"
    }, t('trustFund')), React.createElement("h3", {
      className: "text-2xl font-black text-[#65C6B4]",
      dir: "ltr"
    }, formatPrice(totalTrust))), React.createElement(WalletIcon, {
      className: "w-8 h-8 text-[#65C6B4] opacity-50"
    }))), React.createElement("div", {
      className: "glass-card p-5 border-b-4 border-b-fuchsia-500"
    }, React.createElement("div", {
      className: "flex justify-between items-start"
    }, React.createElement("div", null, React.createElement("p", {
      className: "text-[#B5C8CB] text-xs font-bold mb-1"
    }, t('bonusesGiven')), React.createElement("h3", {
      className: "text-2xl font-black text-[#65C6B4]",
      dir: "ltr"
    }, formatPrice(totalBonusesGiven))), React.createElement(GiftIcon, {
      className: "w-8 h-8 text-[#65C6B4] opacity-50"
    }))), React.createElement("div", {
      className: "glass-card p-5 border-b-4 border-b-emerald-500"
    }, React.createElement("div", {
      className: "flex justify-between items-start"
    }, React.createElement("div", null, React.createElement("p", {
      className: "text-[#B5C8CB] text-xs font-bold mb-1"
    }, t('totalRev')), React.createElement("h3", {
      className: "text-2xl font-black text-emerald-400",
      dir: "ltr"
    }, formatPrice(totalRevenue))), React.createElement(DollarSignIcon, {
      className: "w-8 h-8 text-emerald-400 opacity-50"
    })))), adminViewSection === 'clients' && React.createElement("div", null, React.createElement("div", {
      className: "overflow-x-auto glass-card border-[#E58B5B]/20 mb-4"
    }, React.createElement("table", {
      className: "w-full text-sm text-[#D6E2E2]",
      style: {
        textAlign: lang === 'ar' ? 'right' : 'left'
      }
    }, React.createElement("thead", {
      className: "bg-[#E58B5B]/10 text-[#E58B5B] font-bold border-b border-[#E58B5B]/20"
    }, React.createElement("tr", null, React.createElement("th", {
      className: "p-4"
    }, "ID"), React.createElement("th", {
      className: "p-4"
    }, t('fullName')), React.createElement("th", {
      className: "p-4"
    }, "WhatsApp"), React.createElement("th", {
      className: "p-4"
    }, t('area')), React.createElement("th", {
      className: "p-4"
    }, t('balanceCol'), " (USD)"), React.createElement("th", {
      className: "p-4 text-center"
    }, "\u0627\u0644\u0625\u062C\u0631\u0627\u0621"))), React.createElement("tbody", null, paginatedClients.map(client => React.createElement("tr", {
      key: client.id,
      className: "border-b border-white/5 hover:bg-white/5 transition-colors"
    }, React.createElement("td", {
      className: "p-4 font-mono text-[#E58B5B] font-bold"
    }, client.serialId), React.createElement("td", {
      className: "p-4 font-bold text-white"
    }, client.name), React.createElement("td", {
      className: "p-4"
    }, React.createElement("a", {
      href: `https://wa.me/${formatWhatsAppNumber(client.whatsapp)}`,
      target: "_blank",
      className: "text-green-400 hover:underline font-bold",
      dir: "ltr"
    }, client.whatsapp)), React.createElement("td", {
      className: "p-4 font-bold"
    }, client.area), React.createElement("td", {
      className: "p-4 font-black text-emerald-400",
      dir: "ltr"
    }, "$", parseFloat(client.balance || 0).toLocaleString('en-US', {
      maximumFractionDigits: 2
    })), React.createElement("td", {
      className: "p-4 text-center flex justify-center gap-2"
    }, React.createElement("button", {
      onClick: () => setEditingClient(client),
      className: "text-[#E58B5B] bg-[#E58B5B]/10 hover:bg-[#E58B5B]/20 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
    }, "\u062A\u0639\u062F\u064A\u0644"), React.createElement("button", {
      onClick: () => handleDeleteClient(client.serialId),
      className: "text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
    }, React.createElement(Trash2Icon, {
      className: "w-4 h-4 inline"
    })))))))), totalClientPages > 1 && React.createElement("div", {
      className: "flex justify-center gap-2"
    }, React.createElement("button", {
      onClick: () => setAdminClientsPage(p => Math.max(1, p - 1)),
      disabled: adminClientsPage === 1,
      className: "px-4 py-2 glass-card text-sm font-bold hover:bg-white/10"
    }, t('prev')), React.createElement("span", {
      className: "px-4 py-2 text-[#E58B5B] font-bold"
    }, t('page'), " ", adminClientsPage, " / ", totalClientPages), React.createElement("button", {
      onClick: () => setAdminClientsPage(p => Math.min(totalClientPages, p + 1)),
      disabled: adminClientsPage === totalClientPages,
      className: "px-4 py-2 glass-card text-sm font-bold hover:bg-white/10"
    }, t('next')))), adminViewSection === 'categories' && React.createElement(CategoryPanel, {
      items: defaultCategories,
      services: allServices,
      seed: seedCategories,
      ready: catalog.ready && serviceReady,
      version: catalog.version,
      icon: getIconComponent,
      colors: getColorClasses
    }), adminViewSection === 'catalog' && React.createElement("div", {
      className: "grid grid-cols-1 lg:grid-cols-3 gap-8"
    }, React.createElement("div", {
      className: "glass-card p-6 h-fit border-t-4 border-t-[#E58B5B]",
      id: "service-form"
    }, React.createElement("h3", {
      className: "text-xl font-bold mb-4 text-[#E58B5B]"
    }, editingServiceId ? t('updateService') : t('addService')), React.createElement("div", {
      className: "space-y-4"
    }, React.createElement("select", {
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-bold outline-none",
      value: newItem.categoryId,
      onChange: e => setNewItem({
        ...newItem,
        categoryId: e.target.value
      })
    }, defaultCategories.map(c => React.createElement("option", {
      key: c.id,
      value: c.id,
      className: "bg-[#071B22] text-white"
    }, catLabel(c)))), React.createElement("div", {
      className: "flex gap-2 bg-black/30 p-1 rounded-xl border border-white/10"
    }, React.createElement("button", {
      onClick: () => setActiveLangTab('ar'),
      className: `flex-1 py-2 rounded-lg font-bold text-xs transition-colors ${activeLangTab === 'ar' ? 'bg-[#E58B5B] text-black shadow-md' : 'text-[#B5C8CB] hover:text-white'}`
    }, "\u0639\u0631\u0628\u064A"), React.createElement("button", {
      onClick: () => setActiveLangTab('en'),
      className: `flex-1 py-2 rounded-lg font-bold text-xs transition-colors ${activeLangTab === 'en' ? 'bg-[#E58B5B] text-black shadow-md' : 'text-[#B5C8CB] hover:text-white'}`
    }, "English"), React.createElement("button", {
      onClick: () => setActiveLangTab('tr'),
      className: `flex-1 py-2 rounded-lg font-bold text-xs transition-colors ${activeLangTab === 'tr' ? 'bg-[#E58B5B] text-black shadow-md' : 'text-[#B5C8CB] hover:text-white'}`
    }, "T\xFCrk\xE7e")), React.createElement("input", {
      type: "text",
      placeholder: `${t('srvName')} (${activeLangTab.toUpperCase()})`,
      className: "glass-input w-full rounded-xl py-3 px-4 font-bold",
      value: newItem[`name_${activeLangTab}`],
      onChange: e => setNewItem({
        ...newItem,
        [`name_${activeLangTab}`]: e.target.value
      })
    }), React.createElement("textarea", {
      placeholder: `${t('srvDesc')} (${activeLangTab.toUpperCase()})`,
      rows: "3",
      className: "glass-input w-full rounded-xl py-3 px-4 resize-none font-bold",
      value: newItem[`desc_${activeLangTab}`],
      onChange: e => setNewItem({
        ...newItem,
        [`desc_${activeLangTab}`]: e.target.value
      })
    }), React.createElement("input", {
      type: "number",
      placeholder: t('srvPrice'),
      className: "glass-input w-full rounded-xl py-3 px-4 font-bold",
      value: newItem.price,
      onChange: e => setNewItem({
        ...newItem,
        price: e.target.value
      })
    }), React.createElement("div", {
      className: "flex gap-2 mt-2"
    }, React.createElement("button", {
      onClick: handleAddOrUpdateItem,
      disabled: loading,
      className: "btn-cyan w-full py-3 rounded-xl font-bold"
    }, t('publish')), editingServiceId && React.createElement("button", {
      onClick: () => {
        setEditingServiceId(null);
        setNewItem({
          name_ar: '',
          name_en: '',
          name_tr: '',
          desc_ar: '',
          desc_en: '',
          desc_tr: '',
          price: '',
          categoryId: 'CAT-001'
        });
        setActiveLangTab('ar');
      },
      className: "glass-card px-4 text-red-400 hover:bg-red-500/20 font-bold"
    }, "X")))), React.createElement("div", {
      className: "lg:col-span-2 space-y-4"
    }, React.createElement("div", {
      className: "flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4"
    }, React.createElement("h3", {
      className: "text-xl font-bold text-white"
    }, t('currentSrvs')), React.createElement("select", {
      className: "glass-input rounded-xl py-2 px-4 text-sm font-bold outline-none cursor-pointer border-[#65C6B4]/40 text-[#65C6B4] focus:border-[#65C6B4] focus:shadow-[0_0_20px_rgba(101,198,180,0.3)] bg-[#071B22]/90 backdrop-blur-md transition-all",
      value: adminServiceFilter,
      onChange: e => setAdminServiceFilter(e.target.value)
    }, React.createElement("option", {
      value: "all",
      className: "bg-[#071B22] text-white"
    }, "\u062C\u0645\u064A\u0639 \u0627\u0644\u0623\u0642\u0633\u0627\u0645 (", services.length, ")"), defaultCategories.map(c => React.createElement("option", {
      key: c.id,
      value: c.id,
      className: "bg-[#071B22] text-white"
    }, catLabel(c))))), isFetchingServices ? Array.from({
      length: 4
    }).map((_, i) => React.createElement(SkeletonCard, {
      key: i
    })) : services.filter(srv => adminServiceFilter === 'all' || srv.categoryId === adminServiceFilter).map(srv => {
      const category = defaultCategories.find(c => c.id === srv.categoryId);
      const catName = category ? category[`name_${lang}`] || category.name_ar || category.name : 'قسم غير محدد';
      const srvName = srv[`name_${lang}`] || srv.name_ar || srv.name;
      return React.createElement("div", {
        key: srv.id,
        className: `glass-card p-4 flex flex-col md:flex-row justify-between items-center gap-4 border-${lang === 'ar' ? 'r' : 'l'}-4 border-[#E58B5B]`
      }, React.createElement("div", {
        className: "w-full md:w-auto"
      }, React.createElement("span", {
        className: "text-xs text-black bg-[#E58B5B] px-3 py-1 rounded-full mb-2 inline-block font-bold"
      }, catName), React.createElement("p", {
        className: "font-bold text-white text-lg"
      }, srvName), React.createElement("p", {
        className: "text-sm text-green-400 font-bold mt-1",
        dir: "ltr"
      }, formatPrice(srv.price))), React.createElement("div", {
        className: "flex gap-2 w-full md:w-auto mt-2 md:mt-0"
      }, React.createElement("button", {
        onClick: () => handleEditClick(srv),
        className: "text-[#E58B5B] flex-1 md:flex-none px-4 py-2 hover:bg-[#E58B5B]/20 rounded-xl flex items-center justify-center gap-2 text-sm font-bold border border-[#E58B5B]/30 transition-colors"
      }, React.createElement(EditIcon, {
        className: "w-5 h-5"
      }), " ", t('edit')), React.createElement("button", {
        onClick: () => handleDeleteItem(srv.id),
        className: "text-red-400 flex-1 md:flex-none px-4 py-2 hover:bg-red-500/20 rounded-xl flex items-center justify-center gap-2 text-sm font-bold border border-red-500/30 transition-colors"
      }, React.createElement(Trash2Icon, {
        className: "w-5 h-5"
      }), " ", t('delete'))));
    }))), adminViewSection === 'orders' && React.createElement("div", {
      className: "space-y-4"
    }, React.createElement("div", {
      className: "flex gap-2 overflow-x-auto scrollbar-hide mb-6 bg-black/40 p-2 rounded-xl border border-white/5"
    }, React.createElement("button", {
      onClick: () => {
        setAdminOrderFilter('all');
        setAdminOrdersPage(1);
      },
      className: `px-5 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-colors ${adminOrderFilter === 'all' ? 'bg-[#E58B5B] text-black' : 'text-[#B5C8CB]'}`
    }, t('filterAll'), " (", adminTasks.length, ")"), React.createElement("button", {
      onClick: () => {
        setAdminOrderFilter('pending');
        setAdminOrdersPage(1);
      },
      className: `px-5 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-colors ${adminOrderFilter === 'pending' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'text-[#B5C8CB]'}`
    }, t('statusPending')), React.createElement("button", {
      onClick: () => {
        setAdminOrderFilter('progress');
        setAdminOrdersPage(1);
      },
      className: `px-5 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-colors ${adminOrderFilter === 'progress' ? 'bg-[#E58B5B]/20 text-[#E58B5B] border border-[#E58B5B]/30' : 'text-[#B5C8CB]'}`
    }, t('statusProgress')), React.createElement("button", {
      onClick: () => {
        setAdminOrderFilter('completed');
        setAdminOrdersPage(1);
      },
      className: `px-5 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-colors ${adminOrderFilter === 'completed' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'text-[#B5C8CB]'}`
    }, t('statusDone')), React.createElement("button", {
      onClick: () => {
        setAdminOrderFilter('rejected');
        setAdminOrdersPage(1);
      },
      className: `px-5 py-2 rounded-lg font-bold text-sm whitespace-nowrap transition-colors ${adminOrderFilter === 'rejected' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'text-[#B5C8CB]'}`
    }, t('statusRejected'))), paginatedOrders.map((task, idx) => {
      const isTopup = (task.type || '').includes('شحن');
      const isCustomReq = task.type === 'طلب خدمة خاصة';
      return React.createElement("div", {
        key: idx,
        className: `glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-${lang === 'ar' ? 'r' : 'l'}-4 ${isTopup ? 'border-emerald-500' : isCustomReq ? 'border-[#65C6B4]' : 'border-[#E58B5B]'}`
      }, React.createElement("div", {
        className: "flex-1 w-full"
      }, React.createElement("div", {
        className: "flex items-center gap-3 mb-2"
      }, React.createElement("span", {
        className: "text-xs bg-white/10 px-3 py-1 rounded-full text-[#D6E2E2] font-bold"
      }, task.dateString), React.createElement("span", {
        className: `text-xs font-bold px-3 py-1 rounded-full ${isTopup ? 'bg-emerald-500/20 text-emerald-400' : isCustomReq ? 'bg-[#65C6B4]/20 text-[#65C6B4]' : 'bg-[#E58B5B]/10 text-[#E58B5B]'}`
      }, task.serialId)), React.createElement("div", {
        className: "bg-black/30 p-4 rounded-xl mb-4 border border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-3"
      }, React.createElement("p", {
        className: "text-sm font-bold text-white"
      }, React.createElement(UserIcon, {
        className: "w-4 h-4 inline text-[#B5C8CB] mx-2"
      }), task.clientName), React.createElement("a", {
        href: `https://wa.me/${formatWhatsAppNumber(task.clientWhatsapp)}`,
        target: "_blank",
        className: "text-sm font-bold text-green-400 hover:underline",
        dir: "ltr"
      }, React.createElement(PhoneIcon, {
        className: "w-4 h-4 inline mx-2"
      }), task.clientWhatsapp)), React.createElement("h3", {
        className: `text-lg font-black mb-2 ${isTopup ? 'text-emerald-400' : isCustomReq ? 'text-[#65C6B4]' : 'text-white'}`
      }, task.type), React.createElement("p", {
        className: "text-sm text-[#B5C8CB] whitespace-pre-wrap leading-relaxed"
      }, task.details), task.adminNote && React.createElement("div", {
        className: "mt-3 p-3 bg-[#65C6B4]/10 border border-[#65C6B4]/20 rounded-lg"
      }, React.createElement("span", {
        className: "text-[#65C6B4] font-bold text-xs block mb-1"
      }, "\u0627\u0644\u0645\u0644\u0627\u062D\u0638\u0629 \u0627\u0644\u0645\u064F\u0631\u0633\u0644\u0629 \u0644\u0644\u0639\u0645\u064A\u0644:"), React.createElement("span", {
        className: "text-[#D6E2E2] text-sm font-semibold"
      }, task.adminNote)), task.fileUrl && task.fileUrl.startsWith('http') && React.createElement("a", {
        href: task.fileUrl,
        target: "_blank",
        className: "mt-4 inline-flex items-center gap-2 text-xs font-bold bg-[#E58B5B]/20 text-[#E58B5B] px-4 py-2 rounded-lg transition-colors"
      }, React.createElement(EyeIcon, {
        className: "w-4 h-4"
      }), " ", t('viewAttach'))), React.createElement("div", {
        className: "w-full md:w-56"
      }, React.createElement("label", {
        className: "text-xs text-[#B5C8CB] font-bold mb-2 block"
      }, t('updateStatus')), isCustomReq && task.status === 'بانتظار التسعير 🕒' ? React.createElement("div", {
        className: "flex flex-col gap-2"
      }, React.createElement("div", {
        className: "relative"
      }, React.createElement(DollarSignIcon, {
        className: `absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-3 w-4 h-4 text-[#65C6B4]`
      }), React.createElement("input", {
        type: "number",
        min: "1",
        step: "1",
        className: `glass-input w-full rounded-xl py-2 ${lang === 'ar' ? 'pr-9 pl-3' : 'pl-9 pr-3'} text-sm font-black text-[#65C6B4] border-[#65C6B4]/50 focus:border-[#65C6B4] focus:shadow-[0_0_15px_rgba(101,198,180,0.3)]`,
        placeholder: "\u062D\u062F\u062F \u0627\u0644\u0633\u0639\u0631 \u0644\u0644\u0645\u0648\u0627\u0641\u0642\u0629",
        value: adminCustomPrice[task.id] || '',
        onChange: e => setAdminCustomPrice({
          ...adminCustomPrice,
          [task.id]: e.target.value
        })
      })), React.createElement("button", {
        onClick: () => handleAdminSetCustomPrice(task.id),
        className: "w-full bg-[#166558] hover:bg-[#21776A] text-white border border-[#65C6B4] py-3 rounded-xl font-bold text-xs transition-colors shadow-[0_0_15px_rgba(101,198,180,0.3)]"
      }, "\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0633\u0639\u0631 \u0644\u0644\u0639\u0645\u064A\u0644 \uD83D\uDCE9")) : React.createElement("select", {
        className: `glass-input w-full rounded-xl py-3 px-4 text-sm font-bold outline-none cursor-pointer ${(task.status || '').includes('مكتمل') ? 'text-green-400 border-green-500/50 bg-green-500/10' : 'text-[#E58B5B] border-[#E58B5B]/50'}`,
        value: task.status || 'قيد المراجعة ⏳',
        onChange: e => handleStatusChange(task, e.target.value)
      }, React.createElement("option", {
        value: "\u0642\u064A\u062F \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u23F3",
        className: "bg-[#071B22] text-amber-400"
      }, t('statusPending')), isCustomReq && React.createElement("option", {
        value: "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u062A\u0633\u0639\u064A\u0631 \uD83D\uDD52",
        className: "bg-[#071B22] text-[#65C6B4]"
      }, "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u062A\u0633\u0639\u064A\u0631 \uD83D\uDD52"), isCustomReq && React.createElement("option", {
        value: "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0645\u0648\u0627\u0641\u0642\u0629 \u0627\u0644\u0639\u0645\u064A\u0644 \u23F3",
        className: "bg-[#071B22] text-orange-400"
      }, "\u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0645\u0648\u0627\u0641\u0642\u0629 \u0627\u0644\u0639\u0645\u064A\u0644 \u23F3"), React.createElement("option", {
        value: "\u062C\u0627\u0631\u064A \u0627\u0644\u062A\u0646\u0641\u064A\u0630 \uD83D\uDE80",
        className: "bg-[#071B22] text-[#E58B5B]"
      }, t('statusProgress')), React.createElement("option", {
        value: "\u062A\u0645 \u0627\u0644\u062D\u0644 / \u0645\u0643\u062A\u0645\u0644 \u2705",
        className: "bg-[#071B22] text-green-400"
      }, t('statusDone')), React.createElement("option", {
        value: "\u0645\u0631\u0641\u0648\u0636 \u274C",
        className: "bg-[#071B22] text-red-400"
      }, t('statusRejected'))), (task.status || '').includes('مكتمل') && !isTopup && React.createElement("button", {
        onClick: () => generatePDFInvoice(task),
        className: "mt-3 w-full text-xs font-bold text-white bg-[#E58B5B]/30 border border-[#E58B5B]/50 hover:bg-[#E58B5B]/50 px-3 py-2 rounded-lg flex justify-center items-center gap-1 transition-colors"
      }, React.createElement(DownloadIcon, {
        className: "w-4 h-4"
      }), " PDF")));
    }), totalOrderPages > 1 && React.createElement("div", {
      className: "flex justify-center gap-2 mt-4"
    }, React.createElement("button", {
      onClick: () => setAdminOrdersPage(p => Math.max(1, p - 1)),
      disabled: adminOrdersPage === 1,
      className: "px-4 py-2 glass-card text-sm font-bold hover:bg-white/10"
    }, t('prev')), React.createElement("span", {
      className: "px-4 py-2 text-[#E58B5B] font-bold"
    }, t('page'), " ", adminOrdersPage, " / ", totalOrderPages), React.createElement("button", {
      onClick: () => setAdminOrdersPage(p => Math.min(totalOrderPages, p + 1)),
      disabled: adminOrdersPage === totalOrderPages,
      className: "px-4 py-2 glass-card text-sm font-bold hover:bg-white/10"
    }, t('next')))), adminViewSection === 'flash' && React.createElement("div", {
      className: "space-y-6 animate-[fadeIn_0.3s_ease-out]"
    }, React.createElement("div", {
      className: "glass-card p-8 border-t-4 border-t-red-500 shadow-[0_0_30px_rgba(239,68,68,0.1)]"
    }, React.createElement("h3", {
      className: "text-2xl font-black mb-2 text-white flex items-center gap-3"
    }, React.createElement(ZapIcon, {
      className: "text-red-500 w-8 h-8"
    }), " \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0639\u0631\u0648\u0636 \u0627\u0644\u062E\u0627\u0637\u0641\u0629 (Flash Deals) \u26A1"), React.createElement("p", {
      className: "text-sm text-[#B5C8CB] mb-8 font-bold"
    }, "\u062D\u062F\u062F \u062E\u062F\u0645\u0629 \u0644\u062A\u0634\u063A\u064A\u0644 \u062E\u0635\u0645 \u0636\u062E\u0645 \u0639\u0644\u064A\u0647\u0627 \u0644\u0641\u062A\u0631\u0629 \u0632\u0645\u0646\u064A\u0629 \u0645\u0624\u0642\u062A\u0629. \u0633\u064A\u0638\u0647\u0631 \u0627\u0644\u0639\u0631\u0636 \u0645\u0639 \u0639\u062F\u0627\u062F \u062A\u0646\u0627\u0632\u0644\u064A \u0641\u064A \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0644\u062C\u0645\u064A\u0639 \u0627\u0644\u0632\u0648\u0627\u0631 \u0644\u0632\u064A\u0627\u062F\u0629 \u0627\u0644\u0645\u0628\u064A\u0639\u0627\u062A (\u0646\u0638\u0627\u0645 FOMO)."), React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 bg-black/30 p-6 rounded-xl border border-white/5"
    }, React.createElement("div", {
      className: "flex-1"
    }, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-2 block"
    }, "\u0627\u062E\u062A\u0631 \u0627\u0644\u062E\u062F\u0645\u0629 \u0627\u0644\u0645\u0633\u062A\u0647\u062F\u0641\u0629"), React.createElement("select", {
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-bold outline-none cursor-pointer",
      value: adminFlashDealInput.serviceId,
      onChange: e => setAdminFlashDealInput({
        ...adminFlashDealInput,
        serviceId: e.target.value
      })
    }, React.createElement("option", {
      value: "",
      className: "bg-[#071B22] text-[#B5C8CB]"
    }, "-- \u0627\u062E\u062A\u0631 \u062E\u062F\u0645\u0629 --"), services.map(s => React.createElement("option", {
      key: s.id,
      value: s.id,
      className: "bg-[#071B22] text-white"
    }, s.name_ar)))), React.createElement("div", {
      className: "flex-1"
    }, React.createElement("label", {
      className: "text-xs text-orange-400 font-bold mb-2 block"
    }, "\u0646\u0633\u0628\u0629 \u0627\u0644\u062E\u0635\u0645 (%)"), React.createElement("input", {
      type: "number",
      min: "1",
      max: "99",
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-black text-orange-400 focus:border-orange-500 focus:shadow-[0_0_15px_rgba(249,115,22,0.3)]",
      placeholder: "\u0645\u062B\u0627\u0644: 50",
      value: adminFlashDealInput.discount,
      onChange: e => setAdminFlashDealInput({
        ...adminFlashDealInput,
        discount: e.target.value
      })
    })), React.createElement("div", {
      className: "flex-1"
    }, React.createElement("label", {
      className: "text-xs text-red-400 font-bold mb-2 block"
    }, "\u0645\u062F\u0629 \u0627\u0644\u0639\u0631\u0636 (\u0628\u0627\u0644\u0633\u0627\u0639\u0627\u062A)"), React.createElement("input", {
      type: "number",
      min: "1",
      className: "glass-input w-full rounded-xl py-3 px-4 text-sm font-black text-red-400 focus:border-red-500 focus:shadow-[0_0_15px_rgba(239,68,68,0.3)]",
      placeholder: "\u0645\u062B\u0627\u0644: 24",
      value: adminFlashDealInput.hours,
      onChange: e => setAdminFlashDealInput({
        ...adminFlashDealInput,
        hours: e.target.value
      })
    }))), React.createElement("div", {
      className: "flex flex-col sm:flex-row gap-4"
    }, React.createElement("button", {
      onClick: handleStartFlashDeal,
      disabled: loading || flashDeal && flashDeal.active,
      className: `flex-1 py-4 rounded-xl font-black text-lg transition-all flex justify-center items-center gap-2 ${flashDeal && flashDeal.active ? 'bg-[#173C47] text-[#9AB2B6] cursor-not-allowed border border-[#31545E]' : 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:scale-[1.02]'}`
    }, React.createElement(ZapIcon, {
      className: "w-6 h-6"
    }), " \u0625\u0637\u0644\u0627\u0642 \u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0622\u0646"), flashDeal && flashDeal.active && React.createElement("button", {
      onClick: handleStopFlashDeal,
      disabled: loading,
      className: "px-8 bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/50 py-4 rounded-xl font-bold transition-colors shadow-[0_0_15px_rgba(239,68,68,0.2)]"
    }, "\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0639\u0631\u0636 \u23F8\uFE0F"))), flashDeal && flashDeal.active && React.createElement("div", {
      className: "glass-card p-6 border-l-4 border-l-orange-500 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-orange-500/5 shadow-[0_0_20px_rgba(249,115,22,0.1)]"
    }, React.createElement("div", null, React.createElement("h4", {
      className: "text-orange-400 font-bold mb-2 flex items-center gap-2"
    }, React.createElement(TimerIcon, {
      className: "w-5 h-5 animate-spin-slow"
    }), " \u0639\u0631\u0636 \u0646\u0634\u0637 \u062D\u0627\u0644\u064A\u0627\u064B! (\u062E\u0635\u0645 ", flashDeal.discount, "%)"), React.createElement("p", {
      className: "text-lg text-white font-black"
    }, (services.find(s => s.id === flashDeal.serviceId) || {}).name_ar)), React.createElement("div", {
      className: "text-right sm:text-left bg-black/40 p-3 rounded-lg border border-white/5",
      dir: "ltr"
    }, React.createElement("p", {
      className: "text-xs text-[#B5C8CB] mb-1 font-bold text-right sm:text-left"
    }, ":\u064A\u0646\u062A\u0647\u064A \u0641\u064A"), React.createElement("p", {
      className: "text-lg font-black text-red-400"
    }, new Date(flashDeal.endTime).toLocaleString('ar-SA'))))), adminViewSection === 'testimonials' && React.createElement("div", {
      className: "space-y-6 animate-[fadeIn_0.3s_ease-out]"
    }, React.createElement("div", {
      className: "glass-card p-8 border-t-4 border-t-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.05)]"
    }, React.createElement("h3", {
      className: "text-2xl font-black mb-2 text-white flex items-center gap-3"
    }, React.createElement(StarIcon, {
      className: "text-yellow-500 w-8 h-8"
    }), " \u0625\u062F\u0627\u0631\u0629 \u0622\u0631\u0627\u0621 \u0627\u0644\u0639\u0645\u0644\u0627\u0621"), React.createElement("p", {
      className: "text-sm text-[#B5C8CB] mb-8 font-bold"
    }, "\u0647\u0646\u0627 \u064A\u0645\u0643\u0646\u0643 \u0645\u0631\u0627\u062C\u0639\u0629 \u0622\u0631\u0627\u0621 \u0627\u0644\u0639\u0645\u0644\u0627\u0621. \u0627\u0644\u062A\u0642\u064A\u064A\u0645\u0627\u062A \"\u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629\" \u0641\u0642\u0637 \u0647\u064A \u0627\u0644\u062A\u064A \u0633\u062A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0644\u0632\u064A\u0627\u062F\u0629 \u0627\u0644\u0645\u0648\u062B\u0648\u0642\u064A\u0629 (Social Proof)."), React.createElement("div", {
      className: "grid grid-cols-1 gap-4"
    }, adminTestimonials.length === 0 ? React.createElement("p", {
      className: "text-center text-[#9AB2B6] font-bold py-10 glass-card border-dashed"
    }, "\u0644\u0627 \u062A\u0648\u062C\u062F \u062A\u0642\u064A\u064A\u0645\u0627\u062A \u0645\u0633\u062C\u0644\u0629 \u062D\u062A\u0649 \u0627\u0644\u0622\u0646.") : adminTestimonials.map(t => React.createElement("div", {
      key: t.id,
      className: "glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-white/5 hover:border-yellow-500/30 transition-all"
    }, React.createElement("div", {
      className: "flex-1 w-full"
    }, React.createElement("div", {
      className: "flex items-center gap-2 mb-2"
    }, React.createElement("span", {
      className: "text-xs text-[#B5C8CB] font-bold"
    }, t.dateString), React.createElement("span", {
      className: `text-xs px-3 py-1 rounded-full font-bold ${t.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : t.status === 'approved' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`
    }, t.status === 'pending' ? 'بانتظار المراجعة ⏳' : t.status === 'approved' ? 'معتمد ويظهر للجميع ✅' : 'مرفوض ❌')), React.createElement("h4", {
      className: "text-lg font-black text-white flex items-center gap-2 mb-2"
    }, React.createElement(UserIcon, {
      className: "w-5 h-5 text-[#B5C8CB]"
    }), " ", t.clientName, React.createElement("span", {
      className: "text-yellow-500 flex gap-0.5 ml-2"
    }, [...Array(5)].map((_, i) => React.createElement(StarIcon, {
      key: i,
      className: "w-4 h-4"
    })))), React.createElement("p", {
      className: "text-[#D6E2E2] font-semibold bg-black/30 p-4 rounded-xl border border-white/5"
    }, "\"", t.content, "\"")), React.createElement("div", {
      className: "flex md:flex-col gap-2 w-full md:w-48 shrink-0"
    }, t.status !== 'approved' && React.createElement("button", {
      onClick: () => handleTestimonialStatus(t.id, 'approved'),
      className: "flex-1 w-full bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/30 py-2 rounded-lg font-bold text-sm transition-colors"
    }, "\u0642\u0628\u0648\u0644 \u0648\u0639\u0631\u0636 \u2705"), t.status !== 'rejected' && React.createElement("button", {
      onClick: () => handleTestimonialStatus(t.id, 'rejected'),
      className: "flex-1 w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 py-2 rounded-lg font-bold text-sm transition-colors"
    }, "\u0625\u062E\u0641\u0627\u0621 / \u0631\u0641\u0636 \u274C"), React.createElement("button", {
      onClick: () => {
        showConfirm('تأكيد حذف التقييم نهائياً؟', async () => {
          await db.collection('testimonialsV2').doc(t.id).delete();
          setToastMessage('تم الحذف.');
        });
      },
      className: "flex-1 w-full bg-[#173C47] hover:bg-[#31545E] text-[#B5C8CB] py-2 rounded-lg font-bold text-sm transition-colors"
    }, React.createElement(Trash2Icon, {
      className: "w-4 h-4 inline"
    })))))))), adminViewSection === 'gifts' && React.createElement("div", {
      className: "space-y-6 animate-[fadeIn_0.3s_ease-out]"
    }, React.createElement("div", {
      className: "glass-card p-8 border-t-4 border-t-fuchsia-500 shadow-[0_0_30px_rgba(101,198,180,0.05)]"
    }, React.createElement("h3", {
      className: "text-2xl font-black mb-2 text-white flex items-center gap-3"
    }, React.createElement(GiftIcon, {
      className: "text-[#65C6B4] w-8 h-8"
    }), " ", t('newClientsGifts')), React.createElement("p", {
      className: "text-sm text-[#B5C8CB] mb-8 font-bold"
    }, t('welcomeGiftDesc')), React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    }, adminClients.filter(c => !c.welcomeGiftSent).length === 0 ? React.createElement("p", {
      className: "text-center text-[#9AB2B6] font-bold py-10 glass-card border-dashed col-span-full"
    }, t('noNewClients')) : adminClients.filter(c => !c.welcomeGiftSent).map(client => React.createElement("div", {
      key: client.id,
      className: "glass-card p-6 border-[#65C6B4]/20 hover:border-[#65C6B4]/50 hover:shadow-[0_0_20px_rgba(101,198,180,0.15)] transition-all flex flex-col group"
    }, React.createElement("div", {
      className: "flex justify-between items-start mb-4 border-b border-white/5 pb-4"
    }, React.createElement("div", null, React.createElement("p", {
      className: "font-black text-white text-lg flex items-center gap-2"
    }, React.createElement(UserIcon, {
      className: "w-4 h-4 text-[#B5C8CB]"
    }), " ", client.name), React.createElement("p", {
      className: "text-xs text-[#65C6B4] font-mono font-bold mt-1 tracking-wider"
    }, client.serialId)), React.createElement("span", {
      className: "text-[10px] bg-white/10 px-2 py-1 rounded text-[#D6E2E2] font-bold"
    }, client.dateString)), React.createElement("div", {
      className: "mt-auto space-y-4"
    }, React.createElement("div", null, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-2 block"
    }, t('giftAmountLbl')), React.createElement("div", {
      className: "relative"
    }, React.createElement(DollarSignIcon, {
      className: `absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-2.5 w-4 h-4 text-[#65C6B4]`
    }), React.createElement("input", {
      type: "number",
      min: "0.01",
      step: "0.01",
      className: `glass-input w-full rounded-lg py-2 ${lang === 'ar' ? 'pr-9 pl-3' : 'pl-9 pr-3'} text-sm font-black text-[#65C6B4] focus:border-[#65C6B4] focus:shadow-[0_0_10px_rgba(101,198,180,0.2)]`,
      placeholder: "\u0645\u062B\u0627\u0644: 5",
      value: giftAmounts[client.serialId] || '',
      onChange: e => setGiftAmounts({
        ...giftAmounts,
        [client.serialId]: e.target.value
      })
    }))), React.createElement("div", {
      className: "flex gap-2 pt-2"
    }, React.createElement("button", {
      onClick: () => handleSendWelcomeGift(client),
      disabled: loading,
      className: "w-full bg-[#65C6B4]/20 text-[#65C6B4] hover:bg-[#65C6B4]/40 border border-[#65C6B4]/30 py-3 rounded-lg font-bold text-sm transition-colors flex justify-center items-center gap-2 shadow-[0_0_10px_rgba(101,198,180,0.1)]"
    }, React.createElement(GiftIcon, {
      className: "w-5 h-5"
    }), " \u0625\u0647\u062F\u0627\u0621 \u0627\u0644\u0631\u0635\u064A\u062F \u0648\u0625\u0631\u0633\u0627\u0644 \u0631\u0633\u0627\u0644\u0629 \u0648\u0627\u062A\u0633\u0627\u0628")))))))), adminViewSection === 'settings' && React.createElement("div", {
      className: "space-y-8"
    }, React.createElement("div", {
      className: "glass-card p-8 border-t-4 border-t-purple-500"
    }, React.createElement("h3", {
      className: "text-2xl font-black mb-4 text-white flex items-center gap-2"
    }, React.createElement(GiftIcon, {
      className: "text-[#65C6B4] w-8 h-8"
    }), " ", t('manageBonuses')), React.createElement("p", {
      className: "text-sm text-[#B5C8CB] mb-6"
    }, t('manageBonusesDesc')), React.createElement("div", {
      className: "flex flex-wrap gap-4 items-end mb-6 bg-black/30 p-4 rounded-xl border border-white/5"
    }, React.createElement("div", {
      className: "flex-1 min-w-[150px]"
    }, React.createElement("label", {
      className: "text-xs text-[#B5C8CB] font-bold mb-1 block"
    }, t('whenTopup')), React.createElement("input", {
      type: "number",
      className: "glass-input w-full rounded-xl py-3 px-4 font-bold",
      placeholder: "\u0645\u062B\u0627\u0644: 50",
      value: newTier.threshold,
      onChange: e => setNewTier({
        ...newTier,
        threshold: e.target.value
      })
    })), React.createElement("div", {
      className: "flex-1 min-w-[150px]"
    }, React.createElement("label", {
      className: "text-xs text-green-400 font-bold mb-1 block"
    }, t('bonusValue')), React.createElement("input", {
      type: "number",
      className: "glass-input w-full rounded-xl py-3 px-4 font-bold text-green-400",
      placeholder: "\u0645\u062B\u0627\u0644: 10",
      value: newTier.bonus,
      onChange: e => setNewTier({
        ...newTier,
        bonus: e.target.value
      })
    })), React.createElement("button", {
      onClick: () => {
        if (newTier.threshold && newTier.bonus) {
          setBonusTiers(prev => [...prev, {
            threshold: parseFloat(newTier.threshold),
            bonus: parseFloat(newTier.bonus)
          }].sort((a, b) => b.threshold - a.threshold));
          setNewTier({
            threshold: '',
            bonus: ''
          });
        }
      },
      className: "bg-[#65C6B4]/20 text-[#65C6B4] hover:bg-[#65C6B4]/30 px-6 py-3 rounded-xl font-bold border border-[#65C6B4]/30 transition-colors"
    }, t('addOfferBtn'))), React.createElement("div", {
      className: "space-y-3 mb-6"
    }, bonusTiers.sort((a, b) => b.threshold - a.threshold).map((tier, idx) => React.createElement("div", {
      key: idx,
      className: "flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10"
    }, React.createElement("div", {
      className: "font-bold text-sm"
    }, t('topupGet'), " ", React.createElement("span", {
      className: "text-[#E58B5B]"
    }, "$", tier.threshold), " ", React.createElement(ArrowRightIcon, {
      className: `inline w-4 h-4 mx-2 ${lang === 'ar' ? 'rotate-180' : ''}`
    }), " ", t('getBonus'), " ", React.createElement("span", {
      className: "text-green-400"
    }, "$", tier.bonus)), React.createElement("button", {
      onClick: () => setBonusTiers(bonusTiers.filter((_, i) => i !== idx)),
      className: "text-red-400 p-2 hover:bg-red-500/20 rounded-lg"
    }, React.createElement(Trash2Icon, {
      className: "w-4 h-4"
    }))))), React.createElement("button", {
      onClick: handleSaveBonusTiers,
      disabled: loading,
      className: "w-full bg-[#166558]/80 hover:bg-[#166558] text-white py-3 rounded-xl font-bold transition-colors"
    }, t('saveOffersBtn'))), React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-2 gap-8"
    }, React.createElement("div", {
      className: "glass-card p-8 border-t-4 border-t-[#E58B5B]"
    }, React.createElement("h3", {
      className: "text-2xl font-black mb-4 text-white flex items-center gap-2"
    }, React.createElement(DollarSignIcon, {
      className: "text-[#E58B5B] w-8 h-8"
    }), " Rate (USD/SYP)"), React.createElement("div", {
      className: "flex flex-col sm:flex-row gap-4 items-center"
    }, React.createElement("input", {
      type: "number",
      className: "glass-input w-full rounded-xl py-4 px-4 text-xl font-black text-white",
      value: newExchangeRateInput,
      onChange: e => setNewExchangeRateInput(e.target.value)
    }), React.createElement("button", {
      onClick: handleUpdateExchangeRate,
      disabled: loading,
      className: "btn-cyan px-10 py-4 rounded-xl font-bold flex justify-center items-center gap-2"
    }, "\u062D\u0641\u0638")))), React.createElement("div", {
      className: "glass-card p-8 border-t-4 border-t-red-500"
    }, React.createElement("h3", {
      className: "text-2xl font-black mb-6 text-white flex items-center gap-2"
    }, React.createElement(SettingsIcon, {
      className: "text-red-400 w-8 h-8"
    }), " \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0646\u0638\u0627\u0645 \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062A\u0642\u062F\u0645\u0629"), React.createElement("div", {
      className: "grid grid-cols-1 md:grid-cols-2 gap-6"
    }, React.createElement("div", {
      className: "bg-black/30 p-6 rounded-xl border border-white/5"
    }, React.createElement("h4", {
      className: "font-bold text-emerald-400 mb-2"
    }, "تقرير العملاء والطلبات"), React.createElement("p", {
      className: "text-xs text-[#B5C8CB] mb-4"
    }, "تصدير البيانات المحملة فقط. لا يصلح هذا التقرير لاستعادة النظام."), React.createElement("button", {
      onClick: handleExportData,
      disabled: loading,
      className: "w-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 py-3 rounded-lg font-bold flex items-center justify-center gap-2"
    }, React.createElement(DownloadIcon, {
      className: "w-5 h-5"
    }), " تنزيل CSV")), React.createElement("div", {
      className: "bg-black/30 p-6 rounded-xl border border-red-500/10"
    }, React.createElement("h4", {
      className: "font-bold text-red-500 mb-2"
    }, "\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0636\u0628\u0637 \u0627\u0644\u0645\u0635\u0646\u0639"), React.createElement("p", {
      className: "text-xs text-[#B5C8CB] mb-4"
    }, "\u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621 \u0633\u064A\u0642\u0648\u0645 \u0628\u062D\u0630\u0641 ", React.createElement("span", {
      className: "text-red-400 font-bold"
    }, "\u062C\u0645\u064A\u0639"), " \u0627\u0644\u0639\u0645\u0644\u0627\u0621\u060C \u0627\u0644\u0637\u0644\u0628\u0627\u062A\u060C \u0648\u0627\u0644\u062E\u062F\u0645\u0627\u062A \u0646\u0647\u0627\u0626\u064A\u0627\u064B \u0645\u0646 \u0642\u0627\u0639\u062F\u0629 \u0628\u064A\u0627\u0646\u0627\u062A Firebase."), React.createElement("button", {
      onClick: handleFactoryReset,
      disabled: loading,
      className: "w-full bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/40 py-3 rounded-lg font-bold flex items-center justify-center gap-2"
    }, React.createElement(Trash2Icon, {
      className: "w-5 h-5"
    }), " \u0645\u0633\u062D \u0643\u0627\u0641\u0629 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0646\u0638\u0627\u0645"))))));
  };
  return React.createElement("div", {
    className: "relative min-h-screen selection:bg-[#E58B5B]/30 flex flex-col"
  }, React.createElement("style", null, customStyles), React.createElement("div", {
    className: "tech-animated-bg"
  }), React.createElement("div", {
    className: "glowing-orb"
  }), React.createElement("div", {
    className: "glowing-orb-2"
  }), renderWelcomePromo(), renderDialog(), toastMessage && React.createElement("div", {
    className: "fixed top-6 right-1/2 translate-x-1/2 z-[9999] glass-card bg-green-900/40 border-green-500/50 px-6 py-4 flex items-center gap-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
  }, React.createElement(CheckCircleIcon, {
    className: "text-green-400 w-6 h-6"
  }), React.createElement("span", {
    className: "font-bold text-sm text-white"
  }, toastMessage)), liveNotification && !showAdminLogin && currentView === 'mainHub' && React.createElement("div", {
    className: `fixed bottom-6 ${lang === 'ar' ? 'left-6' : 'right-6'} z-[9998] live-notification-card rounded-2xl p-4 w-[320px] flex items-center gap-4 cursor-default transition-transform duration-300 hover:scale-105`
  }, React.createElement("div", {
    className: "shrink-0 w-12 h-12 rounded-2xl bg-[#65C6B4]/10 border border-[#65C6B4]/30 flex items-center justify-center relative overflow-hidden shadow-[0_0_15px_rgba(101,198,180,0.2)]"
  }, React.createElement("div", {
    className: "absolute inset-0 bg-[#65C6B4]/20 animate-ping rounded-2xl"
  }), React.createElement(ActivityIcon, {
    className: "w-6 h-6 text-[#65C6B4] relative z-10"
  })), React.createElement("div", {
    className: "flex-1 overflow-hidden"
  }, React.createElement("p", {
    className: "text-[#D6E2E2] text-xs font-bold mb-1 flex justify-between items-center gap-2"
  }, React.createElement("span", {
    className: "truncate"
  }, liveNotification.message), React.createElement("span", {
    className: "text-[#65C6B4] text-[10px] shrink-0 whitespace-nowrap"
  }, liveNotification.time)), React.createElement("p", {
    className: "text-white text-sm font-black truncate",
    dir: "auto"
  }, liveNotification.service))), isCartOpen && renderCartModal(), React.createElement("div", {
    className: "flex-grow"
  }, currentView === 'login' && !showAdminLogin && renderLogin(), currentView === 'register' && !showAdminLogin && renderRegister(), currentView === 'about' && !showAdminLogin && renderAbout(), currentView === 'terms' && !showAdminLogin && renderTerms(), currentView === 'wallet' && !showAdminLogin && renderWallet(), currentView === 'mainHub' && !activeCategory && !showAdminLogin && renderMainHub(), currentView === 'mainHub' && activeCategory && !showAdminLogin && renderCategoryView(), isAdmin && currentView === 'adminDashboard' && renderAdminDashboard()), showAdminLogin && currentView !== 'adminDashboard' && React.createElement("div", {
    className: "fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-[fadeIn_0.3s_ease-out]"
  }, React.createElement("div", {
    className: "glass-card w-full max-w-sm p-8 text-center border-red-500/50 shadow-[0_0_40px_rgba(239,68,68,0.2)]"
  }, React.createElement(LockIcon, {
    className: "w-10 h-10 text-red-500 mx-auto mb-4"
  }), React.createElement("h3", {
    className: "text-xl font-bold mb-2"
  }, t('adminGateway')), React.createElement("p", {
    className: "text-sm text-[#B5C8CB] mb-6"
  }, lang === 'ar' ? 'أدخل بريد المسؤول وكلمة مرور Firebase' : lang === 'tr' ? 'Yönetici e-postası ve Firebase şifresi' : 'Administrator email and Firebase password'), React.createElement("form", {
    onSubmit: handleAdminLogin
  }, React.createElement("input", {
    type: "email",
    name: "email",
    autoComplete: "username",
    required: true,
    placeholder: "Email",
    className: "glass-input w-full rounded-xl p-3 mb-4"
  }), React.createElement("input", {
    type: "password",
    required: true,
    autoComplete: "current-password",
    placeholder: "Password",
    className: "glass-input w-full rounded-xl py-3 text-center tracking-widest font-bold mb-4",
    value: adminPin,
    onChange: e => setAdminPin(e.target.value)
  }), React.createElement("div", {
    className: "flex gap-2"
  }, React.createElement("button", {
    type: "button",
    onClick: () => setShowAdminLogin(false),
    className: "flex-1 py-3 rounded-xl border border-white/10 text-[#B5C8CB]"
  }, t('cancel')), React.createElement("button", {
    type: "submit",
    disabled: loading,
    className: "flex-1 bg-red-500/20 text-red-400 font-bold py-3 rounded-xl border border-red-500/30"
  }, t('safeLogin')))))));
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App, null));
