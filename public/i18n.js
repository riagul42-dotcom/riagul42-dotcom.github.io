(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(root);
  else root.DailyMartI18n = factory(root);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (global) {
  'use strict';

  const STORAGE_KEY = 'daily_mart_locale';
  const BENGALI_DIGITS = '০১২৩৪৫৬৭৮৯';
  const doc = global.document || null;

  // Defaults remain immutable; admin-supplied translations live in overrides.
  const defaults = Object.freeze({
    'brand.name': { bn: 'Daily Mart', en: 'Daily Mart' },
    'brand.tagline': { bn: 'প্রতিদিনের ব্র্যান্ড', en: 'EVERYDAY BRANDS' },
    'brand.adminConsole': { bn: 'অ্যাডমিন কনসোল', en: 'ADMIN CONSOLE' },

    'common.yes': { bn: 'হ্যাঁ', en: 'Yes' },
    'common.no': { bn: 'না', en: 'No' },
    'common.save': { bn: 'সংরক্ষণ করুন', en: 'Save' },
    'common.cancel': { bn: 'বাতিল', en: 'Cancel' },
    'common.close': { bn: 'বন্ধ করুন', en: 'Close' },
    'common.delete': { bn: 'ডিলিট করুন', en: 'Delete' },
    'common.edit': { bn: 'এডিট', en: 'Edit' },
    'common.view': { bn: 'দেখুন', en: 'View' },
    'common.viewAll': { bn: 'সব দেখুন', en: 'View all' },
    'common.search': { bn: 'খুঁজুন', en: 'Search' },
    'common.send': { bn: 'পাঠান', en: 'Send' },
    'common.retry': { bn: 'আবার চেষ্টা করুন', en: 'Try again' },
    'common.back': { bn: 'ফিরে যান', en: 'Go back' },
    'common.backHome': { bn: 'হোমে ফিরে যান', en: 'Back to home' },
    'common.apply': { bn: 'প্রয়োগ করুন', en: 'Apply' },
    'common.clear': { bn: 'মুছুন', en: 'Clear' },
    'common.remove': { bn: 'সরান', en: 'Remove' },
    'common.add': { bn: 'যোগ করুন', en: 'Add' },
    'common.update': { bn: 'আপডেট', en: 'Update' },
    'common.download': { bn: 'ডাউনলোড', en: 'Download' },
    'common.upload': { bn: 'আপলোড', en: 'Upload' },
    'common.export': { bn: 'এক্সপোর্ট', en: 'Export' },
    'common.loading': { bn: 'লোড হচ্ছে...', en: 'Loading...' },
    'common.loadingData': { bn: 'তথ্য লোড হচ্ছে...', en: 'Loading data...' },
    'common.saving': { bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...' },
    'common.free': { bn: 'ফ্রি', en: 'Free' },
    'common.optional': { bn: 'ঐচ্ছিক', en: 'Optional' },
    'common.optionalShort': { bn: '(ঐচ্ছিক)', en: '(optional)' },
    'common.productsLoading': { bn: 'পণ্য আনছে...', en: 'Loading products...' },
    'common.notProvided': { bn: 'দেওয়া হয়নি', en: 'Not provided' },
    'common.all': { bn: 'সব', en: 'All' },
    'common.home': { bn: 'হোম', en: 'Home' },
    'common.language': { bn: 'ভাষা', en: 'Language' },
    'common.selectLanguage': { bn: 'ভাষা নির্বাচন করুন', en: 'Select language' },
    'common.bengali': { bn: 'বাংলা', en: 'Bangla' },
    'common.english': { bn: 'ইংরেজি', en: 'English' },
    'common.product': { bn: 'পণ্য', en: 'Product' },
    'common.category': { bn: 'ক্যাটাগরি', en: 'Category' },
    'common.price': { bn: 'দাম', en: 'Price' },
    'common.stock': { bn: 'স্টক', en: 'Stock' },
    'common.rating': { bn: 'রেটিং', en: 'Rating' },
    'common.action': { bn: 'অ্যাকশন', en: 'Action' },
    'common.customer': { bn: 'কাস্টমার', en: 'Customer' },
    'common.order': { bn: 'অর্ডার', en: 'Order' },
    'common.date': { bn: 'তারিখ', en: 'Date' },
    'common.total': { bn: 'মোট', en: 'Total' },
    'common.subtotal': { bn: 'সাবটোটাল', en: 'Subtotal' },
    'common.delivery': { bn: 'ডেলিভারি', en: 'Delivery' },
    'common.payment': { bn: 'পেমেন্ট', en: 'Payment' },
    'common.status': { bn: 'স্ট্যাটাস', en: 'Status' },
    'common.name': { bn: 'নাম', en: 'Name' },
    'common.mobile': { bn: 'মোবাইল', en: 'Mobile' },
    'common.email': { bn: 'ইমেইল', en: 'Email' },
    'common.address': { bn: 'ঠিকানা', en: 'Address' },
    'common.description': { bn: 'বিবরণ', en: 'Description' },
    'common.quantity': { bn: 'পরিমাণ', en: 'Quantity' },
    'common.message': { bn: 'মেসেজ', en: 'Message' },
    'common.you': { bn: 'আপনি', en: 'You' },
    'common.open': { bn: 'খোলা', en: 'Open' },
    'common.closed': { bn: 'বন্ধ', en: 'Closed' },
    'common.atCheckout': { bn: 'চেকআউটে', en: 'At checkout' },
    'common.countProducts': { bn: '{count}টি পণ্য', en: '{count} products' },
    'common.countProductOne': { bn: '{count}টি পণ্য', en: '{count} product' },
    'common.countCustomers': { bn: '{count} জন', en: '{count} customers' },
    'common.countOrders': { bn: '{count} অর্ডার', en: '{count} orders' },
    'common.countReviews': { bn: '{count}টি রিভিউ', en: '{count} reviews' },
    'common.discountPercent': { bn: '{percent}% ছাড়', en: '{percent}% off' },
    'common.deliveryInMinutes': { bn: '৪০–৬০ মিনিটে ডেলিভারি', en: 'Delivery in 40–60 minutes' },
    'common.deliveryWithinMinutes': { bn: '৪০–৬০ মিনিটের ভিতরে ডেলিভারি', en: 'Delivery within 40–60 minutes' },
    'common.serverError': { bn: 'কিছু সমস্যা হয়েছে।', en: 'Something went wrong.' },
    'common.connectionError': { bn: 'সার্ভারের সঙ্গে সংযোগ করা যায়নি।', en: 'Could not connect to the server.' },
    'error.oops': { bn: 'ওহো!', en: 'Oops!' },
    'error.pageLoad': { bn: 'পেজটি লোড করা যায়নি।', en: 'Could not load this page.' },
    'error.notFoundCode': { bn: '৪০৪', en: '404' },
    'error.pageNotFound': { bn: 'পেজটি পাওয়া যায়নি', en: 'Page not found' },
    'error.pageNotFoundDescription': { bn: 'লিংকটি পরিবর্তিত হয়েছে বা পেজটি আর নেই।', en: 'The link has changed or the page is no longer available.' },
    'error.insufficientStock': { bn: 'পর্যাপ্ত স্টক নেই।', en: 'Not enough stock.' },
    'error.adminPermission': { bn: 'এই অ্যাকাউন্টে অ্যাডমিন অনুমতি নেই।', en: 'This account does not have admin permission.' },

    'announcement.text': { bn: 'যেকোনো পণ্যে ৪০–৬০ মিনিটের ভিতরে ডেলিভারি', en: 'Delivery within 40–60 minutes on every product' },

    'nav.home': { bn: 'হোম', en: 'Home' },
    'nav.shop': { bn: 'শপ', en: 'Shop' },
    'nav.allProducts': { bn: 'সব পণ্য', en: 'All products' },
    'nav.electronics': { bn: 'ইলেকট্রিক পণ্য', en: 'Electronics' },
    'nav.women': { bn: 'মেয়েদের পণ্য', en: "Women's products" },
    'nav.men': { bn: 'ছেলেদের পণ্য', en: "Men's products" },
    'nav.makeup': { bn: 'মেকআপ', en: 'Makeup' },
    'nav.skincare': { bn: 'স্কিন কেয়ার', en: 'Skincare' },
    'nav.haircare': { bn: 'হেয়ার কেয়ার', en: 'Haircare' },
    'nav.fragrance': { bn: 'পারফিউম', en: 'Fragrance' },
    'nav.fragranceBodySpray': { bn: 'পারফিউম ও বডি স্প্রে', en: 'Fragrance & body spray' },
    'nav.accessories': { bn: 'বিউটি এক্সেসরিজ', en: 'Beauty accessories' },
    'nav.offers': { bn: 'অফার', en: 'Offers' },
    'nav.offersDiscounts': { bn: 'অফার ও ডিসকাউন্ট', en: 'Offers & discounts' },
    'nav.orderTracking': { bn: 'অর্ডার ট্র্যাকিং', en: 'Order tracking' },
    'nav.contact': { bn: 'যোগাযোগ', en: 'Contact' },
    'nav.newProducts': { bn: 'নতুন পণ্য', en: 'New products' },
    'nav.androidApp': { bn: 'অ্যান্ড্রয়েড অ্যাপ', en: 'Android app' },
    'nav.account': { bn: 'অ্যাকাউন্ট', en: 'Account' },
    'nav.cart': { bn: 'কার্ট', en: 'Cart' },
    'nav.myAccount': { bn: 'আমার অ্যাকাউন্ট', en: 'My account' },
    'nav.mainMenu': { bn: 'প্রধান মেনু', en: 'Main menu' },
    'nav.mobileNavigation': { bn: 'মোবাইল নেভিগেশন', en: 'Mobile navigation' },

    'download.pageTitle': { bn: 'Daily Mart Android APK ডাউনলোড', en: 'Download Daily Mart Android APK' },
    'download.heading': { bn: 'Daily Mart Android অ্যাপ', en: 'Daily Mart Android app' },
    'download.description': { bn: 'আপনার কম্পিউটার বা মোবাইল ব্রাউজার থেকে Daily Mart-এর Android APK ডাউনলোড করুন।', en: 'Download the Daily Mart Android APK from your computer or mobile browser.' },
    'download.button': { bn: 'APK ডাউনলোড করুন', en: 'Download APK' },
    'download.version': { bn: 'সংস্করণ {version}', en: 'Version {version}' },
    'download.requirement': { bn: 'Android 6.0 বা তার পরের সংস্করণ প্রয়োজন।', en: 'Requires Android 6.0 or later.' },
    'download.installTitle': { bn: 'ইনস্টল করার নিয়ম', en: 'Installation steps' },
    'download.installStep1': { bn: 'ডাউনলোড করা APK ফাইলটি খুলুন।', en: 'Open the downloaded APK file.' },
    'download.installStep2': { bn: 'প্রয়োজনে “অজানা সোর্স থেকে ইনস্টল” অনুমতি দিন।', en: 'If prompted, allow installation from unknown sources.' },
    'download.installStep3': { bn: 'Install চাপুন এবং Daily Mart খুলুন।', en: 'Tap Install, then open Daily Mart.' },
    'download.openWebsite': { bn: 'ওয়েবসাইট খুলুন', en: 'Open website' },
    'download.shareTitle': { bn: 'এই ডাউনলোড লিংকটি অন্য ডিভাইসে খুলুন', en: 'Open this download link on another device' },
    'download.copyLink': { bn: 'লিংক কপি করুন', en: 'Copy link' },
    'download.linkCopied': { bn: 'লিংক কপি হয়েছে।', en: 'Link copied.' },
    'download.copyManual': { bn: 'লিংকটি নির্বাচন করা হয়েছে—এখন কপি করুন।', en: 'Link selected—copy it now.' },
    'download.temporaryNote': { bn: 'এই লিংক অস্থায়ী HTTPS টানেলের; টানেল চালু থাকা পর্যন্ত কাজ করবে।', en: 'This link uses a temporary HTTPS tunnel and works while the tunnel is running.' },

    'category.makeup': { bn: 'মেকআপ', en: 'Makeup' },
    'category.skincare': { bn: 'স্কিন কেয়ার', en: 'Skincare' },
    'category.haircare': { bn: 'হেয়ার কেয়ার', en: 'Haircare' },
    'category.fragrance': { bn: 'পারফিউম ও বডি স্প্রে', en: 'Fragrance & body spray' },
    'category.accessories': { bn: 'বিউটি এক্সেসরিজ', en: 'Beauty accessories' },
    'category.women': { bn: 'মেয়েদের পণ্য', en: "Women's products" },
    'category.men': { bn: 'ছেলেদের পণ্য', en: "Men's products" },
    'category.electronics': { bn: 'ইলেকট্রিক পণ্য', en: 'Electronics' },
    'category.all': { bn: 'সব ক্যাটাগরি', en: 'All categories' },

    'header.menuOpen': { bn: 'মেনু খুলুন', en: 'Open menu' },
    'header.searchPlaceholderLong': { bn: 'লিপস্টিক, সিরাম, Wi-Fi রাউটার খুঁজুন...', en: 'Search lipstick, serum, Wi-Fi routers...' },
    'header.searchPlaceholderShort': { bn: 'পণ্য খুঁজুন...', en: 'Search products...' },
    'header.searchAria': { bn: 'পণ্য খুঁজুন', en: 'Search products' },
    'header.accountAria': { bn: 'অ্যাকাউন্ট', en: 'Account' },
    'header.cartAria': { bn: 'কার্ট দেখুন', en: 'View cart' },
    'header.brandHomeAria': { bn: 'Daily Mart হোম', en: 'Daily Mart home' },

    'footer.description': { bn: 'বিভিন্ন ব্র্যান্ডের পণ্য, আপনার প্রতিদিনের প্রয়োজন এক জায়গায়।', en: 'Products from different brands, all your everyday needs in one place.' },
    'footer.quickLinks': { bn: 'দ্রুত লিংক', en: 'Quick links' },
    'footer.customerSupport': { bn: 'গ্রাহক সহায়তা', en: 'Customer support' },
    'footer.contactUs': { bn: 'যোগাযোগ করুন', en: 'Contact us' },
    'footer.privacyPolicy': { bn: 'গোপনীয়তা নীতি', en: 'Privacy policy' },
    'footer.returnPolicy': { bn: 'রিটার্ন ও রিফান্ড নীতি', en: 'Return & refund policy' },
    'footer.talkToUs': { bn: 'আমাদের সাথে কথা বলুন', en: 'Talk to us' },
    'footer.hours': { bn: 'শনি–বৃহস্পতি: সকাল ১০টা – রাত ৮টা', en: 'Saturday–Thursday: 10:00 AM – 8:00 PM' },
    'footer.copyright': { bn: '© {year} Daily Mart. সর্বস্বত্ব সংরক্ষিত।', en: '© {year} Daily Mart. All rights reserved.' },

    'home.pageTitle': { bn: 'Daily Mart — আপনার প্রতিদিনের ব্র্যান্ডের মার্ট', en: 'Daily Mart — Your everyday brand mart' },
    'home.metaDescription': { bn: 'Daily Mart-এ বিভিন্ন ব্র্যান্ডের পণ্য অনলাইনে অর্ডার করুন। ৪০–৬০ মিনিটের ভিতরে ডেলিভারি।', en: 'Order products from different brands online at Daily Mart. Delivery within 40–60 minutes.' },
    'home.welcome': { bn: 'Daily Mart-তে স্বাগতম...', en: 'Welcome to Daily Mart...' },
    'home.eyebrowEveryday': { bn: 'আপনার দৈনন্দিন মার্ট', en: 'Your everyday mart' },
    'home.eyebrowPicks': { bn: 'Daily Mart-এর বাছাই', en: 'Daily Mart picks' },
    'home.eyebrowTech': { bn: 'Daily Mart স্টাইলে স্মার্ট জীবন', en: 'Smart living, Daily Mart style' },
    'home.eyebrowTechShort': { bn: 'Daily Mart টেক', en: 'Daily Mart Tech' },
    'home.eyebrowOffers': { bn: 'Daily Mart অফার', en: 'Daily Mart offers' },
    'home.eyebrowCategories': { bn: 'ক্যাটাগরি অনুযায়ী কিনুন', en: 'Shop by category' },
    'home.eyebrowStories': { bn: 'কাস্টমারের অভিজ্ঞতা', en: 'Customer stories' },
    'home.heroEveryday': { bn: 'প্রতিদিনের', en: 'Everyday' },
    'home.heroEverything': { bn: 'সব পণ্য,', en: 'everything,' },
    'home.heroOnePlace': { bn: 'এক জায়গায়।', en: 'in one place.' },
    'home.heroDescription': { bn: 'বিউটি থেকে ইলেকট্রিক—বিভিন্ন ব্র্যান্ডের {count}টি পণ্যে আপনার প্রতিদিনের সব প্রয়োজন।', en: 'From beauty to electronics, find everything you need among {count} products from different brands.' },
    'home.heroDelivery': { bn: '৪০–৬০ মিনিটের ভিতরে ডেলিভারি।', en: 'Delivery within 40–60 minutes.' },
    'home.heroViewCollection': { bn: 'কালেকশন দেখুন', en: 'View collection' },
    'home.heroElectronics': { bn: 'ইলেকট্রিক পণ্য', en: 'Electronics' },
    'home.heroOriginal': { bn: 'অরিজিনাল পণ্য', en: 'Original products' },
    'home.heroEasyReturns': { bn: 'সহজ রিটার্ন', en: 'Easy returns' },
    'home.heroVisualAria': { bn: 'Daily Mart মাল্টি-ব্র্যান্ড কালেকশন', en: 'Daily Mart multi-brand collection' },
    'home.heroRating': { bn: '৪.৮/৫ রেটিং', en: '4.8/5 rating' },
    'home.heroRatingNote': { bn: 'গ্রাহকদের পছন্দ', en: 'Loved by customers' },
    'home.heroDeliveryTime': { bn: '৪০–৬০ মিনিটে', en: '40–60 minutes' },
    'home.heroFastDelivery': { bn: 'দ্রুত ডেলিভারি', en: 'Fast delivery' },
    'home.trustOriginal': { bn: '১০০% অরিজিনাল', en: '100% original' },
    'home.trustVerified': { bn: 'যাচাই করা পণ্য', en: 'Verified products' },
    'home.trustNationwide': { bn: 'সারাদেশে', en: 'Nationwide' },
    'home.trustReturnWindow': { bn: '৭ দিনের মধ্যে', en: 'Within 7 days' },
    'home.trustSupport': { bn: 'গ্রাহক সহায়তা', en: 'Customer support' },
    'home.trustAlways': { bn: 'আপনার পাশে সবসময়', en: 'Always here for you' },
    'home.categoriesTitleFirst': { bn: 'আপনার পছন্দ,', en: 'Your choice,' },
    'home.categoriesTitleSecond': { bn: 'আপনার সবকিছু', en: 'your everything' },
    'home.categoriesSubtitle': { bn: 'বিউটি, পার্সোনাল কেয়ার, ইলেকট্রিক ও দৈনন্দিন পণ্য এক জায়গায়', en: 'Beauty, personal care, electronics and everyday products in one place' },
    'home.categoryProductCount': { bn: '{count}টি পণ্য', en: '{count} products' },
    'home.electronicsSubtitle': { bn: 'Wi-Fi রাউটার থেকে স্মার্ট গ্যাজেট—প্রতিদিনের কাজ আরও সহজ করুন।', en: 'From Wi-Fi routers to smart gadgets, make everyday tasks easier.' },
    'home.electronicsViewAll': { bn: 'সব {count}টি দেখুন', en: 'View all {count}' },
    'home.electronicsFeatureTitle': { bn: 'স্মার্ট ডিভাইসের নির্ভরযোগ্য সঙ্গী', en: 'A reliable partner for smart devices' },
    'home.electronicsFeatureDescription': { bn: 'ইন্টারনেট, চার্জিং, নিরাপত্তা ও বিনোদন—সবকিছু এক জায়গায়।', en: 'Internet, charging, security and entertainment—all in one place.' },
    'home.electronicsRouters': { bn: 'Wi-Fi রাউটার ও মেশ সিস্টেম', en: 'Wi-Fi routers & mesh systems' },
    'home.electronicsCharging': { bn: 'চার্জার, ক্যাবল ও পাওয়ার ব্যাংক', en: 'Chargers, cables & power banks' },
    'home.electronicsSmartHome': { bn: 'স্মার্ট হোম ও গ্যাজেট', en: 'Smart home & gadgets' },
    'home.electronicsCollection': { bn: 'ইলেকট্রিক কালেকশন', en: 'Electronics collection' },
    'home.newArrivalsTitle': { bn: 'নতুন এসেছে', en: 'New arrivals' },
    'home.newArrivalsSubtitle': { bn: 'আপনার পছন্দের নতুন সঙ্গী', en: 'New finds for your everyday life' },
    'home.promoTitle': { bn: 'দারুণ অফার', en: 'Great offers' },
    'home.promoEveryday': { bn: 'প্রতিদিনের পণ্যে', en: 'On everyday products' },
    'home.promoDescription': { bn: 'বিভিন্ন ব্র্যান্ডের পণ্যে সীমিত সময়ের অফার। আজই অর্ডার করুন।', en: 'Limited-time offers on products from different brands. Order today.' },
    'home.couponLabel': { bn: 'অফার কোড', en: 'Offer code' },
    'home.couponCode': { bn: 'DAILYMART', en: 'DAILYMART' },
    'home.promoViewOffers': { bn: 'অফার দেখুন', en: 'View offers' },
    'home.offerImageAlt': { bn: 'অফার পণ্য', en: 'Offer product' },
    'home.promoDiscount': { bn: '২৫%', en: 'Up to 25%' },
    'home.promoDiscountSuffix': { bn: 'পর্যন্ত ছাড়', en: 'off' },
    'home.popularTitle': { bn: 'জনপ্রিয় পণ্য', en: 'Popular products' },
    'home.popularSubtitle': { bn: 'Daily Mart গ্রাহকদের সবচেয়ে পছন্দের তালিকা', en: 'The most-loved picks from Daily Mart customers' },
    'home.offersSubtitle': { bn: 'যত্নে বাছাই করা পণ্যে দারুণ ছাড়', en: 'Great savings on carefully selected products' },
    'home.testimonialsEyebrow': { bn: 'গ্রাহকদের অভিজ্ঞতা', en: 'Customer stories' },
    'home.testimonialsTitle': { bn: 'গ্রাহকদের কথা', en: 'What our customers say' },
    'home.testimonialsSubtitle': { bn: 'Daily Mart-এর সঙ্গে প্রতিদিনের শপিং সহজ', en: 'Everyday shopping made simple with Daily Mart' },
    'home.testimonialNusratQuote': { bn: '“পণ্যের প্যাকেটিং ও ৪০–৬০ মিনিটের ডেলিভারি দুটোই দারুণ। অর্ডার করার সঙ্গে সঙ্গেই পেয়ে গেছি।”', en: '“The packaging and 40–60 minute delivery were both excellent. I received my order right away.”' },
    'home.testimonialNusratName': { bn: 'নুসরাত জাহান', en: 'নুসরাত জাহান' },
    'home.testimonialNusratCity': { bn: 'ঢাকা', en: 'Dhaka' },
    'home.testimonialTaniaQuote': { bn: '“ওয়াই-ফাই রাউটার ঠিকমতো কাজ করছে। পণ্যের বিবরণও পরিষ্কার ছিল, ডেলিভারিও দ্রুত পেয়েছি।”', en: '“The Wi-Fi router works well. The product details were clear and delivery was quick.”' },
    'home.testimonialTaniaName': { bn: 'তানিয়া রহমান', en: 'তানিয়া রহমান' },
    'home.testimonialTaniaCity': { bn: 'চট্টগ্রাম', en: 'Chattogram' },
    'home.testimonialSadiaQuote': { bn: '“অ্যাকাউন্টে গিয়ে অর্ডার ট্র্যাক করা খুব সহজ। কাস্টমার সার্ভিসও খুব ভালো।”', en: '“Tracking my order from my account is very easy. Customer service is excellent too.”' },
    'home.testimonialSadiaName': { bn: 'সাদিয়া ইসলাম', en: 'সাদিয়া ইসলাম' },
    'home.testimonialSadiaCity': { bn: 'সিলেট', en: 'Sylhet' },
    'home.newsletterTitle': { bn: 'পছন্দের পণ্য বাছাইয়ে সাহায্য দরকার?', en: 'Need help choosing the right product?' },
    'home.newsletterSubtitle': { bn: 'আমাদের সাপোর্ট টিমের সঙ্গে সরাসরি কথা বলুন।', en: 'Talk directly with our support team.' },
    'home.newsletterContact': { bn: 'যোগাযোগ করুন', en: 'Contact us' },

    'product.outOfStock': { bn: 'স্টক শেষ', en: 'Out of stock' },
    'product.addToCart': { bn: 'কার্টে যোগ করুন', en: 'Add to cart' },
    'product.quickView': { bn: 'দ্রুত দেখুন', en: 'Quick view' },
    'product.inStock': { bn: 'স্টকে আছে — {count}টি', en: 'In stock — {count} available' },
    'product.taxIncluded': { bn: 'সব ধরনের কর অন্তর্ভুক্ত', en: 'All taxes included' },
    'product.deliveryReturns': { bn: 'ডেলিভারি ও রিটার্ন', en: 'Delivery & returns' },
    'product.originalGuarantee': { bn: 'অরিজিনাল পণ্যের নিশ্চয়তা', en: 'Original product guarantee' },
    'product.fastSupport': { bn: 'দ্রুত কাস্টমার সাপোর্ট', en: 'Fast customer support' },
    'product.imageColorNote': { bn: 'পণ্যের ছবি বাস্তব পণ্যের সঙ্গে সামান্য আলো বা রঙের পার্থক্য হতে পারে', en: 'The product image may differ slightly from the actual item in light or colour' },
    'product.imageNotUploaded': { bn: 'পণ্যের ছবি এখনো আপলোড হয়নি', en: 'No product image has been uploaded yet' },
    'product.descriptionLoading': { bn: 'পণ্যের বিবরণ আনছে...', en: 'Loading product details...' },
    'product.easyReturns': { bn: '৭ দিনের মধ্যে সহজ রিটার্ন', en: 'Easy returns within 7 days' },
    'product.decreaseQuantity': { bn: 'পরিমাণ কমান', en: 'Decrease quantity' },
    'product.increaseQuantity': { bn: 'পরিমাণ বাড়ান', en: 'Increase quantity' },
    'product.buyNow': { bn: 'এখনই অর্ডার করুন', en: 'Buy now' },
    'product.fullDetails': { bn: 'সম্পূর্ণ বিবরণ দেখুন', en: 'View full details' },
    'product.relatedTitle': { bn: 'আপনার পছন্দ হতে পারে', en: 'You may also like' },
    'product.relatedSubtitle': { bn: 'একই ক্যাটাগরির আরও পণ্য', en: 'More products in this category' },
    'product.usageElectronics': { bn: 'ব্যবহারের আগে মডেল, ভোল্টেজ ও কম্প্যাটিবিলিটি দেখে নিন। সংযুক্ত থাকলে ইন্টারনেট বা পাওয়ার সাপ্লাই যাচাই করুন এবং নির্দেশনা অনুসরণ করুন।', en: 'Check the model, voltage and compatibility before use. If connected, check the internet or power supply and follow the instructions.' },
    'product.usageFashion': { bn: 'অর্ডারের আগে সাইজ, কালার ও ম্যাটেরিয়াল দেখে নিন। ব্যবহারের পর প্যাকেটের যত্নসংক্রান্ত নির্দেশনা অনুসরণ করুন।', en: 'Check the size, colour and material before ordering. Follow the care instructions on the packet after use.' },
    'product.usageAccessories': { bn: 'ব্যবহারের আগে পণ্যের ম্যাটেরিয়াল, আকার ও কম্প্যাটিবিলিটি দেখে নিন। নির্দেশনা অনুসরণ করে ব্যবহার করুন।', en: 'Check the material, size and compatibility before use. Follow the instructions.' },
    'product.usageBeauty': { bn: 'পণ্যটি ব্যবহারের আগে প্যাকেটিং ও মেয়াদ তারিখ দেখে নিন। ত্বক সংবেদনশীল হলে প্রথমে ছোট অংশে প্যাচ টেস্ট করুন।', en: 'Check the packaging and expiry date before use. If you have sensitive skin, patch test on a small area first.' },
    'product.usageGeneral': { bn: 'পণ্যটি ব্যবহারের আগে প্যাকেটিং ও মেয়াদ তারিখ দেখে নিন এবং প্যাকেটের নির্দেশনা অনুসরণ করুন।', en: 'Check the packaging and expiry date before use, and follow the instructions on the packet.' },
    'product.deliveryTabDescription': { bn: 'যেকোনো পণ্য ৪০–৬০ মিনিটের ভিতরে ডেলিভারি দেওয়া হয়। {threshold}+ অর্ডারে ঢাকার ভিতরে ফ্রি ডেলিভারি রয়েছে।', en: 'Every product is delivered within 40–60 minutes. Delivery is free inside Dhaka on orders of {threshold} or more.' },
    'product.deliveryTabReturns': { bn: 'পণ্য পাওয়ার ৭ দিনের মধ্যে শর্তসাপেক্ষ রিটার্ন করা যায়। বিস্তারিত জানতে Return Policy দেখুন।', en: 'Products can be returned within 7 days of delivery, subject to conditions. See the Return Policy for details.' },
    'product.badgeNew': { bn: 'নতুন', en: 'New' },
    'product.badgeBestseller': { bn: 'বেস্টসেলার', en: 'Bestseller' },
    'product.badgeLimited': { bn: 'লিমিটেড', en: 'Limited' },
    'product.badgeTechPick': { bn: 'ইলেকট্রিক পিক', en: 'Tech pick' },

    'shop.subtitle': { bn: 'বিভিন্ন ব্র্যান্ডের পণ্য, আপনার প্রতিদিনের প্রয়োজন', en: 'Products from different brands for your everyday needs' },
    'shop.filter': { bn: 'ফিল্টার', en: 'Filter' },
    'shop.priceRange': { bn: 'দামের সীমা', en: 'Price range' },
    'shop.minimum': { bn: 'সর্বনিম্ন', en: 'Minimum' },
    'shop.maximum': { bn: 'সর্বোচ্চ', en: 'Maximum' },
    'shop.discountedProducts': { bn: 'ডিসকাউন্ট পণ্য', en: 'Discounted products' },
    'shop.inStockOnly': { bn: 'শুধু স্টকে আছে', en: 'In stock only' },
    'shop.clearFilters': { bn: 'ফিল্টার মুছুন', en: 'Clear filters' },
    'shop.loading': { bn: 'পণ্য লোড হচ্ছে...', en: 'Loading products...' },
    'shop.countFound': { bn: '{count}টি পণ্য পাওয়া গেছে', en: '{count} products found' },
    'shop.sortAria': { bn: 'পণ্য সাজান', en: 'Sort products' },
    'shop.sortNewest': { bn: 'নতুন আগে', en: 'Newest first' },
    'shop.sortPopular': { bn: 'জনপ্রিয় আগে', en: 'Most popular first' },
    'shop.sortRating': { bn: 'রেটিং অনুযায়ী', en: 'By rating' },
    'shop.sortPriceAsc': { bn: 'দাম: কম থেকে বেশি', en: 'Price: low to high' },
    'shop.sortPriceDesc': { bn: 'দাম: বেশি থেকে কম', en: 'Price: high to low' },
    'shop.sortDiscount': { bn: 'ছাড় অনুযায়ী', en: 'By discount' },
    'shop.noProductsTitle': { bn: 'কোনো পণ্য পাওয়া যায়নি', en: 'No products found' },
    'shop.noProductsDescription': { bn: 'অন্য শব্দ দিয়ে খুঁজুন বা ফিল্টার পরিবর্তন করুন।', en: 'Try another search term or change the filters.' },
    'shop.allProducts': { bn: 'সব পণ্য দেখুন', en: 'View all products' },
    'shop.loadMore': { bn: 'আরও পণ্য দেখুন ({count})', en: 'Show {count} more products' },
    'shop.searchResults': { bn: '“{query}” এর ফলাফল', en: 'Results for “{query}”' },

    'cart.title': { bn: 'আপনার কার্ট', en: 'Your cart' },
    'cart.subtitle': { bn: 'আপনার পছন্দের পণ্য এখানে দেখবেন', en: 'Your selected products will appear here' },
    'cart.emptyTitle': { bn: 'কার্ট এখনো খালি', en: 'Your cart is empty' },
    'cart.emptyDescription': { bn: 'আপনার পছন্দের পণ্য যোগ করে শুরু করুন।', en: 'Add your favourite products to get started.' },
    'cart.startShopping': { bn: 'শপিং শুরু করুন', en: 'Start shopping' },
    'cart.readyCount': { bn: '{count}টি পণ্য অর্ডারের জন্য প্রস্তুত', en: '{count} products ready to order' },
    'cart.readyCountOne': { bn: '{count}টি পণ্য অর্ডারের জন্য প্রস্তুত', en: '{count} product ready to order' },
    'cart.unitPrice': { bn: 'একটি {price}', en: '{price} each' },
    'cart.orderSummary': { bn: 'অর্ডার সামারি', en: 'Order summary' },
    'cart.freeDeliveryQualified': { bn: 'আপনি ফ্রি ডেলিভারির জন্য যোগ্য হয়েছে।', en: 'You qualify for free delivery.' },
    'cart.freeDeliveryRemaining': { bn: 'আরও {amount} অর্ডার করলে ঢাকার ভিতরে ফ্রি ডেলিভারি।', en: 'Add {amount} more for free delivery inside Dhaka.' },
    'cart.deliveryArea': { bn: 'ডেলিভারি এলাকা', en: 'Delivery area' },
    'cart.insideDhaka': { bn: 'ঢাকার ভিতরে', en: 'Inside Dhaka' },
    'cart.outsideDhaka': { bn: 'ঢাকার বাইরে', en: 'Outside Dhaka' },
    'cart.deliveryCharge': { bn: 'ডেলিভারি চার্জ', en: 'Delivery charge' },
    'cart.checkout': { bn: 'চেকআউট করুন', en: 'Checkout' },
    'cart.securityNote': { bn: 'নিরাপদ ও encrypted সিকিউর লগইন', en: 'Secure, encrypted login' },
    'cart.drawerEmptyTitle': { bn: 'কার্ট খালি', en: 'Cart is empty' },
    'cart.drawerEmptyDescription': { bn: 'পছন্দের পণ্য যোগ করুন', en: 'Add your favourite products' },
    'cart.shopNow': { bn: 'শপিং করুন', en: 'Shop now' },
    'cart.addedItem': { bn: '{product} কার্টে যোগ হয়েছে।', en: '{product} added to cart.' },
    'cart.removedItem': { bn: 'পণ্যটি কার্ট থেকে সরানো হয়েছে।', en: 'Product removed from your cart.' },
    'cart.viewFull': { bn: 'কার্ট সম্পূর্ণ দেখুন', en: 'View full cart' },
    'cart.decrease': { bn: 'কমান', en: 'Decrease' },
    'cart.increase': { bn: 'বাড়ান', en: 'Increase' },
    'cart.removeAria': { bn: 'সরান', en: 'Remove' },
    'cart.close': { bn: 'কার্ট বন্ধ করুন', en: 'Close cart' },
    'cart.drawerAria': { bn: 'শপিং কার্ট', en: 'Shopping cart' },

    'checkout.title': { bn: 'অর্ডার সম্পন্ন করুন', en: 'Complete your order' },
    'checkout.breadcrumb': { bn: 'চেকআউট', en: 'Checkout' },
    'checkout.subtitle': { bn: 'আপনার তথ্য দিন, আমরা বাকিটা সামলাব', en: 'Enter your details and we will handle the rest' },
    'checkout.customerDetails': { bn: 'গ্রাহকের তথ্য', en: 'Customer details' },
    'checkout.stepOne': { bn: '১', en: '1' },
    'checkout.stepTwo': { bn: '২', en: '2' },
    'checkout.stepThree': { bn: '৩', en: '3' },
    'checkout.deliveryArea': { bn: 'ডেলিভারি এলাকা', en: 'Delivery area' },
    'checkout.paymentMethod': { bn: 'পেমেন্ট পদ্ধতি', en: 'Payment method' },
    'checkout.fullName': { bn: 'পুরো নাম', en: 'Full name' },
    'checkout.namePlaceholder': { bn: 'আপনার নাম', en: 'Your name' },
    'checkout.phonePlaceholder': { bn: '০১xxxxxxxxx', en: '01xxxxxxxxx' },
    'checkout.emailPlaceholder': { bn: 'name@example.com', en: 'name@example.com' },
    'checkout.mobileNumber': { bn: 'মোবাইল নম্বর', en: 'Mobile number' },
    'checkout.emailOptional': { bn: 'ইমেইল (ঐচ্ছিক)', en: 'Email (optional)' },
    'checkout.fullAddress': { bn: 'সম্পূর্ণ ঠিকানা', en: 'Full address' },
    'checkout.addressPlaceholder': { bn: 'বাসা/হোল্ডিং নম্বর, সড়ক, এলাকা, থানা, জেলা', en: 'House/holding number, road, area, police station, district' },
    'checkout.deliveryEstimate': { bn: '৪০–৬০ মিনিট', en: '40–60 minutes' },
    'checkout.deliveryFree': { bn: 'ফ্রি ডেলিভারি', en: 'Free delivery' },
    'checkout.deliveryChoice': { bn: '{time} • {charge}', en: '{time} • {charge}' },
    'checkout.noteOptional': { bn: 'অর্ডার নোট (ঐচ্ছিক)', en: 'Order note (optional)' },
    'checkout.notePlaceholder': { bn: 'ডেলিভারি সম্পর্কে কিছু জানাতে চাইলে', en: 'Anything we should know about delivery?' },
    'checkout.mobilePayment': { bn: 'মোবাইল পেমেন্ট', en: 'Mobile payment' },
    'checkout.paymentFrom': { bn: 'যে নম্বর থেকে পেমেন্ট করেছেন', en: 'Number you paid from' },
    'checkout.transactionId': { bn: 'ট্রানজেকশন আইডি', en: 'Transaction ID' },
    'checkout.transactionPlaceholder': { bn: 'TrxID', en: 'TrxID' },
    'checkout.payWith': { bn: '{method}-এ পেমেন্ট করুন', en: 'Pay with {method}' },
    'checkout.paymentNumber': { bn: 'পেমেন্ট নম্বর', en: 'Payment number' },
    'checkout.paymentNumberLabel': { bn: 'পেমেন্ট নম্বর:', en: 'Payment number:' },
    'checkout.paymentAfter': { bn: 'পেমেন্টের পর নিচে আপনার নম্বর ও ট্রানজেকশন আইডি দিন। অ্যাডমিন যাচাই করে অর্ডার কনফার্ম করবেন।', en: 'After payment, enter your number and transaction ID below. An admin will verify the payment and confirm your order.' },
    'checkout.yourOrder': { bn: 'আপনার অর্ডার', en: 'Your order' },
    'checkout.placeOrder': { bn: 'অর্ডার কনফার্ম করুন', en: 'Confirm order' },
    'checkout.submitting': { bn: 'অর্ডার জমা হচ্ছে...', en: 'Submitting order...' },
    'checkout.policyConsent': { bn: 'অর্ডার করে আপনি আমাদের Privacy ও Return Policy-তে সম্মত হচ্ছেন।', en: 'By ordering, you agree to our Privacy and Return Policies.' },

    'order.successThanks': { bn: 'ধন্যবাদ, {name}!', en: 'Thank you, {name}!' },
    'order.placedMessage': { bn: 'আপনার অর্ডার সফলভাবে জমা হয়েছে।', en: 'Your order has been placed successfully.' },
    'order.customerFallback': { bn: 'Daily Mart গ্রাহক', en: 'Daily Mart customer' },
    'order.successDescription': { bn: 'আপনার অর্ডার সফলভাবে জমা হয়েছে। ৪০–৬০ মিনিটের ভিতরে ডেলিভারি দেওয়ার ব্যবস্থা করা হবে এবং আপনার মোবাইল নম্বরে অর্ডার আপডেট দেব।', en: 'Your order has been placed successfully. We will arrange delivery within 40–60 minutes and send order updates to your mobile number.' },
    'order.orderNumber': { bn: 'আপনার অর্ডার নম্বর', en: 'Your order number' },
    'order.paymentMethod': { bn: 'পেমেন্ট পদ্ধতি', en: 'Payment method' },
    'order.orderTotal': { bn: 'অর্ডার মোট', en: 'Order total' },
    'order.currentStatus': { bn: 'বর্তমান স্ট্যাটাস', en: 'Current status' },
    'order.trackHint': { bn: 'অর্ডারের বিবরণ দেখতে অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে ট্র্যাকিং করুন।', en: 'Track your order with the order number and mobile number used at checkout.' },
    'order.trackOrder': { bn: 'অর্ডার ট্র্যাক করুন', en: 'Track order' },
    'order.continueShopping': { bn: 'আরও শপিং করুন', en: 'Continue shopping' },
    'order.date': { bn: 'অর্ডার তারিখ: {date}', en: 'Order date: {date}' },
    'order.statusValue': { bn: 'অর্ডারের স্ট্যাটাস: {status}', en: 'Order status: {status}' },
    'order.totalWithAmount': { bn: 'মোট {amount}', en: 'Total {amount}' },
    'order.note': { bn: 'নোট: {note}', en: 'Note: {note}' },

    'account.fashionAlt': { bn: 'Daily Mart ফ্যাশন ও দৈনন্দিন পণ্য', en: 'Daily Mart fashion and everyday products' },
    'account.welcomePrefix': { bn: 'Daily Mart-এ', en: 'Welcome to' },
    'account.welcome': { bn: 'স্বাগতম', en: 'Daily Mart' },
    'account.artDescription': { bn: 'অ্যাকাউন্ট খুলে অর্ডার ও ৪০–৬০ মিনিটের ডেলিভারি সহজে পরিচালনা করুন।', en: 'Create an account to manage orders and 40–60 minute delivery easily.' },
    'account.login': { bn: 'লগইন', en: 'Log in' },
    'account.register': { bn: 'নতুন অ্যাকাউন্ট', en: 'Create account' },
    'account.title': { bn: 'আমার অ্যাকাউন্ট', en: 'My account' },
    'account.subtitle': { bn: 'আপনার প্রোফাইল ও অর্ডারের সব তথ্য এক জায়গায়', en: 'Your profile and order details in one place' },
    'account.welcomeName': { bn: 'স্বাগতম, {name}', en: 'Welcome, {name}' },
    'account.atDailyMart': { bn: 'Daily Mart-এ আপনার অ্যাকাউন্ট', en: 'Your Daily Mart account' },
    'account.logout': { bn: 'লগআউট', en: 'Log out' },
    'account.loggedOut': { bn: 'লগআউট হয়েছে।', en: 'Logged out.' },
    'account.customer': { bn: 'Daily Mart গ্রাহক', en: 'Daily Mart customer' },
    'account.myOrders': { bn: 'আমার অর্ডারসমূহ', en: 'My orders' },
    'account.itemsPayment': { bn: '{count}টি পণ্য • {payment}', en: '{count} products • {payment}' },
    'account.noOrdersTitle': { bn: 'এখনো কোনো অর্ডার নেই', en: 'No orders yet' },
    'account.noOrdersDescription': { bn: 'আপনার প্রথম Daily Mart অর্ডার করুন।', en: 'Place your first Daily Mart order.' },
    'account.shop': { bn: 'শপিং করুন', en: 'Shop now' },
    'account.loadingOrders': { bn: 'আপনার অর্ডার আনছে...', en: 'Loading your orders...' },

    'auth.welcomeBack': { bn: 'আবার স্বাগতম', en: 'Welcome back' },
    'auth.loginSubtitle': { bn: 'অ্যাকাউন্টে লগইন করে অর্ডার দেখুন', en: 'Log in to your account to view orders' },
    'auth.identity': { bn: 'ইমেইল বা মোবাইল নম্বর', en: 'Email or mobile number' },
    'auth.identityPlaceholder': { bn: 'আপনার ইমেইল বা মোবাইল', en: 'Your email or mobile number' },
    'auth.passwordPlaceholder': { bn: '••••••••', en: '••••••••' },
    'auth.phonePlaceholder': { bn: '০১xxxxxxxxx', en: '01xxxxxxxxx' },
    'auth.emailPlaceholder': { bn: 'name@example.com', en: 'name@example.com' },
    'auth.password': { bn: 'পাসওয়ার্ড', en: 'Password' },
    'auth.forgotPassword': { bn: 'পাসওয়ার্ড ভুলে গেছেন?', en: 'Forgot your password?' },
    'auth.loginAction': { bn: 'লগইন করুন', en: 'Log in' },
    'auth.noAccount': { bn: 'অ্যাকাউন্ট নেই?', en: 'No account?' },
    'auth.createAccount': { bn: 'নতুন অ্যাকাউন্ট খুলুন', en: 'Create an account' },
    'auth.resetTitle': { bn: 'পাসওয়ার্ড রিসেট', en: 'Reset password' },
    'auth.resetSubtitle': { bn: 'রেজিস্ট্রার করা মোবাইল নম্বরে OTP পাঠান', en: 'Send an OTP to your registered mobile number' },
    'auth.mobileNumber': { bn: 'মোবাইল নম্বর', en: 'Mobile number' },
    'auth.sendOtp': { bn: 'OTP পাঠান', en: 'Send OTP' },
    'auth.sending': { bn: 'পাঠানো হচ্ছে…', en: 'Sending...' },
    'auth.registeredPhonePrompt': { bn: 'আপনার রেজিস্ট্রার করা মোবাইল নম্বর দিন।', en: 'Enter your registered mobile number.' },
    'auth.sixDigitOtp': { bn: '৬ সংখ্যার OTP', en: '6-digit OTP' },
    'auth.otpPlaceholder': { bn: 'যাচাইয়ের কোড', en: 'Verification code' },
    'auth.otpExpiry': { bn: 'OTP ৫ মিনিট পর মেয়াদ শেষ হবে।', en: 'The OTP expires after 5 minutes.' },
    'auth.newPassword': { bn: 'নতুন পাসওয়ার্ড', en: 'New password' },
    'auth.passwordHint': { bn: 'কমপক্ষে ৮ অক্ষর', en: 'At least 8 characters' },
    'auth.strongPassword': { bn: 'শক্তিশালী পাসওয়ার্ড ব্যবহার করুন', en: 'Use a strong password' },
    'auth.confirmNewPassword': { bn: 'নতুন পাসওয়ার্ড আবার লিখুন', en: 'Confirm new password' },
    'auth.confirmPassword': { bn: 'পাসওয়ার্ড আবার লিখুন', en: 'Confirm password' },
    'auth.samePassword': { bn: 'একই পাসওয়ার্ড', en: 'Same password' },
    'auth.changePassword': { bn: 'পাসওয়ার্ড পরিবর্তন করুন', en: 'Change password' },
    'auth.backToLogin': { bn: 'লগইনে ফিরুন', en: 'Back to log in' },
    'auth.registerTitle': { bn: 'নতুন অ্যাকাউন্ট', en: 'Create a new account' },
    'auth.registerSubtitle': { bn: 'মোবাইল নম্বর যাচাই করে Daily Mart-এ যোগ দিন', en: 'Verify your mobile number and join Daily Mart' },
    'auth.fullName': { bn: 'পুরো নাম', en: 'Full name' },
    'auth.enterCodePrompt': { bn: 'আপনার মোবাইলে যাচাইয়ের কোড পাঠাতে নম্বরটি দিন।', en: 'Enter your mobile number to receive a verification code.' },
    'auth.emailOptional': { bn: 'ইমেইল (ঐচ্ছিক)', en: 'Email (optional)' },
    'auth.createAccountAction': { bn: 'অ্যাকাউন্ট তৈরি করুন', en: 'Create account' },
    'auth.alreadyAccount': { bn: 'ইতিমধ্যে অ্যাকাউন্ট আছে?', en: 'Already have an account?' },
    'auth.resendIn': { bn: 'আবার পাঠান ({time})', en: 'Resend in {time}' },
    'auth.resendOtp': { bn: 'আবার OTP পাঠান', en: 'Resend OTP' },
    'auth.testModeOtp': { bn: 'টেস্ট মোড — OTP: {code} — ৫ মিনিটের মধ্যে লিখুন।', en: 'Test mode — OTP: {code} — enter it within 5 minutes.' },
    'auth.resetOtpSent': { bn: 'এই মোবাইল নম্বরে অ্যাকাউন্ট থাকলে OTP পাঠানো হয়েছে। ৫ মিনিটের মধ্যে কোডটি লিখুন।', en: 'If an account exists for this mobile number, an OTP has been sent. Enter it within 5 minutes.' },
    'auth.registrationOtpSent': { bn: 'আপনার মোবাইলে OTP পাঠানো হয়েছে। ৫ মিনিটের মধ্যে কোডটি লিখুন।', en: 'An OTP has been sent to your mobile. Enter it within 5 minutes.' },
    'auth.smsRegistration': { bn: 'Daily Mart রেজিস্ট্রেশন OTP: {code}। ৫ মিনিটের মধ্যে ব্যবহার করুন। এই কোড কারও সঙ্গে শেয়ার করবেন না।', en: 'Daily Mart registration OTP: {code}. Valid for 5 minutes. Do not share this code.' },
    'auth.smsPasswordReset': { bn: 'Daily Mart পাসওয়ার্ড রিসেট OTP: {code}। ৫ মিনিটের মধ্যে ব্যবহার করুন। এই কোড কারও সঙ্গে শেয়ার করবেন না।', en: 'Daily Mart password reset OTP: {code}. Valid for 5 minutes. Do not share this code.' },
    'auth.otpExpired': { bn: 'OTP-এর মেয়াদ শেষ হয়ে গেছে। আবার OTP পাঠান।', en: 'The OTP has expired. Request a new OTP.' },
    'auth.phoneChanged': { bn: 'মোবাইল নম্বর পরিবর্তন হয়েছে। নতুন নম্বরে আবার OTP পাঠান।', en: 'Mobile number changed. Send a new OTP to the new number.' },
    'auth.passwordsMismatch': { bn: 'দুটি পাসওয়ার্ড একই নয়। আবার মিলিয়ে দেখুন।', en: 'The passwords do not match. Please check again.' },
    'auth.passwordChangedToast': { bn: 'পাসওয়ার্ড পরিবর্তন হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।', en: 'Password changed. Log in with your new password.' },
    'auth.loginSuccess': { bn: 'লগইন সম্পন্ন হয়েছে।', en: 'Logged in successfully.' },
    'auth.accountCreated': { bn: 'অ্যাকাউন্ট তৈরি হয়েছে। স্বাগতম!', en: 'Account created. Welcome!' },

    'track.eyebrow': { bn: 'অর্ডার ট্র্যাকিং', en: 'Order tracking' },
    'track.title': { bn: 'আপনার অর্ডার কোথায়?', en: 'Where is your order?' },
    'track.subtitle': { bn: 'অর্ডার নম্বর ও অর্ডারের সময় দেওয়া মোবাইল নম্বর লিখুন।', en: 'Enter the order number and mobile number used at checkout.' },
    'track.orderNumber': { bn: 'অর্ডার নম্বর', en: 'Order number' },
    'track.orderNumberPlaceholder': { bn: 'DM...', en: 'DM...' },
    'track.mobileNumber': { bn: 'মোবাইল নম্বর', en: 'Mobile number' },
    'track.action': { bn: 'ট্র্যাক করুন', en: 'Track order' },
    'track.placed': { bn: 'অর্ডার হয়েছে', en: 'Order placed' },
    'track.courier': { bn: 'কুরিয়ারে', en: 'With courier' },
    'track.delivered': { bn: 'ডেলিভারি', en: 'Delivered' },
    'track.cancelledMessage': { bn: 'এই অর্ডারটি বাতিল করা হয়েছে। সহায়তার জন্য আমাদের সঙ্গে যোগাযোগ করুন।', en: 'This order has been cancelled. Contact us for help.' },

    'policy.eyebrow': { bn: 'Daily Mart-এর নীতি', en: 'Daily Mart policy' },
    'policy.privacyTitle': { bn: 'গোপনীয়তা নীতি', en: 'Privacy policy' },
    'policy.returnsTitle': { bn: 'রিটার্ন ও রিফান্ড নীতি', en: 'Return & refund policy' },
    'policy.updated': { bn: 'সর্বশেষ আপডেট: ২৬ নভেম্বর ২০২৬', en: 'Last updated: 26 November 2026' },
    'policy.updatedOn': { bn: 'সর্বশেষ আপডেট: {date}', en: 'Last updated: {date}' },
    'policy.privacyCollectTitle': { bn: '১. আমরা যে তথ্য সংগ্রহ করি', en: '1. Information we collect' },
    'policy.privacyCollectBody': { bn: 'অর্ডার, অ্যাকাউন্ট ও যোগাযোগের সময় আপনার নাম, মোবাইল নম্বর, ইমেইল, ঠিকানা ও অর্ডার সংক্রান্ত তথ্য সংগ্রহ করা হয়।', en: 'When you order, create an account or contact us, we collect your name, mobile number, email, address and order-related information.' },
    'policy.privacyUseTitle': { bn: '২. তথ্যের ব্যবহার', en: '2. How we use information' },
    'policy.privacyUseBody': { bn: 'আপনার তথ্য অর্ডার প্রক্রিয়াকরণ, ডেলিভারি, কাস্টমার সাপোর্ট ও নিরাপত্তার জন্য ব্যবহৃত হয়। আমরা আপনার তথ্য বিক্রি করি না।', en: 'We use your information to process orders, deliver products, provide customer support and maintain security. We do not sell your information.' },
    'policy.privacySecurityTitle': { bn: '৩. তথ্যের সুরক্ষা', en: '3. Data security' },
    'policy.privacySecurityBody': { bn: 'পাসওয়ার্ড হ্যাশ করা থাকে এবং লগইন সেশন সুরক্ষিত HttpOnly কুকিতে রাখা হয়। HTTPS/SSL হোস্টিং ব্যবহারের সময় ডেটা encrypted হয়ে পরিবাহিত হয়।', en: 'Passwords are hashed and login sessions are stored in secure HttpOnly cookies. Data is encrypted in transit when HTTPS/SSL hosting is used.' },
    'policy.privacyStorageTitle': { bn: '৪. কুকি ও localStorage', en: '4. Cookies and localStorage' },
    'policy.privacyStorageBody': { bn: 'লগইন ও কার্ট সচল রাখতে আপনার ব্রাউজারে কুকি ও localStorage ব্যবহার করা হয়। ব্রাউজার সেটিংস থেকে এগুলো মুছতে পারেন।', en: 'Cookies and localStorage keep you logged in and preserve your cart. You can remove them through your browser settings.' },
    'policy.privacyContactTitle': { bn: '৫. যোগাযোগ', en: '5. Contact us' },
    'policy.privacyContactBody': { bn: 'গোপনীয়তা সম্পর্কে প্রশ্নের জন্য {phone} নম্বরে যোগাযোগ করুন।', en: 'For privacy questions, contact {phone}.' },
    'policy.returnWindowTitle': { bn: '১. রিটার্নের সময়সীমা', en: '1. Return period' },
    'policy.returnWindowBody': { bn: 'পণ্য পাওয়ার ৭ দিনের মধ্যে অ-ব্যবহৃত, অক্ষত ও মূল প্যাকেটিংসহ রিটার্নের অনুরোধ করুন।', en: 'Request a return within 7 days of receiving the product. Products must be unused, undamaged and in their original packaging.' },
    'policy.nonReturnableTitle': { bn: '২. কোন পণ্য রিটার্নযোগ্য নয়', en: '2. Products that cannot be returned' },
    'policy.nonReturnableUsed': { bn: 'ব্যবহৃত বা প্যাকেটিং ক্ষতিগ্রস্ত পণ্য', en: 'Used products or products with damaged packaging' },
    'policy.nonReturnableExpired': { bn: 'মেয়াদোত্তীর্ণ পণ্য', en: 'Expired products' },
    'policy.nonReturnableHygiene': { bn: 'হাইজিন সংক্রান্ত খোলা পণ্য, যদি পণ্য পেজে আলাদাভাবে উল্লেখ থাকে', en: 'Opened hygiene products, if specifically stated on the product page' },
    'policy.nonReturnableSale': { bn: 'শুধু সেলেক্টেড অফার বা ক্লিয়ারেন্স পণ্য', en: 'Selected offer or clearance products only' },
    'policy.returnProcessTitle': { bn: '৩. রিটার্ন প্রক্রিয়া', en: '3. Return process' },
    'policy.returnProcessBody': { bn: 'অর্ডার নম্বর, পণ্যের ছবি ও সমস্যার বিবরণসহ {phone} নম্বরে WhatsApp-এ যোগাযোগ করুন। যাচাইয়ের পর কুরিয়ার পিকআপের নির্দেশনা দেওয়া হবে।', en: 'Contact us on WhatsApp at {phone} with the order number, product photos and a description of the problem. Courier pickup instructions will be provided after verification.' },
    'policy.refundTitle': { bn: '৪. রিফান্ড', en: '4. Refunds' },
    'policy.refundBody': { bn: 'যাচাইকৃত রিটার্নের ৫–৭ কর্মদিবসের মধ্যে মূল পেমেন্ট পদ্ধতিতে রিফান্ড করা হয়। COD অর্ডারের ক্ষেত্রে ব্যাংক/মোবাইল পেমেন্টে রিফান্ড দেওয়া হতে পারে।', en: 'Approved returns are refunded through the original payment method within 5–7 business days. COD orders may be refunded through a bank or mobile payment account.' },
    'policy.damagedTitle': { bn: '৫. ক্ষতিগ্রস্ত বা ভুল পণ্য', en: '5. Damaged or incorrect products' },
    'policy.damagedBody': { bn: 'ভুল, ক্ষতিগ্রস্ত বা ঘাটতিপূর্ণ পণ্য পেলে ২৪ ঘণ্টার মধ্যে আমাদের জানান। Delivery charge সহ সম্পূর্ণ সমাধান দেওয়া হবে।', en: 'Tell us within 24 hours if you receive an incorrect, damaged or incomplete product. A full resolution, including the delivery charge, will be provided.' },

    'contact.title': { bn: 'যোগাযোগ করুন', en: 'Contact us' },
    'contact.subtitle': { bn: 'আপনার প্রশ্ন, অভিযোগ বা অর্ডার সংক্রান্ত সহায়তার জন্য আমরা আছি', en: 'We are here for your questions, complaints and order-related help' },
    'contact.eyebrow': { bn: 'আমরা আপনার পাশে আছি', en: 'We are here for you' },
    'contact.talkTitle': { bn: 'কথা বলুন', en: 'Talk' },
    'contact.talkTitleSecond': { bn: 'আমাদের সঙ্গে', en: 'to us' },
    'contact.teamDescription': { bn: 'Daily Mart টিম আপনার প্রতিদিনের শপিংয়ে পাশে আছে।', en: 'The Daily Mart team is here for your everyday shopping.' },
    'contact.call': { bn: 'ফোন করুন', en: 'Call us' },
    'contact.whatsapp': { bn: 'WhatsApp', en: 'WhatsApp' },
    'contact.directMessage': { bn: 'সরাসরি মেসেজ পাঠান', en: 'Send a direct message' },
    'contact.websiteChat': { bn: 'ওয়েবসাইট চ্যাট', en: 'Website chat' },
    'contact.talkToSupport': { bn: 'Daily Mart সাপোর্টে কথা বলুন', en: 'Talk to Daily Mart support' },
    'contact.address': { bn: 'ঠিকানা', en: 'Address' },
    'contact.location': { bn: 'ঢাকা, বাংলাদেশ', en: 'Dhaka, Bangladesh' },
    'contact.facebookPage': { bn: 'ফেসবুক পেজ', en: 'Facebook Page' },
    'contact.visitPage': { bn: 'আমাদের পেজ ভিজিট করুন', en: 'Visit our page' },
    'contact.sendMessageTitle': { bn: 'ওয়েবসাইটে মেসেজ পাঠান', en: 'Send a website message' },
    'contact.sendMessageSubtitle': { bn: 'নিচের তথ্য দিন, আপনার মেসেজ Daily Mart সাপোর্টে সরাসরি পৌঁছে যাবে।', en: 'Enter your details below and your message will go directly to Daily Mart support.' },
    'contact.yourName': { bn: 'আপনার নাম', en: 'Your name' },
    'contact.yourMessage': { bn: 'আপনার মেসেজ', en: 'Your message' },
    'contact.messagePlaceholder': { bn: 'আমরা কীভাবে সাহায্য করতে পারি?', en: 'How can we help?' },
    'contact.sendMessage': { bn: 'মেসেজ পাঠান', en: 'Send message' },
    'contact.whatsappGreeting': { bn: 'Assalamu Alaikum, Daily Mart-তে সহায়তা চাই।', en: 'Hello, I need help with Daily Mart.' },
    'contact.chatUnavailable': { bn: 'চ্যাট লোড হয়নি। পেজটি রিফ্রেশ করুন।', en: 'Chat could not load. Refresh the page.' },

    'support.launcherAria': { bn: 'Daily Mart সাপোর্টে মেসেজ করুন', en: 'Message Daily Mart support' },
    'support.launcherText': { bn: 'মেসেজ', en: 'Messages' },
    'support.panelAria': { bn: 'Daily Mart সাপোর্ট চ্যাট', en: 'Daily Mart support chat' },
    'support.teamName': { bn: 'Daily Mart সাপোর্ট', en: 'Daily Mart support' },
    'support.teamSubtitle': { bn: 'আমরা আপনার সাহায্যে আছি', en: 'We are here to help' },
    'support.close': { bn: 'চ্যাট বন্ধ করুন', en: 'Close chat' },
    'support.yourName': { bn: 'আপনার নাম', en: 'Your name' },
    'support.namePlaceholder': { bn: 'নাম লিখুন', en: 'Enter your name' },
    'support.mobileNumber': { bn: 'মোবাইল নম্বর', en: 'Mobile number' },
    'support.yourMessage': { bn: 'আপনার মেসেজ', en: 'Your message' },
    'support.phonePlaceholder': { bn: '০১xxxxxxxxx', en: '01xxxxxxxxx' },
    'support.questionPlaceholder': { bn: 'আপনার প্রশ্ন লিখুন...', en: 'Write your question...' },
    'support.messagePlaceholder': { bn: 'আপনার মেসেজ লিখুন...', en: 'Write your message...' },
    'support.howHelp': { bn: 'আমরা কীভাবে সাহায্য করতে পারি?', en: 'How can we help?' },
    'support.welcomeDescription': { bn: 'পণ্য, অর্ডার বা ডেলিভারি সম্পর্কে জিজ্ঞাসা করুন। অ্যাডমিনের উত্তর এখানেই পাবেন।', en: 'Ask about products, orders or delivery. You will receive the admin’s reply here.' },
    'support.sendMessage': { bn: 'মেসেজ পাঠান', en: 'Send message' },
    'support.startConversation': { bn: 'কথোপকথন শুরু করুন', en: 'Start conversation' },
    'support.loggedInNote': { bn: 'আপনার অ্যাকাউন্টের নাম ও মোবাইল নম্বর ব্যবহার হবে।', en: 'Your account name and mobile number will be used.' },
    'support.guestNote': { bn: 'লগইন করা থাকলে অ্যাকাউন্টের তথ্য ব্যবহার হবে।', en: 'If you are logged in, your account details will be used.' },
    'support.connectionError': { bn: 'সার্ভারের সঙ্গে সংযোগ করা যায়নি।', en: 'Could not connect to the server.' },
    'support.messageFailed': { bn: 'মেসেজ পাঠানো যায়নি।', en: 'Could not send the message.' },
    'support.firstMessage': { bn: 'আপনার প্রথম মেসেজটি পাঠান।', en: 'Send your first message.' },
    'support.you': { bn: 'আপনি', en: 'You' },
    'support.adminSenderName': { bn: 'Daily Mart', en: 'Daily Mart' },
    'support.replyStatus': { bn: 'অ্যাডমিনের উত্তর এখানে দেখতে পারবেন', en: 'You will see the admin’s reply here' },
    'support.replyPlaceholder': { bn: 'গ্রাহককে উত্তর লিখুন...', en: 'Write a reply to the customer...' },
    'support.replyAria': { bn: 'গ্রাহককে উত্তর', en: 'Reply to customer' },
    'support.sendAria': { bn: 'মেসেজ পাঠান', en: 'Send message' },
    'support.overflowCount': { bn: '৯৯+', en: '99+' },

    'status.pending': { bn: 'অর্ডার পেন্ডিং', en: 'Pending' },
    'status.pendingShort': { bn: 'পেন্ডিং', en: 'Pending' },
    'status.confirmed': { bn: 'কনফার্মড', en: 'Confirmed' },
    'status.processing': { bn: 'প্রস্তুত হচ্ছে', en: 'Processing' },
    'status.shipped': { bn: 'শিপড', en: 'Shipped' },
    'status.shippedCourier': { bn: 'কুরিয়ারে পাঠানো', en: 'Shipped' },
    'status.delivered': { bn: 'ডেলিভারি সম্পন্ন', en: 'Delivered' },
    'status.cancelled': { bn: 'বাতিল', en: 'Cancelled' },

    'payment.cod': { bn: 'ক্যাশ অন ডেলিভারি', en: 'Cash on delivery' },
    'payment.codShort': { bn: 'COD', en: 'COD' },
    'payment.bkash': { bn: 'bKash', en: 'bKash' },
    'payment.nagad': { bn: 'Nagad', en: 'Nagad' },
    'payment.rocket': { bn: 'Rocket', en: 'Rocket' },
    'payment.legacyBkash': { bn: 'বিকাশ', en: 'bKash' },
    'payment.legacyNagad': { bn: 'নগদ', en: 'Nagad' },
    'payment.legacyRocket': { bn: 'রকেট', en: 'Rocket' },

    'admin.pageTitle': { bn: 'Daily Mart Admin', en: 'Daily Mart Admin' },
    'admin.initialLoading': { bn: 'Daily Mart Admin লোড হচ্ছে...', en: 'Loading Daily Mart Admin...' },
    'admin.login.pageTitle': { bn: 'Daily Mart Admin — Login', en: 'Daily Mart Admin — Login' },
    'admin.login.kicker': { bn: 'আপনার দৈনন্দিন ব্যবসা পরিচালনা করুন', en: 'Manage your everyday business' },
    'admin.login.titleFirst': { bn: 'আপনার ব্যবসা,', en: 'Your business,' },
    'admin.login.titleSecond': { bn: 'সহজ ব্যবস্থাপনা।', en: 'made simple.' },
    'admin.login.description': { bn: 'পণ্য, অর্ডার, কাস্টমার ও বিক্রির সব হিসাব একটি নিরাপদ প্যানেলে।', en: 'Manage products, orders, customers and sales from one secure panel.' },
    'admin.login.productManagement': { bn: 'পণ্য ব্যবস্থাপনা', en: 'Product management' },
    'admin.login.orderTracking': { bn: 'অর্ডার ট্র্যাকিং', en: 'Order tracking' },
    'admin.login.salesReports': { bn: 'বিক্রির রিপোর্ট', en: 'Sales reports' },
    'admin.login.title': { bn: 'অ্যাডমিন লগইন', en: 'Admin log in' },
    'admin.login.subtitle': { bn: 'আপনার অ্যাকাউন্ট দিয়ে প্যানেলে প্রবেশ করুন', en: 'Use your account to access the panel' },
    'admin.login.identity': { bn: 'ইমেইল বা মোবাইল নম্বর', en: 'Email or mobile number' },
    'admin.login.password': { bn: 'পাসওয়ার্ড', en: 'Password' },
    'admin.login.enter': { bn: 'প্যানেলে প্রবেশ করুন', en: 'Enter panel' },
    'admin.login.securityLabel': { bn: 'নিরাপদ লগইন:', en: 'Secure log in:' },
    'admin.login.securityBody': { bn: 'আপনার অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিন।', en: 'Enter your admin email and password.' },
    'admin.login.passwordNote': { bn: 'লাইভ সাইটে শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।', en: 'Use a strong password on the live site.' },
    'admin.shell.mainMenu': { bn: 'মেইন মেনু', en: 'Main menu' },
    'admin.shell.dashboard': { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
    'admin.shell.products': { bn: 'পণ্য', en: 'Products' },
    'admin.shell.orders': { bn: 'অর্ডার', en: 'Orders' },
    'admin.shell.messages': { bn: 'মেসেজ', en: 'Messages' },
    'admin.shell.customers': { bn: 'কাস্টমার', en: 'Customers' },
    'admin.shell.sales': { bn: 'বিক্রির হিসাব', en: 'Sales' },
    'admin.shell.settings': { bn: 'স্টোর সেটিংস', en: 'Store settings' },
    'admin.shell.storefront': { bn: 'স্টোরফ্রন্ট দেখুন', en: 'View storefront' },
    'admin.shell.logout': { bn: 'লগআউট', en: 'Log out' },
    'admin.shell.menuAria': { bn: 'মেনু', en: 'Menu' },
    'admin.shell.notificationsAria': { bn: 'নোটিফিকেশন', en: 'Notifications' },
    'admin.shell.administrator': { bn: 'অ্যাডমিনিস্ট্রেটর', en: 'Administrator' },
    'admin.view.dashboard.title': { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
    'admin.view.dashboard.subtitle': { bn: 'আপনার স্টোরের আজকের সংক্ষিপ্ত বিবরণ', en: 'A quick overview of your store today' },
    'admin.view.products.title': { bn: 'পণ্য ব্যবস্থাপনা', en: 'Product management' },
    'admin.view.products.subtitle': { bn: 'পণ্য যোগ, পরিবর্তন ও ডিলিট করুন', en: 'Add, edit and delete products' },
    'admin.view.orders.title': { bn: 'অর্ডার ব্যবস্থাপনা', en: 'Order management' },
    'admin.view.orders.subtitle': { bn: 'সব অর্ডার দেখুন ও স্ট্যাটাস আপডেট করুন', en: 'View all orders and update their status' },
    'admin.view.notifications.title': { bn: 'নোটিফিকেশন', en: 'Notifications' },
    'admin.view.notifications.subtitle': { bn: 'অর্ডার, পণ্য, আপলোড ও মেসেজের আপডেট', en: 'Order, product, upload and message updates' },
    'admin.view.messages.title': { bn: 'কাস্টমার মেসেজ', en: 'Customer messages' },
    'admin.view.messages.subtitle': { bn: 'গ্রাহকদের প্রশ্নের উত্তর দিন', en: 'Reply to customer questions' },
    'admin.view.customers.title': { bn: 'কাস্টমার', en: 'Customers' },
    'admin.view.customers.subtitle': { bn: 'গ্রাহকদের তথ্য ও অর্ডার ইতিহাস', en: 'Customer details and order history' },
    'admin.view.sales.title': { bn: 'বিক্রির হিসাব', en: 'Sales report' },
    'admin.view.sales.subtitle': { bn: 'আয়, পেমেন্ট ও দৈনিক বিক্রির রিপোর্ট', en: 'Revenue, payments and daily sales reports' },
    'admin.view.settings.title': { bn: 'স্টোর সেটিংস', en: 'Store settings' },
    'admin.view.settings.subtitle': { bn: 'যোগাযোগ, ডেলিভারি ও পেমেন্ট তথ্য', en: 'Contact, delivery and payment details' },
    'admin.loadFailed': { bn: 'তথ্য লোড করা যায়নি', en: 'Could not load data' },
    'admin.dashboard.greeting': { bn: 'শুভ দিন, {name}', en: 'Good day, {name}' },
    'admin.dashboard.description': { bn: 'আপনার Daily Mart স্টোরের বর্তমান কার্যক্রম এক নজরে দেখুন।', en: 'Take a quick look at current activity in your Daily Mart store.' },
    'admin.dashboard.revenue': { bn: 'মোট আয়', en: 'Total revenue' },
    'admin.dashboard.revenueNote': { bn: 'বাতিল অর্ডার বাদে', en: 'Excludes cancelled orders' },
    'admin.dashboard.orders': { bn: 'মোট অর্ডার', en: 'Total orders' },
    'admin.dashboard.pendingNote': { bn: '{count}টি পেন্ডিং', en: '{count} pending' },
    'admin.dashboard.products': { bn: 'মোট পণ্য', en: 'Total products' },
    'admin.dashboard.lowStockNote': { bn: '{count}টি কম স্টকে', en: '{count} low in stock' },
    'admin.dashboard.customers': { bn: 'রেজিস্টার্ড কাস্টমার', en: 'Registered customers' },
    'admin.dashboard.accountNote': { bn: 'Daily Mart অ্যাকাউন্ট', en: 'Daily Mart accounts' },
    'admin.dashboard.weekSales': { bn: 'গত ৭ দিনের বিক্রি', en: 'Sales in the last 7 days' },
    'admin.dashboard.dailyRevenue': { bn: 'দৈনিক অর্ডার আয়', en: 'Daily order revenue' },
    'admin.dashboard.lowStockProducts': { bn: 'কম স্টকের পণ্য', en: 'Low-stock products' },
    'admin.dashboard.lowStockThreshold': { bn: '৫টি বা তার কম স্টক', en: '5 items or fewer in stock' },
    'admin.dashboard.stockSufficient': { bn: 'সব পণ্যের স্টক পর্যাপ্ত।', en: 'All products have sufficient stock.' },
    'admin.dashboard.recentOrders': { bn: 'সাম্প্রতিক অর্ডার', en: 'Recent orders' },
    'admin.dashboard.latestOrders': { bn: 'সর্বশেষ ৬টি অর্ডার', en: 'Latest 6 orders' },
    'admin.dashboard.allOrders': { bn: 'সব অর্ডার', en: 'All orders' },
    'admin.products.title': { bn: 'পণ্য ব্যবস্থাপনা', en: 'Product management' },
    'admin.products.description': { bn: 'আপনার স্টোরে মোট {count}টি পণ্য রয়েছে', en: 'Your store has {count} products in total' },
    'admin.products.addNew': { bn: 'নতুন পণ্য', en: 'New product' },
    'admin.products.search': { bn: 'পণ্যের নাম দিয়ে খুঁজুন...', en: 'Search by product name...' },
    'admin.products.changePriceNote': { bn: 'দাম ও ছবি যেকোনো সময় পরিবর্তন করুন', en: 'Change prices and images at any time' },
    'admin.products.showing': { bn: 'মোট {count}টি পণ্য দেখানো হচ্ছে', en: 'Showing {count} products in total' },
    'admin.products.noProducts': { bn: 'কোনো পণ্য পাওয়া যায়নি।', en: 'No products found.' },
    'admin.products.edit': { bn: 'পণ্য এডিট করুন', en: 'Edit product' },
    'admin.products.add': { bn: 'নতুন পণ্য যোগ করুন', en: 'Add new product' },
    'admin.products.imageAlt': { bn: 'পণ্যের ছবি', en: 'Product image' },
    'admin.products.uploadImage': { bn: 'পণ্যের ছবি আপলোড করুন', en: 'Upload product image' },
    'admin.products.imageOptional': { bn: 'ঐচ্ছিক • JPG, PNG বা WebP • সর্বোচ্চ ৫MB', en: 'Optional • JPG, PNG or WebP • Maximum 5MB' },
    'admin.products.imageHelp': { bn: 'ছবি না দিলে placeholder দেখানো হবে। নতুন ছবি নির্বাচন করলে পুরোনো ছবি প্রতিস্থাপিত হবে।', en: 'A placeholder is shown if no image is added. Selecting a new image replaces the old one.' },
    'admin.products.newImageAlt': { bn: 'নতুন পণ্যের ছবি', en: 'New product image' },
    'admin.products.banglaName': { bn: 'বাংলা পণ্যের নাম *', en: 'Bengali product name *' },
    'admin.products.englishName': { bn: 'ইংরেজি নাম *', en: 'English name *' },
    'admin.products.categoryBn': { bn: 'ক্যাটাগরি বাংলা *', en: 'Bengali category *' },
    'admin.products.offerPrice': { bn: 'অফার মূল্য (৳) *', en: 'Original price (BDT) *' },
    'admin.products.badge': { bn: 'ব্যাজ', en: 'Badge' },
    'admin.products.bengaliBadge': { bn: 'বাংলা ব্যাজ', en: 'Bengali badge' },
    'admin.products.bengaliDescription': { bn: 'বাংলা পণ্যের বিবরণ *', en: 'Bengali product description *' },
    'admin.products.badgePlaceholder': { bn: 'নতুন / বেস্টসেলার', en: 'New / Bestseller' },
    'admin.products.englishBadge': { bn: 'ইংরেজি ব্যাজ', en: 'English badge' },
    'admin.products.englishDescription': { bn: 'ইংরেজি পণ্যের বিবরণ', en: 'English product description' },
    'admin.products.englishDescriptionHint': { bn: 'খালি রাখলে ইংরেজি ভাষায় বাংলা বিবরণ দেখানো হবে।', en: 'Leave blank to show the Bengali description in English mode.' },
    'admin.products.reviewCount': { bn: 'রিভিউ সংখ্যা', en: 'Review count' },
    'admin.products.productDescription': { bn: 'পণ্যের বিবরণ *', en: 'Product description *' },
    'admin.products.featured': { bn: 'ফিচার্ড পণ্য হিসেবে দেখুন', en: 'Show as a featured product' },
    'admin.products.saveChanges': { bn: 'পরিবর্তন সংরক্ষণ করুন', en: 'Save changes' },
    'admin.products.addAction': { bn: 'পণ্য যোগ করুন', en: 'Add product' },
    'admin.products.updated': { bn: 'পণ্য আপডেট হয়েছে।', en: 'Product updated.' },
    'admin.products.added': { bn: 'নতুন পণ্য যোগ হয়েছে।', en: 'New product added.' },
    'admin.products.deleteConfirm': { bn: '“{name}” পণ্যটি ডিলিট করবেন? পূর্ববর্তী অর্ডারের তথ্য সংরক্ষিত থাকবে।', en: 'Delete “{name}”? Previous order records will be preserved.' },
    'admin.products.deleted': { bn: 'পণ্য ডিলিট হয়েছে।', en: 'Product deleted.' },
    'admin.orders.title': { bn: 'অর্ডার ব্যবস্থাপনা', en: 'Order management' },
    'admin.orders.description': { bn: 'অর্ডার কনফার্ম, প্রস্তুত, শিপ বা বাতিল করুন', en: 'Confirm, prepare, ship or cancel orders' },
    'admin.orders.search': { bn: 'অর্ডার, নাম বা মোবাইল খুঁজুন...', en: 'Search by order, name or mobile...' },
    'admin.orders.allStatuses': { bn: 'সব স্ট্যাটাস', en: 'All statuses' },
    'admin.orders.showing': { bn: 'মোট {count}টি অর্ডার দেখানো হচ্ছে', en: 'Showing {count} orders in total' },
    'admin.orders.noOrders': { bn: 'কোনো অর্ডার পাওয়া যায়নি।', en: 'No orders found.' },
    'admin.orders.details': { bn: 'অর্ডার বিবরণ', en: 'Order details' },
    'admin.orders.orderNumber': { bn: 'অর্ডার নম্বর', en: 'Order number' },
    'admin.orders.orderDate': { bn: 'অর্ডার তারিখ', en: 'Order date' },
    'admin.orders.transactionId': { bn: 'ট্রানজেকশন আইডি', en: 'Transaction ID' },
    'admin.orders.paymentNumber': { bn: 'পেমেন্ট নম্বর', en: 'Payment number' },
    'admin.orders.actionConfirm': { bn: 'কনফার্ম', en: 'Confirm' },
    'admin.orders.actionProcessing': { bn: 'প্রস্তুত হচ্ছে', en: 'Start processing' },
    'admin.orders.actionShip': { bn: 'শিপ করুন', en: 'Ship order' },
    'admin.orders.actionDelivered': { bn: 'ডেলিভারি সম্পন্ন', en: 'Mark delivered' },
    'admin.orders.actionCancel': { bn: 'বাতিল', en: 'Cancel' },
    'admin.orders.cancelConfirm': { bn: 'অর্ডারটি বাতিল করবেন? পণ্যের স্টক আবার যোগ করা হবে।', en: 'Cancel this order? Product stock will be restored.' },
    'admin.orders.updated': { bn: 'অর্ডারের স্ট্যাটাস আপডেট হয়েছে।', en: 'Order status updated.' },
    'admin.customers.title': { bn: 'কাস্টমার তথ্য', en: 'Customer information' },
    'admin.customers.description': { bn: 'অর্ডার করা গ্রাহকদের তথ্য ও রেজিস্টার্ড অ্যাকাউন্ট', en: 'Ordering customers and registered accounts' },
    'admin.customers.orderingCustomers': { bn: 'অর্ডার করা কাস্টমার', en: 'Customers who have ordered' },
    'admin.customers.sortedByMobile': { bn: 'মোবাইল নম্বর অনুযায়ী সারণিবদ্ধ', en: 'Grouped by mobile number' },
    'admin.customers.totalSpent': { bn: 'মোট খরচ', en: 'Total spent' },
    'admin.customers.lastOrder': { bn: 'সর্বশেষ অর্ডার', en: 'Last order' },
    'admin.customers.noCustomers': { bn: 'এখনো কোনো কাস্টমার অর্ডার করেননি।', en: 'No customer has placed an order yet.' },
    'admin.customers.registeredAccounts': { bn: 'রেজিস্টার্ড অ্যাকাউন্ট', en: 'Registered accounts' },
    'admin.customers.registeredDescription': { bn: 'Daily Mart অ্যাকাউন্ট খোলা গ্রাহক', en: 'Customers with a Daily Mart account' },
    'admin.customers.accountCreated': { bn: 'অ্যাকাউন্ট খোলার তারিখ', en: 'Account creation date' },
    'admin.customers.noAccounts': { bn: 'এখনো কোনো অ্যাকাউন্ট খোলেনি।', en: 'No accounts have been created yet.' },
    'admin.sales.title': { bn: 'বিক্রির হিসাব', en: 'Sales report' },
    'admin.sales.description': { bn: 'বাতিল অর্ডার বাদে আয়ের প্রতিবেদন', en: 'Revenue report excluding cancelled orders' },
    'admin.sales.csvExport': { bn: 'CSV এক্সপোর্ট', en: 'Export CSV' },
    'admin.sales.nonCancelled': { bn: 'বাতিল নয় এমন সব অর্ডার', en: 'All non-cancelled orders' },
    'admin.sales.revenueColumn': { bn: 'আয়', en: 'Revenue' },
    'admin.sales.collected': { bn: 'ডেলিভারি সম্পন্ন আয়', en: 'Delivered revenue' },
    'admin.sales.completedOrders': { bn: 'সম্পন্ন অর্ডার', en: 'Completed orders' },
    'admin.sales.averageOrder': { bn: 'গড় অর্ডার ভ্যালু', en: 'Average order value' },
    'admin.sales.perOrder': { bn: 'প্রতি অর্ডার', en: 'Per order' },
    'admin.sales.dailySales': { bn: 'দৈনিক বিক্রি', en: 'Daily sales' },
    'admin.sales.weekRevenue': { bn: 'গত ৭ দিনের আয়', en: 'Revenue for the last 7 days' },
    'admin.sales.paymentMethods': { bn: 'পেমেন্ট পদ্ধতি', en: 'Payment methods' },
    'admin.sales.paymentRevenue': { bn: 'পেমেন্টভিত্তিক আয়', en: 'Revenue by payment method' },
    'admin.sales.paymentOrderCount': { bn: '{count} অর্ডার', en: '{count} orders' },
    'admin.sales.recentRevenue': { bn: 'সর্বশেষ অর্ডারের আয়', en: 'Recent order revenue' },
    'admin.sales.databaseNote': { bn: 'ডেটাভেসে সংরক্ষিত অর্ডার ভিত্তিক', en: 'Based on orders saved in the database' },
    'admin.sales.noSales': { bn: 'এখনো কোনো বিক্রি নেই।', en: 'No sales yet.' },
    'admin.sales.downloaded': { bn: 'বিক্রির CSV ডাউনলোড হয়েছে।', en: 'Sales CSV downloaded.' },
    'admin.settings.title': { bn: 'স্টোর সেটিংস', en: 'Store settings' },
    'admin.settings.description': { bn: 'সেটিংস পরিবর্তন করলে স্টোরফ্রন্টে সঙ্গে সঙ্গে প্রযোজ্য হবে', en: 'Changes apply to the storefront immediately' },
    'admin.settings.contact': { bn: 'যোগাযোগ', en: 'Contact' },
    'admin.settings.customerInfo': { bn: 'গ্রাহকরা যে তথ্য দেখবেন', en: 'Information shown to customers' },
    'admin.settings.shopMobile': { bn: 'শপ মোবাইল নম্বর', en: 'Shop mobile number' },
    'admin.settings.whatsapp': { bn: 'WhatsApp নম্বর', en: 'WhatsApp number' },
    'admin.settings.facebookUrl': { bn: 'ফেসবুক পেজের URL', en: 'Facebook Page URL' },
    'admin.settings.facebookHint': { bn: 'খালি রাখলে Facebook লিংক দেখানো হবে না।', en: 'Leave blank to hide the Facebook link.' },
    'admin.settings.announcement': { bn: 'অনাউন্সমেন্ট বার', en: 'Announcement bar' },
    'admin.settings.englishAnnouncement': { bn: 'ইংরেজি অনাউন্সমেন্ট', en: 'English announcement' },
    'admin.settings.deliveryCharge': { bn: 'ডেলিভারি চার্জ', en: 'Delivery charge' },
    'admin.settings.deliveryDescription': { bn: 'সব অর্ডারের ডেলিভারি ৪০–৬০ মিনিটের ভিতরে • চার্জ অর্ডারের সময় যোগ হবে', en: 'All orders delivered within 40–60 minutes • Charges are added at checkout' },
    'admin.settings.insideDhaka': { bn: 'ঢাকার ভিতরে (৳)', en: 'Inside Dhaka (BDT)' },
    'admin.settings.outsideDhaka': { bn: 'ঢাকার বাইরে (৳)', en: 'Outside Dhaka (BDT)' },
    'admin.settings.freeThresholdLabel': { bn: 'ফ্রি ডেলিভারির ন্যূনতম অর্ডার', en: 'Free-delivery minimum order' },
    'admin.settings.freeThresholdHint': { bn: 'ঢাকার ভিতরে এই অঙ্কের সমান বা বেশি অর্ডারে ডেলিভারি চার্জ ৳০ হবে।', en: 'Delivery is free inside Dhaka for orders at or above this amount.' },
    'admin.settings.freeThreshold': { bn: 'ঢাকার ভিতরে {threshold}+ অর্ডারে ডেলিভারি চার্জ স্বয়ংক্রিয়ভাবে ৳০ হয়।', en: 'Delivery is automatically free inside Dhaka for orders of {threshold} or more.' },
    'admin.settings.paymentNumbers': { bn: 'পেমেন্ট নম্বর', en: 'Payment numbers' },
    'admin.settings.paymentNumbersDescription': { bn: 'বিকাশ, নগদ ও রকেটে পেমেন্টের সময় গ্রাহকদের কাছে দেখানো হবে', en: 'Shown to customers when they pay with bKash, Nagad or Rocket' },
    'admin.settings.bkash': { bn: 'বিকাশ নম্বর', en: 'bKash number' },
    'admin.settings.nagad': { bn: 'নগদ নম্বর', en: 'Nagad number' },
    'admin.settings.rocket': { bn: 'রকেট নম্বর', en: 'Rocket number' },
    'admin.settings.save': { bn: 'সেটিংস সংরক্ষণ করুন', en: 'Save settings' },
    'admin.settings.saved': { bn: 'স্টোর সেটিংস সংরক্ষণ হয়েছে।', en: 'Store settings saved.' },
    'admin.notifications.title': { bn: 'নোটিফিকেশন', en: 'Notifications' },
    'admin.notifications.subtitle': { bn: 'সব গুরুত্বপূর্ণ আপডেট এক জায়গায়', en: 'All important updates in one place' },
    'admin.notifications.readAll': { bn: 'সব পড়া হয়েছে', en: 'Mark all as read' },
    'admin.notifications.browserAlerts': { bn: 'ব্রাউজার অ্যালার্ট', en: 'Browser alerts' },
    'admin.notifications.unsupported': { bn: 'এই ব্রাউজারে ডেস্কটপ অ্যালার্ট সমর্থিত নয়। নোটিফিকেশন প্যানেলেই আপডেট দেখতে পাবেন।', en: 'Desktop alerts are not supported in this browser. You can still see updates in the notifications panel.' },
    'admin.notifications.secureContext': { bn: 'ব্রাউজার অ্যালার্ট চালু করতে HTTPS বা localhost ব্যবহার করুন। LAN HTTP-তেও প্যানেলের নোটিফিকেশন কাজ করবে।', en: 'Use HTTPS or localhost to enable browser alerts. Panel notifications still work on LAN HTTP.' },
    'admin.notifications.granted': { bn: 'ব্রাউজার অ্যালার্ট চালু আছে। পেজটি ব্যাকগ্রাউন্ডে থাকলেও নতুন আপডেট দেখাতে পারবে।', en: 'Browser alerts are enabled. You can receive new updates while the page is in the background.' },
    'admin.notifications.denied': { bn: 'ব্রাউজারের নোটিফিকেশন অনুমতি বন্ধ আছে। ব্রাউজার সেটিংস থেকে আবার চালু করতে পারেন।', en: 'Browser notification permission is off. You can enable it again in browser settings.' },
    'admin.notifications.requestPermission': { bn: 'নতুন অর্ডার বা মেসেজ এলে ব্রাউজার অ্যালার্ট পেতে অনুমতি দিন।', en: 'Allow browser alerts for new orders and messages.' },
    'admin.notifications.emptyTitle': { bn: 'এখনো কোনো নোটিফিকেশন নেই', en: 'No notifications yet' },
    'admin.notifications.emptyDescription': { bn: 'নতুন অর্ডার, পণ্য, ছবি বা মেসেজ এলে এখানে দেখবেন।', en: 'New orders, products, images and messages will appear here.' },
    'admin.notifications.typeOrder': { bn: 'অর্ডার', en: 'Order' },
    'admin.notifications.typeProduct': { bn: 'পণ্য', en: 'Product' },
    'admin.notifications.typeUpload': { bn: 'আপলোড', en: 'Upload' },
    'admin.notifications.typeMessage': { bn: 'মেসেজ', en: 'Message' },
    'admin.notifications.typeUpdate': { bn: 'আপডেট', en: 'Update' },
    'admin.notifications.enabled': { bn: 'ব্রাউজার অ্যালার্ট চালু হয়েছে।', en: 'Browser alerts enabled.' },
    'admin.notifications.secureRequired': { bn: 'ব্রাউজার অ্যালার্টের জন্য HTTPS বা localhost প্রয়োজন।', en: 'HTTPS or localhost is required for browser alerts.' },
    'admin.notifications.permissionDenied': { bn: 'নোটিফিকেশন অনুমতি দেওয়া হয়নি।', en: 'Notification permission was not granted.' },
    'admin.notifications.notSupported': { bn: 'এই ব্রাউজারে ব্রাউজার অ্যালার্ট সমর্থিত নয়।', en: 'Browser alerts are not supported in this browser.' },
    'admin.notifications.unreadMessages': { bn: '{count}টি অপঠিত মেসেজ', en: '{count} unread messages' },
    'admin.notifications.eventNewOrder': { bn: 'নতুন অর্ডার এসেছে', en: 'New order received' },
    'admin.notifications.eventNewOrderBody': { bn: '{name} • {orderNumber} • {amount}', en: '{name} • {orderNumber} • {amount}' },
    'admin.notifications.eventImageUploaded': { bn: 'নতুন ছবি আপলোড হয়েছে', en: 'New image uploaded' },
    'admin.notifications.eventImageUploadedBody': { bn: '{name}', en: '{name}' },
    'admin.notifications.eventProductAdded': { bn: 'নতুন পণ্য যোগ হয়েছে', en: 'New product added' },
    'admin.notifications.eventProductUpdated': { bn: 'পণ্য আপডেট হয়েছে', en: 'Product updated' },
    'admin.notifications.eventProductDeleted': { bn: 'পণ্য ডিলিট হয়েছে', en: 'Product deleted' },
    'admin.notifications.eventProductBody': { bn: '{name}', en: '{name}' },
    'admin.notifications.eventCustomerMessage': { bn: 'নতুন কাস্টমার মেসেজ', en: 'New customer message' },
    'admin.notifications.eventCustomerMessageBody': { bn: '{name}: {message}', en: '{name}: {message}' },
    'admin.messages.title': { bn: 'কাস্টমার মেসেজ', en: 'Customer messages' },
    'admin.messages.noMessages': { bn: 'এখনো কোনো কাস্টমার মেসেজ নেই।', en: 'No customer messages yet.' },
    'admin.messages.startConversation': { bn: 'কথোপকথন শুরু করুন', en: 'Start a conversation' },
    'admin.messages.select': { bn: 'গ্রাহকের মেসেজ নির্বাচন করুন', en: 'Select a customer message' },
    'admin.messages.selectDescription': { bn: 'বাম দিকের কথোপকথন খুললে এখানে মেসেজ দেখতে ও উত্তর দিতে পারবেন।', en: 'Open a conversation on the left to view and reply to messages here.' },
    'admin.messages.loading': { bn: 'মেসেজ লোড হচ্ছে...', en: 'Loading messages...' },
    'admin.messages.closeConversation': { bn: 'বন্ধ করুন', en: 'Close conversation' },
    'admin.messages.reopenConversation': { bn: 'আবার খুলুন', en: 'Reopen conversation' },
    'admin.messages.sendFirst': { bn: 'প্রথম মেসেজটি পাঠান।', en: 'Send the first message.' },
    'admin.content.title': { bn: 'ওয়েবসাইটের লেখা', en: 'Website content' },
    'admin.content.subtitle': { bn: 'সব লেখা বাংলা ও ইংরেজিতে আলাদাভাবে এডিট করুন', en: 'Edit every text separately in Bengali and English' },
    'admin.content.nav': { bn: 'ওয়েবসাইট কনটেন্ট', en: 'Website content' },
    'admin.content.description': { bn: 'পরিবর্তন সংরক্ষণ করলে স্টোরফ্রন্ট ও অ্যাডমিন প্যানেলে সঙ্গে সঙ্গে দেখা যাবে।', en: 'Saved changes appear immediately on the storefront and in the admin panel.' },
    'admin.content.search': { bn: 'লেখা বা কী দিয়ে খুঁজুন...', en: 'Search text or key...' },
    'admin.content.allGroups': { bn: 'সব অংশ', en: 'All sections' },
    'admin.content.bengali': { bn: 'বাংলা', en: 'Bengali' },
    'admin.content.english': { bn: 'ইংরেজি', en: 'English' },
    'admin.content.save': { bn: 'সব লেখা সংরক্ষণ করুন', en: 'Save all content' },
    'admin.content.saved': { bn: 'ওয়েবসাইটের লেখা সংরক্ষণ হয়েছে।', en: 'Website content saved.' },
    'admin.content.noResults': { bn: 'এই খোঁজে কোনো লেখা পাওয়া যায়নি।', en: 'No content matched your search.' },
    'admin.content.showing': { bn: '{count}টি লেখা দেখানো হচ্ছে', en: 'Showing {count} text entries' },
    'admin.content.group.common': { bn: 'সাধারণ লেখা', en: 'Common text' },
    'admin.content.group.brand': { bn: 'ব্র্যান্ড', en: 'Brand' },
    'admin.content.group.announcement': { bn: 'অনাউন্সমেন্ট', en: 'Announcement' },
    'admin.content.group.nav': { bn: 'মেনু ও নেভিগেশন', en: 'Navigation' },
    'admin.content.group.download': { bn: 'APK ডাউনলোড পাতা', en: 'APK download page' },
    'admin.content.group.category': { bn: 'ক্যাটাগরি', en: 'Categories' },
    'admin.content.group.header': { bn: 'হেডার', en: 'Header' },
    'admin.content.group.footer': { bn: 'ফুটার', en: 'Footer' },
    'admin.content.group.home': { bn: 'হোমপেজ', en: 'Home page' },
    'admin.content.group.product': { bn: 'পণ্যের পাতা', en: 'Product page' },
    'admin.content.group.shop': { bn: 'শপ পাতা', en: 'Shop page' },
    'admin.content.group.cart': { bn: 'কার্ট', en: 'Cart' },
    'admin.content.group.checkout': { bn: 'চেকআউট', en: 'Checkout' },
    'admin.content.group.order': { bn: 'অর্ডার', en: 'Order' },
    'admin.content.group.account': { bn: 'অ্যাকাউন্ট', en: 'Account' },
    'admin.content.group.auth': { bn: 'লগইন ও OTP', en: 'Login & OTP' },
    'admin.content.group.track': { bn: 'অর্ডার ট্র্যাকিং', en: 'Order tracking' },
    'admin.content.group.policy': { bn: 'পলিসি', en: 'Policies' },
    'admin.content.group.contact': { bn: 'যোগাযোগ', en: 'Contact' },
    'admin.content.group.support': { bn: 'সাপোর্ট চ্যাট', en: 'Support chat' },
    'admin.content.group.status': { bn: 'অর্ডার স্ট্যাটাস', en: 'Order statuses' },
    'admin.content.group.payment': { bn: 'পেমেন্ট পদ্ধতি', en: 'Payment methods' },
    'admin.content.group.admin': { bn: 'অ্যাডমিন প্যানেল', en: 'Admin panel' },
    'admin.content.group.error': { bn: 'ত্রুটি বার্তা', en: 'Error messages' },

    'error.tooManyRequests': { bn: 'অনেক বেশি অনুরোধ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।', en: 'Too many requests. Please try again shortly.' },
    'error.forbidden': { bn: 'অনুমোদিত নয়।', en: 'Not allowed.' },
    'error.loginRequired': { bn: 'অ্যাকাউন্টে লগইন করুন।', en: 'Please log in to your account.' },
    'error.adminRequired': { bn: 'শুধু অ্যাডমিন প্রবেশ করতে পারবেন।', en: 'Only admins can access this area.' },
    'error.nameInvalid': { bn: 'নাম সঠিকভাবে লিখুন।', en: 'Enter a valid name.' },
    'error.fieldInvalid': { bn: '{field} সঠিকভাবে লিখুন।', en: 'Enter a valid {field}.' },
    'error.addressInvalid': { bn: 'ঠিকানা সঠিকভাবে লিখুন।', en: 'Enter a valid address.' },
    'error.transactionIdInvalid': { bn: 'ট্রানজেকশন আইডি সঠিকভাবে লিখুন।', en: 'Enter a valid transaction ID.' },
    'error.priceInvalid': { bn: 'দাম সঠিকভাবে লিখুন।', en: 'Enter a valid price.' },
    'error.originalPriceInvalid': { bn: 'অফার মূল্য সঠিকভাবে লিখুন।', en: 'Enter a valid original price.' },
    'error.stockInvalid': { bn: 'স্টক সঠিকভাবে লিখুন।', en: 'Enter a valid stock quantity.' },
    'error.announcementInvalid': { bn: 'অনাউন্সমেন্ট সঠিকভাবে লিখুন।', en: 'Enter a valid announcement.' },
    'error.phoneInvalid': { bn: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।', en: 'Enter a valid 11-digit mobile number.' },
    'error.emailInvalid': { bn: 'সঠিক ইমেইল ঠিকানা দিন।', en: 'Enter a valid email address.' },
    'error.messageLength': { bn: 'মেসেজ ১ থেকে ২০০০ অক্ষরের মধ্যে লিখুন।', en: 'Messages must be between 1 and 2,000 characters.' },
    'error.productCategory': { bn: 'সঠিক ক্যাটাগরি নির্বাচন করুন।', en: 'Select a valid category.' },
    'error.productSelection': { bn: 'সঠিক পণ্য নির্বাচন করুন।', en: 'Select a valid product.' },
    'error.productNotFound': { bn: 'পণ্যটি পাওয়া যায়নি।', en: 'Product not found.' },
    'error.otpSendFailed': { bn: 'OTP পাঠানো যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।', en: 'Could not send the OTP. Please try again shortly.' },
    'error.phoneExists': { bn: 'এই মোবাইল নম্বর দিয়ে ইতিমধ্যে অ্যাকাউন্ট রয়েছে। লগইন করুন।', en: 'An account already exists with this mobile number. Please log in.' },
    'error.otpHourlyLimit': { bn: 'এই নম্বরে এক ঘণ্টায় অনেক OTP পাঠানো হয়েছে। এক ঘণ্টা পরে চেষ্টা করুন।', en: 'Too many OTPs were sent to this number in one hour. Try again in an hour.' },
    'error.otpResendWait': { bn: 'আবার OTP পাঠাতে {seconds} সেকেন্ড অপেক্ষা করুন।', en: 'Wait {seconds} seconds before requesting another OTP.' },
    'error.passwordLength': { bn: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।', en: 'Password must be at least 8 characters.' },
    'error.passwordMismatch': { bn: 'পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড মিলছে না।', en: 'Password and confirmation do not match.' },
    'error.otpRequired': { bn: '৬ সংখ্যার OTP কোড দিন।', en: 'Enter a 6-digit OTP.' },
    'error.accountExists': { bn: 'এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট রয়েছে।', en: 'An account already exists with this mobile number or email.' },
    'error.otpExpired': { bn: 'OTP কোডের মেয়াদ শেষ হয়েছে। নতুন OTP পাঠান।', en: 'The OTP has expired. Request a new OTP.' },
    'error.otpAttempts': { bn: 'অনেকবার ভুল OTP দেওয়া হয়েছে। নতুন OTP পাঠান।', en: 'Too many incorrect OTP attempts. Request a new OTP.' },
    'error.otpIncorrect': { bn: 'OTP কোড সঠিক নয়। আবার চেষ্টা করুন।', en: 'Incorrect OTP. Please try again.' },
    'error.otpUsed': { bn: 'OTP কোডটি আর ব্যবহারযোগ্য নয়। নতুন OTP পাঠান।', en: 'This OTP can no longer be used. Request a new OTP.' },
    'error.phoneOrOtpIncorrect': { bn: 'মোবাইল নম্বর বা OTP কোড সঠিক নয়।', en: 'Mobile number or OTP is incorrect.' },
    'error.credentialsRequired': { bn: 'ইমেইল/মোবাইল ও পাসওয়ার্ড দিন।', en: 'Enter your email/mobile number and password.' },
    'error.credentialsIncorrect': { bn: 'ইমেইল, মোবাইল বা পাসওয়ার্ড সঠিক নয়।', en: 'Email, mobile number or password is incorrect.' },
    'error.cartEmpty': { bn: 'কার্টে পণ্য যোগ করুন।', en: 'Add products to your cart.' },
    'error.paymentMethodRequired': { bn: 'পেমেন্ট পদ্ধতি নির্বাচন করুন।', en: 'Select a payment method.' },
    'error.cartInvalid': { bn: 'কার্টের পণ্য বা পরিমাণ সঠিক নয়।', en: 'Cart products or quantities are invalid.' },
    'error.productUnavailable': { bn: 'একটি পণ্য আর পাওয়া যায়নি। কার্ট আপডেট করে আবার চেষ্টা করুন।', en: 'A product is no longer available. Update your cart and try again.' },
    'error.stockForProduct': { bn: '{product}-এর পর্যাপ্ত স্টক নেই।', en: 'Not enough stock for {product}.' },
    'error.stockChanged': { bn: 'স্টক পরিবর্তন হয়েছে। আবার চেষ্টা করুন।', en: 'Stock has changed. Please try again.' },
    'error.orderTrackMismatch': { bn: 'অর্ডার নম্বর ও মোবাইল নম্বর মিলছে না।', en: 'Order number and mobile number do not match.' },
    'error.orderNotFound': { bn: 'অর্ডার পাওয়া যায়নি।', en: 'Order not found.' },
    'error.imageType': { bn: 'শুধু JPG, PNG বা WebP ছবি আপলোড করুন।', en: 'Upload only JPG, PNG or WebP images.' },
    'error.imageRequired': { bn: 'একটি ছবি নির্বাচন করুন।', en: 'Select an image.' },
    'error.imageInvalid': { bn: 'ছবির ফাইলটি সঠিক নয়।', en: 'The image file is invalid.' },
    'error.imagePathInvalid': { bn: 'সঠিক ছবি আপলোড করুন।', en: 'Upload a valid image.' },
    'error.offerPrice': { bn: 'অফার মূল্য সাধারণ দামের চেয়ে কম হতে পারবে না।', en: 'Original price cannot be lower than the selling price.' },
    'error.changesRequired': { bn: 'পরিবর্তনের তথ্য দিন।', en: 'Enter the changes to make.' },
    'error.statusTransition': { bn: 'এই স্ট্যাটাসে অর্ডার পরিবর্তন করা যাবে না।', en: 'The order cannot be changed from this status.' },
    'error.deliveryChargeInvalid': { bn: 'ডেলিভারি চার্জ সঠিকভাবে লিখুন।', en: 'Enter a valid delivery charge.' },
    'error.freeDeliveryThresholdInvalid': { bn: 'ফ্রি ডেলিভারির ন্যূনতম অর্ডার সঠিকভাবে লিখুন।', en: 'Enter a valid free-delivery minimum order.' },
    'error.rocketNumber': { bn: 'সঠিক রকেট নম্বর দিন।', en: 'Enter a valid Rocket number.' },
    'error.facebookUrl': { bn: 'সঠিক Facebook Page লিংক দিন।', en: 'Enter a valid Facebook Page link.' },
    'error.notificationInvalid': { bn: 'নোটিফিকেশনটি সঠিক নয়।', en: 'Invalid notification.' },
    'error.conversationInvalid': { bn: 'কথোপকথনটি সঠিক নয়।', en: 'Invalid conversation.' },
    'error.conversationNotFound': { bn: 'কথোপকথন পাওয়া যায়নি।', en: 'Conversation not found.' },
    'error.conversationStatus': { bn: 'কথোপকথনের স্ট্যাটাস সঠিক নয়।', en: 'Invalid conversation status.' },
    'error.contentRequired': { bn: 'কনটেন্টের তথ্য দিন।', en: 'Enter the content data.' },
    'error.contentKeyUnknown': { bn: 'অজানা কনটেন্ট কী।', en: 'Unknown content key.' },
    'error.contentValueInvalid': { bn: 'কনটেন্টের মান সঠিক নয়।', en: 'The content value is invalid.' },
    'error.contentTextInvalid': { bn: 'কনটেন্টের লেখা সঠিক নয়।', en: 'The content text is invalid.' },
    'error.contentChangeRequired': { bn: 'কমপক্ষে একটি লেখা পরিবর্তন করুন।', en: 'Change at least one text entry.' },
    'error.supportIdentity': { bn: 'মেসেজ শুরু করার জন্য নাম ও মোবাইল নম্বর দিন।', en: 'Enter your name and mobile number to start a conversation.' },
    'error.apiNotFound': { bn: 'API পাওয়া যায়নি।', en: 'API not found.' },
    'error.fileTooLarge': { bn: 'ছবির আকার ৫MB-এর কম হতে হবে।', en: 'Image size must be under 5MB.' },
    'error.uploadFailed': { bn: 'ছবি আপলোড করা যায়নি।', en: 'Could not upload the image.' },
    'error.server': { bn: 'সার্ভারে সমস্যা হয়েছে। আবার চেষ্টা করুন।', en: 'Server error. Please try again.' }
  });

  Object.keys(defaults).forEach(key => Object.freeze(defaults[key]));

  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const normalizeLookup = value => String(value).trim().replace(/\s+/g, ' ');
  let overrides = Object.create(null);
  const customExactKeys = Object.create(null);
  const subscribers = new Set();
  const textStates = new WeakMap();
  const attributeStates = new WeakMap();
  const directTextStates = new WeakMap();

  function storage() {
    try { return global.localStorage || null; } catch { return null; }
  }

  function normalizeLocale(value) {
    const language = typeof value === 'string' ? value.trim().toLowerCase().split('-')[0] : '';
    return language === 'en' ? 'en' : 'bn';
  }

  function readLocale() {
    try { return normalizeLocale(storage()?.getItem(STORAGE_KEY)); } catch { return 'bn'; }
  }

  let locale = readLocale();

  function syncDocumentLang() {
    if (doc?.documentElement) doc.documentElement.lang = locale;
  }

  function getLocale() {
    return locale;
  }

  function dispatchLocaleChange(previousLocale) {
    if (!doc || typeof doc.dispatchEvent !== 'function') return;
    const EventConstructor = doc.defaultView?.CustomEvent || global.CustomEvent;
    if (typeof EventConstructor !== 'function') return;
    doc.dispatchEvent(new EventConstructor('daily-mart:locale-change', {
      bubbles: true,
      composed: true,
      detail: { locale, previousLocale }
    }));
  }

  function notifySubscribers() {
    Array.from(subscribers).forEach(callback => {
      try { callback(locale, api); } catch (error) {
        if (global.console?.error) global.console.error(error);
      }
    });
  }

  function setLocale(value) {
    const previousLocale = locale;
    locale = normalizeLocale(value);
    try { storage()?.setItem(STORAGE_KEY, locale); } catch {}
    syncDocumentLang();
    notifySubscribers();
    dispatchLocaleChange(previousLocale);
    return locale;
  }

  function subscribe(callback) {
    if (typeof callback !== 'function') return function noop() {};
    subscribers.add(callback);
    return () => subscribers.delete(callback);
  }

  function setContent(content) {
    const nextOverrides = Object.create(null);
    if (content && typeof content === 'object') {
      Object.keys(defaults).forEach(key => {
        const value = content[key];
        if (!value || typeof value !== 'object') return;
        const entry = {};
        if (typeof value.bn === 'string') entry.bn = value.bn;
        if (typeof value.en === 'string') entry.en = value.en;
        if (hasOwn(entry, 'bn') || hasOwn(entry, 'en')) nextOverrides[key] = entry;
      });
    }
    overrides = nextOverrides;
    Object.keys(customExactKeys).forEach(key => delete customExactKeys[key]);
    Object.keys(nextOverrides).forEach(key => {
      ['bn', 'en'].forEach(language => {
        const value = nextOverrides[key][language];
        if (typeof value === 'string' && value.trim() && value !== defaults[key][language] && !hasOwn(customExactKeys, normalizeLookup(value))) {
          customExactKeys[normalizeLookup(value)] = key;
        }
      });
    });
    return api;
  }

  function interpolate(value, vars) {
    if (!vars || typeof vars !== 'object') return value;
    return value.replace(/\{([A-Za-z0-9_]+)\}/g, (match, name) => hasOwn(vars, name) ? String(vars[name] ?? '') : match);
  }

  function t(key, vars) {
    const name = String(key);
    if (!hasOwn(defaults, name)) return name;
    const override = overrides[name];
    const value = typeof override?.[locale] === 'string' ? override[locale] : defaults[name][locale];
    return interpolate(value, vars);
  }

  // Exact matches have no DOM context, so the first canonical key wins duplicate labels.
  const exactKeys = Object.create(null);
  Object.keys(defaults).forEach(key => {
    ['bn', 'en'].forEach(language => {
      const value = normalizeLookup(defaults[key][language]);
      if (value && !/\{[A-Za-z0-9_]+\}/.test(value) && !hasOwn(exactKeys, value)) exactKeys[value] = key;
    });
  });

  function parseNumber(value) {
    const normalized = String(value).replace(/[০-৯]/g, digit => String(BENGALI_DIGITS.indexOf(digit))).replace(/,/g, '').trim();
    return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
  }

  function localizeDigits(value) {
    const latin = String(value).replace(/[০-৯]/g, digit => String(BENGALI_DIGITS.indexOf(digit)));
    return locale === 'bn' ? latin.replace(/\d/g, digit => BENGALI_DIGITS[Number(digit)]) : latin;
  }

  function formatNumber(value) {
    const number = Number(value);
    const safeValue = Number.isFinite(number) ? number : 0;
    let formatted;
    try {
      formatted = new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-IN', { maximumFractionDigits: 2 }).format(safeValue);
    } catch {
      formatted = String(safeValue);
    }
    return localizeDigits(formatted);
  }

  function formatPhone(value) {
    return localizeDigits(String(value || '').replace(/\D/g, ''));
  }

  function formatMoney(value) {
    const number = Number(value);
    const safeValue = Number.isFinite(number) ? number : 0;
    let formatted;
    try {
      formatted = new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-IN', { maximumFractionDigits: 2 }).format(safeValue);
    } catch {
      formatted = String(safeValue);
    }
    return `${locale === 'bn' ? '৳' : 'BDT '}${localizeDigits(formatted)}`;
  }

  function dateValue(value) {
    if (value === null || value === undefined || value === '') return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatDate(value, options) {
    const date = dateValue(value);
    if (!date) return '';
    const settings = options || { day: 'numeric', month: 'long', year: 'numeric' };
    let formatted;
    try {
      formatted = new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD-u-nu-beng' : 'en-GB-u-nu-latn', settings).format(date);
    } catch {
      formatted = new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', settings).format(date);
    }
    return localizeDigits(formatted);
  }

  function formatDateTime(value) {
    return formatDate(value, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  function localeCategory(slug) {
    const key = `category.${String(slug || '')}`;
    return hasOwn(defaults, key) ? t(key) : String(slug || '');
  }

  function localePayment(method) {
    const key = `payment.${String(method || '').toLowerCase()}`;
    return hasOwn(defaults, key) ? t(key) : String(method || '');
  }

  function localeOrderStatus(status) {
    const key = `status.${String(status || '').toLowerCase()}`;
    return hasOwn(defaults, key) ? t(key) : String(status || '');
  }

  function firstText(...values) {
    for (const value of values) {
      if (typeof value === 'string' && value.trim()) return value;
    }
    return '';
  }

  function localizedProductName(product) {
    if (!product) return '';
    return locale === 'en'
      ? firstText(product.nameEn, product.name_en, product.name, product.nameBn, product.name_bn)
      : firstText(product.nameBn, product.name_bn, product.name);
  }

  function localizedProductDescription(product) {
    if (!product) return '';
    return locale === 'en'
      ? firstText(product.descriptionEn, product.description_en, product.description, product.descriptionBn, product.description_bn)
      : firstText(product.descriptionBn, product.description_bn, product.description);
  }

  function localizedProductBadge(product) {
    if (!product) return '';
    if (locale === 'en') {
      const english = firstText(product.badgeEn, product.badge_en);
      if (english) return english;
    }
    const badge = firstText(product.badgeBn, product.badge_bn, product.badge);
    if (!badge) return '';
    const key = exactKeys[normalizeLookup(badge)];
    if (key && key.startsWith('product.badge')) return t(key);
    return translateDynamic(normalizeLookup(badge)) || badge;
  }

  function localizedCategoryName(product) {
    if (!product) return '';
    const key = `category.${String(product.category || '')}`;
    if (hasOwn(defaults, key)) return t(key);
    return locale === 'en'
      ? firstText(product.categoryEn, product.category_en, product.categoryBn, product.category_bn, product.category)
      : firstText(product.categoryBn, product.category_bn, product.category);
  }

  function localizedNotification(notification) {
    if (!notification) return { title: '', body: '' };
    let params = notification.bodyParams ?? notification.body_params;
    if (typeof params === 'string') {
      try { params = JSON.parse(params); } catch { params = null; }
    }
    const titleKey = notification.titleKey ?? notification.title_key;
    const bodyKey = notification.bodyKey ?? notification.body_key;
    const vars = Object.create(null);
    if (params && typeof params === 'object') {
      Object.entries(params).forEach(([key, value]) => {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          vars[key] = firstText(value[locale], value.bn, value.en);
        } else {
          vars[key] = value;
        }
      });
    }
    if (bodyKey === 'admin.notifications.eventNewOrderBody' && /^\d+(?:\.\d+)?$/.test(String(vars.amount ?? ''))) {
      vars.amount = formatMoney(Number(vars.amount));
    }
    return {
      title: hasOwn(defaults, titleKey) ? t(titleKey) : String(notification.title || ''),
      body: hasOwn(defaults, bodyKey) ? t(bodyKey, vars) : String(notification.body || '')
    };
  }

  const monthNumbers = {
    'জানুয়ারি': 1, 'ফেব্রুয়ারি': 2, 'মার্চ': 3, 'এপ্রিল': 4, 'মে': 5, 'জুন': 6,
    'জুলাই': 7, 'আগস্ট': 8, 'সেপ্টেম্বর': 9, 'অক্টোবর': 10, 'নভেম্বর': 11, 'ডিসেম্বর': 12,
    'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
    'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12,
    'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'Jun': 6, 'Jul': 7, 'Aug': 8, 'Sep': 9, 'Sept': 9, 'Oct': 10, 'Nov': 11, 'Dec': 12
  };

  function parseLocalizedDate(value) {
    const text = String(value).replace(/[০-৯]/g, digit => String(BENGALI_DIGITS.indexOf(digit))).trim().replace(/,/g, '');
    let match = text.match(/^(\d{1,2})\s+([A-Za-z\u0980-\u09FF]+)\s+(\d{4})$/);
    let year;
    let month;
    let day;
    if (match) {
      day = Number(match[1]);
      month = monthNumbers[match[2]];
      year = Number(match[3]);
    } else if ((match = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/))) {
      day = Number(match[1]);
      month = Number(match[2]);
      year = Number(match[3]);
    } else if ((match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/))) {
      year = Number(match[1]);
      month = Number(match[2]);
      day = Number(match[3]);
    }
    if (!year || !month || !day || month > 12 || day > 31) return null;
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }

  const dynamicRules = [
    {
      pattern: /^বিউটি থেকে ইলেকট্রিক—বিভিন্ন ব্র্যান্ডের ([০-৯0-9,]+)টি পণ্যে আপনার প্রতিদিনের সব প্রয়োজন।$/,
      resolve: match => t('home.heroDescription', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^“([^”]+)” এর ফলাফল$/,
      resolve: match => t('shop.searchResults', { query: match[1] })
    },
    {
      pattern: /^(.+) কার্টে যোগ হয়েছে।$/,
      resolve: match => t('cart.addedItem', { product: match[1] })
    },
    {
      pattern: /^(.+)-এ পেমেন্ট করুন$/,
      resolve: match => {
        const key = exactKeys[normalizeLookup(match[1])];
        return key && key.startsWith('payment.') ? t('checkout.payWith', { method: t(key) }) : null;
      }
    },
    {
      pattern: /^ধন্যবাদ, (.+)!$/,
      resolve: match => t('order.successThanks', { name: match[1] })
    },
    {
      pattern: /^স্বাগতম, (.+)$/,
      resolve: match => t('account.welcomeName', { name: match[1] })
    },
    {
      pattern: /^শুভ দিন, (.+)$/,
      resolve: match => t('admin.dashboard.greeting', { name: match[1] })
    },
    {
      pattern: /^“(.+)” পণ্যটি ডিলিট করবেন\? পূর্ববর্তী অর্ডারের তথ্য সংরক্ষিত থাকবে।$/,
      resolve: match => t('admin.products.deleteConfirm', { name: match[1] })
    },
    {
      pattern: /^(.+)-এর পর্যাপ্ত স্টক নেই।$/,
      resolve: match => t('error.stockForProduct', { product: match[1] })
    },
    {
      pattern: /^অর্ডার তারিখ: (.+)$/,
      resolve: match => {
        const date = parseLocalizedDate(match[1]);
        return date ? t('order.date', { date: formatDate(date) }) : null;
      }
    },
    {
      pattern: /^সর্বশেষ আপডেট: (.+)$/,
      resolve: match => {
        const date = parseLocalizedDate(match[1]);
        return date ? t('policy.updatedOn', { date: formatDate(date) }) : null;
      }
    },
    {
      pattern: /^অর্ডারের স্ট্যাটাস: (.+)$/,
      resolve: match => {
        const key = exactKeys[normalizeLookup(match[1])];
        return key && key.startsWith('status.') ? t('order.statusValue', { status: t(key) }) : null;
      }
    },
    {
      pattern: /^আপনার স্টোরে মোট ([০-৯0-9,]+)টি পণ্য রয়েছে$/,
      resolve: match => t('admin.products.description', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^মোট ([০-৯0-9,]+)টি পণ্য দেখানো হচ্ছে$/,
      resolve: match => t('admin.products.showing', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^মোট ([০-৯0-9,]+)টি অর্ডার দেখানো হচ্ছে$/,
      resolve: match => t('admin.orders.showing', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+)টি পণ্য পাওয়া গেছে$/,
      resolve: match => t('shop.countFound', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+)টি পণ্য অর্ডারের জন্য প্রস্তুত$/,
      resolve: match => {
        const count = parseNumber(match[1]);
        return t(count === 1 ? 'cart.readyCountOne' : 'cart.readyCount', { count: formatNumber(count) });
      }
    },
    {
      pattern: /^সব ([০-৯0-9,]+)টি দেখুন$/,
      resolve: match => t('home.electronicsViewAll', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^আরও পণ্য দেখুন \(([০-৯0-9,]+)\)$/,
      resolve: match => t('shop.loadMore', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+)টি পেন্ডিং$/,
      resolve: match => t('admin.dashboard.pendingNote', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+)টি কম স্টকে$/,
      resolve: match => t('admin.dashboard.lowStockNote', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+)টি পণ্য$/,
      resolve: match => {
        const count = parseNumber(match[1]);
        return t(count === 1 ? 'common.countProductOne' : 'common.countProducts', { count: formatNumber(count) });
      }
    },
    {
      pattern: /^([০-৯0-9,]+)টি পণ্য • (.+)$/,
      resolve: match => {
        const key = exactKeys[normalizeLookup(match[2])];
        return key && key.startsWith('payment.')
          ? t('account.itemsPayment', { count: formatNumber(parseNumber(match[1])), payment: t(key) })
          : null;
      }
    },
    {
      pattern: /^নোট: ([\s\S]+)$/,
      resolve: match => t('order.note', { note: match[1] })
    },
    {
      pattern: /^([০-৯0-9,]+)টি রিভিউ$/,
      resolve: match => t('common.countReviews', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^স্টকে আছে — ([০-৯0-9,]+)টি$/,
      resolve: match => t('product.inStock', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+) জন$/,
      resolve: match => t('common.countCustomers', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+) অর্ডার$/,
      resolve: match => t('common.countOrders', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,]+)টি অপঠিত মেসেজ$/,
      resolve: match => t('admin.notifications.unreadMessages', { count: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^([০-৯0-9,.]+)\/৫ রেটিং$/,
      resolve: match => {
        const rating = parseNumber(match[1]);
        return Number.isFinite(rating) ? `${formatNumber(rating)}/5 ${t('common.rating')}` : null;
      }
    },
    {
      pattern: /^([০-৯0-9,.]+)% ছাড়$/,
      resolve: match => t('common.discountPercent', { percent: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^একটি ((?:৳\s*|BDT\s*)[০-৯0-9,]+(?:\.[০-৯0-9]+)?)$/,
      resolve: match => t('cart.unitPrice', { price: formatMoney(parseNumber(match[1].replace(/^(?:৳\s*|BDT\s*)/, ''))) })
    },
    {
      pattern: /^আরও ((?:৳\s*|BDT\s*)[০-৯0-9,]+(?:\.[০-৯0-9]+)?) অর্ডার করলে ঢাকার ভিতরে ফ্রি ডেলিভারি।$/,
      resolve: match => t('cart.freeDeliveryRemaining', { amount: formatMoney(parseNumber(match[1].replace(/^(?:৳\s*|BDT\s*)/, ''))) })
    },
    {
      pattern: /^মোট ((?:৳\s*|BDT\s*)[০-৯0-9,]+(?:\.[০-৯0-9]+)?)$/,
      resolve: match => t('order.totalWithAmount', { amount: formatMoney(parseNumber(match[1].replace(/^(?:৳\s*|BDT\s*)/, ''))) })
    },
    {
      pattern: /^৪০–৬০ মিনিট • (ফ্রি ডেলিভারি|(?:৳\s*|BDT\s*)[০-৯0-9,]+(?:\.[০-৯0-9]+)?)$/,
      resolve: match => {
        const charge = match[1] === 'ফ্রি ডেলিভারি' ? t('checkout.deliveryFree') : formatMoney(parseNumber(match[1].replace(/^(?:৳\s*|BDT\s*)/, '')));
        return t('checkout.deliveryChoice', { time: t('checkout.deliveryEstimate'), charge });
      }
    },
    {
      pattern: /^আবার OTP পাঠাতে ([০-৯0-9]+) সেকেন্ড অপেক্ষা করুন।$/,
      resolve: match => t('error.otpResendWait', { seconds: formatNumber(parseNumber(match[1])) })
    },
    {
      pattern: /^আবার পাঠান \(([০-৯0-9]+):([০-৯0-9]{2})\)$/,
      resolve: match => t('auth.resendIn', { time: `${formatNumber(parseNumber(match[1]))}:${localizeDigits(match[2])}` })
    },
    {
      pattern: /^টেস্ট মোড — OTP: ([০-৯0-9]+) — ৫ মিনিটের মধ্যে লিখুন।$/,
      resolve: match => t('auth.testModeOtp', { code: localizeDigits(match[1]) })
    },
    {
      pattern: /^© ([০-৯0-9]{4}) Daily Mart\. সর্বস্বত্ব সংরক্ষিত।$/,
      resolve: match => t('footer.copyright', { year: localizeDigits(match[1]) })
    },
    {
      pattern: /^((?:৳\s*|BDT\s*)[০-৯0-9,]+(?:\.[০-৯0-9]+)?)$/,
      resolve: match => formatMoney(parseNumber(match[1].replace(/^(?:৳\s*|BDT\s*)/, '')))
    },
    {
      pattern: /^([০-৯0-9]+)%$/,
      resolve: match => `${formatNumber(parseNumber(match[1]))}%`
    }
  ];

  function translateDynamic(text, sourceText = text) {
    for (const rule of dynamicRules) {
      let match = sourceText.match(rule.pattern);
      if (!match && sourceText !== text) match = text.match(rule.pattern);
      if (match) {
        const result = rule.resolve(match);
        if (result !== null && result !== undefined) return result;
      }
    }
    return null;
  }

  function translate(text) {
    if (typeof text !== 'string') return text;
    const sourceText = text.trim();
    const normalized = normalizeLookup(text);
    const key = customExactKeys[normalized] || exactKeys[normalized];
    if (key) return t(key);
    const dynamic = translateDynamic(normalized, sourceText);
    return dynamic === null ? text : dynamic;
  }

  function skippedElement(element) {
    return element?.nodeType === 1 && ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION'].includes(element.tagName);
  }

  // User-authored text and product/customer names must remain unchanged.
  const untranslatedContentSelector = [
    '.product-name', '.product-detail-info h1', '.quick-product-info h2',
    '.product-detail .breadcrumb > span:last-child', '.cart-line h3', '.drawer-item h3',
    '.checkout-item strong', '.admin-table-product strong', '.admin-table-product small',
    '.admin-low-item strong', '.admin-order-item strong', '.detail-description',
    '.quick-product-info > p:not(.product-category)', '.profile-card h2', '#account-label',
    '.admin-profile strong', '.support-message p', '.admin-chat-message p',
    '.admin-conversation-preview', '.admin-notification-copy span', '.product-media',
    '.product-media img', '.product-main-image img', '.cart-line img', '.drawer-item img',
    '.checkout-item img', '.quick-product-image img', '.tracking-item img', '.tracking-top h2',
    '.history-thumbs img', '.order-number-box strong', '.history-head strong',
    '.admin-table tbody td:first-child > strong',
    '.detail-tabs button[data-tab="description"].active ~ #detail-tab-content > p:first-child'
  ].join(',');

  function isUntranslatedContent(element) {
    return element?.nodeType === 1 && typeof element.matches === 'function' && element.matches(untranslatedContentSelector);
  }

  function hasTranslationOwner(element) {
    let current = element;
    while (current && current.nodeType === 1) {
      if (current.hasAttribute?.('data-i18n')) return true;
      current = current.parentNode;
    }
    return false;
  }

  function preserveWhitespace(source, translation) {
    const match = String(source).match(/^(\s*)([\s\S]*?)(\s*)$/);
    return match ? match[1] + translation + match[3] : translation;
  }

  function applyTextNode(node) {
    if (!node?.nodeValue || !node.nodeValue.trim() || skippedElement(node.parentNode) || hasTranslationOwner(node.parentNode) || isUntranslatedContent(node.parentNode)) return;
    const previous = textStates.get(node);
    const source = previous && previous.output === node.nodeValue ? previous.source : node.nodeValue;
    const translated = translate(source);
    const output = preserveWhitespace(source, translated);
    if (output !== node.nodeValue) node.nodeValue = output;
    textStates.set(node, { source, output });
  }

  function applyAttribute(element, attribute, explicitKey) {
    if (explicitKey !== null && explicitKey !== undefined) {
      element.setAttribute(attribute, t(explicitKey));
      return;
    }
    if (isUntranslatedContent(element)) return;
    const current = element.getAttribute(attribute);
    if (current === null || current === '') return;
    const states = attributeStates.get(element) || Object.create(null);
    const previous = states[attribute];
    const source = previous && previous.output === current ? previous.source : current;
    const output = translate(source);
    if (output !== current) element.setAttribute(attribute, output);
    states[attribute] = { source, output };
    attributeStates.set(element, states);
  }

  function applyDirectText(element, key) {
    let nodes = Array.from(element.childNodes).filter(node => node.nodeType === 3);
    let record = directTextStates.get(element);
    if (!record || record.key !== key || record.nodes.length !== nodes.length || record.nodes.some((entry, index) => entry.node !== nodes[index])) {
      record = { key, nodes: nodes.map(node => ({ node, source: node.nodeValue, output: node.nodeValue })) };
      directTextStates.set(element, record);
    }
    if (!nodes.length) {
      const node = doc.createTextNode(t(key));
      element.append(node);
      record.nodes = [{ node, source: node.nodeValue, output: node.nodeValue }];
      return;
    }
    const translation = t(key);
    const targetIndex = Math.max(0, nodes.findIndex(node => node.nodeValue.trim()));
    record.nodes.forEach((entry, index) => {
      if (!entry.node.nodeValue.trim() && index !== targetIndex) return;
      const source = entry.output === entry.node.nodeValue ? entry.source : entry.node.nodeValue;
      const output = index === targetIndex ? preserveWhitespace(source, translation) : '';
      if (output !== entry.node.nodeValue) entry.node.nodeValue = output;
      entry.source = source;
      entry.output = output;
    });
  }

  const translatedAttributes = [
    ['placeholder', 'data-i18n-placeholder'],
    ['aria-label', 'data-i18n-aria'],
    ['title', 'data-i18n-title'],
    ['alt', 'data-i18n-alt']
  ];

  function apply(root = doc) {
    if (!doc || !root) return root;
    const rootElement = root.nodeType === 1 ? root : null;
    if (root.nodeType === 3) {
      applyTextNode(root);
      return root;
    }
    if (rootElement && ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(rootElement.tagName)) return root;

    const elements = [];
    if (rootElement) elements.push(rootElement);
    if (typeof root.querySelectorAll === 'function') elements.push(...root.querySelectorAll('*'));

    elements.forEach(element => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(element.tagName)) return;
      translatedAttributes.forEach(([attribute, dataAttribute]) => {
        const explicit = element.hasAttribute(dataAttribute) ? element.getAttribute(dataAttribute) : null;
        applyAttribute(element, attribute, explicit);
      });
      if (element.hasAttribute('data-i18n')) applyDirectText(element, element.getAttribute('data-i18n'));
    });

    if (typeof doc.createTreeWalker === 'function') {
      const showText = global.NodeFilter?.SHOW_TEXT ?? 4;
      const walker = doc.createTreeWalker(root, showText, null, false);
      let node = walker.nextNode();
      while (node) {
        applyTextNode(node);
        node = walker.nextNode();
      }
    }
    return root;
  }

  syncDocumentLang();

  const api = {
    defaults,
    getLocale,
    setLocale,
    subscribe,
    setContent,
    t,
    translate,
    apply,
    formatNumber,
    formatPhone,
    formatDate,
    formatDateTime,
    formatMoney,
    localeCategory,
    localePayment,
    localeOrderStatus,
    localizedProductName,
    localizedProductDescription,
    localizedProductBadge,
    localizedCategoryName,
    localizedNotification
  };

  return api;
}));
