'use strict';

const variantGroups = {
  network: [
    { bn: 'AC1200 ডুয়াল ব্যান্ড', en: 'AC1200 Dual Band', delta: 0 },
    { bn: 'AC1750', en: 'AC1750', delta: 700 },
    { bn: 'Wi-Fi 6 AX1800', en: 'Wi-Fi 6 AX1800', delta: 1900 },
    { bn: 'Wi-Fi 6 AX3000', en: 'Wi-Fi 6 AX3000', delta: 3100 },
    { bn: 'মেশ ২ প্যাক', en: 'Mesh 2 Pack', delta: 3500 },
    { bn: '৪ অ্যান্টেনা', en: '4 Antenna', delta: 300 },
    { bn: 'USB 3.0 পোর্ট', en: 'USB 3.0 Port', delta: 450 },
    { bn: '4G LTE', en: '4G LTE', delta: 2800 }
  ],
  signal: [
    { bn: '2.4GHz', en: '2.4GHz', delta: 0 },
    { bn: '5GHz', en: '5GHz', delta: 300 },
    { bn: 'ডুয়াল ব্যান্ড', en: 'Dual Band', delta: 650 },
    { bn: 'এক্সটার্নাল অ্যান্টেনা', en: 'External Antenna', delta: 450 },
    { bn: 'ওয়াল প্লাগ', en: 'Wall Plug', delta: 250 },
    { bn: 'মেশ নোড', en: 'Mesh Node', delta: 1200 },
    { bn: 'আউটডোর', en: 'Outdoor', delta: 900 },
    { bn: 'PoE', en: 'PoE', delta: 1400 }
  ],
  capacity: [
    { bn: '২০০০mAh', en: '2000mAh', delta: 0 },
    { bn: '৫০০০mAh', en: '5000mAh', delta: 400 },
    { bn: '১০০০০mAh', en: '10000mAh', delta: 900 },
    { bn: '২০০০০mAh', en: '20000mAh', delta: 1900 },
    { bn: '৩০০০০mAh', en: '30000mAh', delta: 3000 },
    { bn: '৫০০০mAh ফাস্ট চার্জ', en: '5000mAh Fast Charge', delta: 700 },
    { bn: '১০০০০mAh ফাস্ট চার্জ', en: '10000mAh Fast Charge', delta: 1300 },
    { bn: '২০০০০mAh ফাস্ট চার্জ', en: '20000mAh Fast Charge', delta: 2400 }
  ],
  charging: [
    { bn: '৫W', en: '5W', delta: 0 },
    { bn: '১০W', en: '10W', delta: 100 },
    { bn: '১৫W', en: '15W', delta: 200 },
    { bn: '২০W', en: '20W', delta: 350 },
    { bn: '৩০W', en: '30W', delta: 650 },
    { bn: '৪৫W', en: '45W', delta: 1100 },
    { bn: '৬৫W', en: '65W', delta: 1900 },
    { bn: '১০০W', en: '100W', delta: 3200 }
  ],
  wirelessCharging: [
    { bn: '৫W', en: '5W', delta: 0 },
    { bn: '১০W', en: '10W', delta: 250 },
    { bn: '১৫W', en: '15W', delta: 500 },
    { bn: 'ম্যাগনেটিক ১৫W', en: 'Magnetic 15W', delta: 950 },
    { bn: 'ডুয়াল ২০W', en: 'Dual 20W', delta: 1200 },
    { bn: '৩০W', en: '30W', delta: 1700 },
    { bn: '৪৫W', en: '45W', delta: 2400 },
    { bn: '৬৫W', en: '65W', delta: 3500 }
  ],
  length: [
    { bn: '০.৫ মিটার', en: '0.5m', delta: 0 },
    { bn: '১ মিটার', en: '1m', delta: 80 },
    { bn: '১.৫ মিটার', en: '1.5m', delta: 150 },
    { bn: '২ মিটার', en: '2m', delta: 220 },
    { bn: '৩ মিটার', en: '3m', delta: 350 },
    { bn: '৫ মিটার', en: '5m', delta: 600 },
    { bn: '১০ মিটার', en: '10m', delta: 1200 },
    { bn: '১৫ মিটার', en: '15m', delta: 2000 }
  ],
  color: [
    { bn: 'কালো', en: 'Black', delta: 0 },
    { bn: 'সাদা', en: 'White', delta: 0 },
    { bn: 'নীল', en: 'Blue', delta: 50 },
    { bn: 'গোলাপি', en: 'Rose', delta: 50 },
    { bn: 'সবুজ', en: 'Green', delta: 50 },
    { bn: 'সিলভার', en: 'Silver', delta: 150 },
    { bn: 'পার্পল', en: 'Purple', delta: 100 },
    { bn: 'গ্রে', en: 'Gray', delta: 100 }
  ],
  resolution: [
    { bn: '৭২০p', en: '720p', delta: 0 },
    { bn: '১০৮০p Full HD', en: '1080p Full HD', delta: 700 },
    { bn: '২K QHD', en: '2K QHD', delta: 1900 },
    { bn: '৩MP', en: '3MP', delta: 500 },
    { bn: '৪MP', en: '4MP', delta: 900 },
    { bn: '৫MP', en: '5MP', delta: 1200 },
    { bn: '৮MP', en: '8MP', delta: 1800 },
    { bn: '৪K', en: '4K', delta: 4200 }
  ],
  connection: [
    { bn: '2.4GHz ওয়্যারলেস', en: '2.4GHz Wireless', delta: 0 },
    { bn: 'ব্লুটুথ', en: 'Bluetooth', delta: 150 },
    { bn: 'USB-C', en: 'USB-C', delta: 200 },
    { bn: 'মাল্টি-ডিভাইস', en: 'Multi-Device', delta: 400 },
    { bn: 'ওয়্যারলেস + USB', en: 'Wireless + USB', delta: 550 },
    { bn: 'ট্রাই-মোড', en: 'Tri-Mode', delta: 750 },
    { bn: 'লো ল্যাটেন্সি', en: 'Low Latency', delta: 600 },
    { bn: 'রিচার্জেবল', en: 'Rechargeable', delta: 450 }
  ],
  battery: [
    { bn: '৪ ঘণ্টা ব্যাটারি', en: '4-Hour Battery', delta: 0 },
    { bn: '৬ ঘণ্টা ব্যাটারি', en: '6-Hour Battery', delta: 300 },
    { bn: '৮ ঘণ্টা ব্যাটারি', en: '8-Hour Battery', delta: 600 },
    { bn: '১২ ঘণ্টা ব্যাটারি', en: '12-Hour Battery', delta: 900 },
    { bn: '২০ ঘণ্টা ব্যাটারি', en: '20-Hour Battery', delta: 1300 },
    { bn: '৩০ ঘণ্টা ব্যাটারি', en: '30-Hour Battery', delta: 1800 },
    { bn: '৪০ ঘণ্টা ব্যাটারি', en: '40-Hour Battery', delta: 2300 },
    { bn: '৪৮ ঘণ্টা ব্যাটারি', en: '48-Hour Battery', delta: 2800 }
  ],
  ports: [
    { bn: '২ পোর্ট', en: '2 Ports', delta: 0 },
    { bn: '৩ পোর্ট', en: '3 Ports', delta: 100 },
    { bn: '৪ পোর্ট', en: '4 Ports', delta: 200 },
    { bn: '৬ পোর্ট', en: '6 Ports', delta: 350 },
    { bn: '৮ পোর্ট', en: '8 Ports', delta: 550 },
    { bn: '১০ পোর্ট', en: '10 Ports', delta: 800 },
    { bn: '১২ পোর্ট', en: '12 Ports', delta: 1100 },
    { bn: '১৬ পোর্ট', en: '16 Ports', delta: 1700 }
  ],
  plugs: [
    { bn: 'US প্লাগ', en: 'US Plug', delta: 0 },
    { bn: 'UK প্লাগ', en: 'UK Plug', delta: 50 },
    { bn: 'EU প্লাগ', en: 'EU Plug', delta: 50 },
    { bn: 'AU প্লাগ', en: 'AU Plug', delta: 50 },
    { bn: 'ইউনিভার্সাল ২ পিন', en: 'Universal 2-Pin', delta: 150 },
    { bn: 'ইউনিভার্সাল ৩ পিন', en: 'Universal 3-Pin', delta: 250 },
    { bn: 'মাল্টি প্লাগ', en: 'Multi-Plug', delta: 350 },
    { bn: 'ট্রাভেল অ্যাডাপ্টার', en: 'Travel Adapter', delta: 500 }
  ],
  storage: [
    { bn: '১৬GB', en: '16GB', delta: 0 },
    { bn: '৩২GB', en: '32GB', delta: 150 },
    { bn: '৬৪GB', en: '64GB', delta: 300 },
    { bn: '১২৮GB', en: '128GB', delta: 550 },
    { bn: '২৫৬GB', en: '256GB', delta: 1000 },
    { bn: '৫১২GB', en: '512GB', delta: 1900 },
    { bn: '১TB', en: '1TB', delta: 3600 },
    { bn: '২TB', en: '2TB', delta: 7200 }
  ],
  material: [
    { bn: 'অ্যালুমিনিয়াম', en: 'Aluminum', delta: 0 },
    { bn: 'স্টিল', en: 'Steel', delta: 300 },
    { bn: 'প্লাস্টিক', en: 'Plastic', delta: -200 },
    { bn: 'কাঠ', en: 'Wood', delta: 400 },
    { bn: 'অ্যাডজাস্টেবল অ্যালুমিনিয়াম', en: 'Adjustable Aluminum', delta: 700 },
    { bn: 'ফোল্ডেবল স্টিল', en: 'Foldable Steel', delta: 500 },
    { bn: 'সিলিকন', en: 'Silicone', delta: 100 },
    { bn: 'কার্বন ফাইবার', en: 'Carbon Fiber', delta: 900 }
  ],
  size: [
    { bn: '১৩.৩ ইঞ্চি', en: '13.3-inch', delta: 0 },
    { bn: '১৪ ইঞ্চি', en: '14-inch', delta: 300 },
    { bn: '১৫.৬ ইঞ্চি', en: '15.6-inch', delta: 600 },
    { bn: '১৬ ইঞ্চি', en: '16-inch', delta: 900 },
    { bn: '১৮.৫ ইঞ্চি', en: '18.5-inch', delta: 1500 },
    { bn: '২১.৫ ইঞ্চি', en: '21.5-inch', delta: 2300 },
    { bn: '২৪ ইঞ্চি', en: '24-inch', delta: 3500 },
    { bn: '২৭ ইঞ্চি', en: '27-inch', delta: 5500 }
  ],
  runtime: [
    { bn: '৩০ মিনিট', en: '30-Minute Runtime', delta: 0 },
    { bn: '৪৫ মিনিট', en: '45-Minute Runtime', delta: 200 },
    { bn: '৬০ মিনিট', en: '60-Minute Runtime', delta: 400 },
    { bn: '৯০ মিনিট', en: '90-Minute Runtime', delta: 650 },
    { bn: '১২০ মিনিট', en: '120-Minute Runtime', delta: 900 },
    { bn: '১৫০ মিনিট', en: '150-Minute Runtime', delta: 1200 },
    { bn: '১৮০ মিনিট', en: '180-Minute Runtime', delta: 1600 },
    { bn: '২৪০ মিনিট', en: '240-Minute Runtime', delta: 2200 }
  ],
  power: [
    { bn: '১০০০W', en: '1000W', delta: 0 },
    { bn: '১২০০W', en: '1200W', delta: 200 },
    { bn: '১৫০০W', en: '1500W', delta: 400 },
    { bn: '১৮০০W', en: '1800W', delta: 600 },
    { bn: '২০০০W', en: '2000W', delta: 800 },
    { bn: '২২০০W', en: '2200W', delta: 1000 },
    { bn: '২৪০০W', en: '2400W', delta: 1300 },
    { bn: '৩০০০W', en: '3000W', delta: 2200 }
  ]
};

const templates = [
  { nameBn: 'ডুয়াল ব্যান্ড ওয়াই-ফাই রাউটার', name: 'Dual Band Wi-Fi Router', price: 1800, variants: 'network', description: 'ঘর অফিস ও ছোট দোকানের জন্য নির্ভরযোগ্য ওয়্যারলেস ইন্টারনেট সংযোগ। সহজ সেটআপ ও একাধিক ডিভাইস সমর্থন করে।' },
  { nameBn: 'Wi-Fi 6 হাই স্পিড রাউটার', name: 'Wi-Fi 6 High Speed Router', price: 3200, variants: 'network', description: 'আধুনিক হোম নেটওয়ার্কের জন্য দ্রুত ও স্থিতিশীল সংযোগ। মোবাইল, ল্যাপটপ ও স্মার্ট ডিভাইস একসঙ্গে ব্যবহারের উপযোগী।' },
  { nameBn: '4G LTE ওয়াই-ফাই রাউটার', name: '4G LTE Wi-Fi Router', price: 4200, variants: 'network', description: 'সিম কার্ডের মোবাইল ডেটা দিয়ে Portable Wi-Fi সংযোগ তৈরিতে উপযোগী। ভ্রমণ ও ব্যাকআপ ইন্টারনেটে সুবিধাজনক।' },
  { nameBn: 'মেশ ওয়াই-ফাই সিস্টেম', name: 'Mesh Wi-Fi System', price: 6500, variants: 'network', description: 'বড় বাড়ির প্রতিটি কোণে সমান Wi-Fi কভারেজ দেয়। একাধিক ইউনিট মিলিয়ে দুর্বল সংযোগের এলাকা কমায়।' },
  { nameBn: 'ওয়াই-ফাই রেঞ্জ এক্সটেন্ডার', name: 'Wi-Fi Range Extender', price: 1200, variants: 'signal', description: 'দুর্বল Wi-Fi সিগন্যাল শক্তিশালী করে দূরের ঘরে ব্যবহারযোগ্য ইন্টারনেট নিয়ে আসে। সহজ প্লাগ-ইন সেটআপ।' },
  { nameBn: 'ওয়্যারলেস অ্যাকসেস পয়েন্ট', name: 'Wireless Access Point', price: 2200, variants: 'signal', description: 'অফিস, দোকান ও বহুতলক ভবনের জন্য স্থিতিশীল নেটওয়ার্ক বিস্তারনে উপকারী। একাধিক ইউজার ও ডিভাইস সমর্থন করে।' },
  { nameBn: 'পোর্টেবল পাওয়ার ব্যাংক', name: 'Portable Power Bank', price: 750, variants: 'capacity', description: 'ভ্রমণ ও দীর্ঘদিনের ব্যবহারে মোবাইল চার্জ রাখার জন্য কমপ্যাক্ট পাওয়ার ব্যাংক। সুরক্ষিত চার্জিং ও সহজ বহনযোগ্য ডিজাইন।' },
  { nameBn: 'ফাস্ট চার্জ অ্যাডাপ্টার', name: 'Fast Charging Adapter', price: 450, variants: 'charging', description: 'সмар্টফোন, ট্যাবলেট ও সামঞ্জস্যপূর্ণ ডিভাইস দ্রুত চার্জ করতে সুবিধাজনক।তাপ সুরক্ষা ও নিরাপদ দৈনন্দিন ব্যবহারের জন্য।' },
  { nameBn: 'ওয়্যারলেস চার্জিং প্যাড', name: 'Wireless Charging Pad', price: 900, variants: 'wirelessCharging', description: 'সমর্থিত ফোন রাখিয়েই চার্জিং শুরু করা যায়। পরিষ্কার ডিজাইন ও নন-স্লিপ পৃষ্ঠ ডেস্ক ও বেডসাইডে উপযোগী।' },
  { nameBn: 'কার USB ফাস্ট চার্জার', name: 'Car USB Fast Charger', price: 550, variants: 'charging', description: 'গাড়ির চার্জিং পোর্টে সংযোগ করে ন্যাভিগেশন ও কলের সময় ফোন চার্জ রাখুন। কমপ্যাক্ট ও পরিষ্কার ফিনিশ।' },
  { nameBn: 'USB চার্জিং ও ডেটা ক্যাবল', name: 'USB Charging and Data Cable', price: 250, variants: 'length', description: 'চার্জিং ও ডেটা ট্রান্সফারের জন্য টেকসই ক্যাবল। নরম ফ্লেক্সিবল কেবল রোজকার ব্যবহারে আরামদায়ক।' },
  { nameBn: 'Type-C হাই স্পিড ক্যাবল', name: 'Type-C High Speed Cable', price: 350, variants: 'length', description: 'Type-C ডিভাইসের জন্য দ্রুত চার্জিং ও ডেটা সংযোগ। রিইনফোর্সড কানেক্টর দৈনন্দিন ব্যবহারে টেকসই।' },
  { nameBn: 'HDMI হাই স্পিড ক্যাবল', name: 'HDMI High Speed Cable', price: 450, variants: 'length', description: 'মনিটর, প্রজেক্টর ও টিভিতে স্পষ্ট ভিডিও সংযোগের জন্য উপযোগী। স্থিতিশীল সিগন্যাল পাঠায় এবং বিস্তৃত ব্যবহারে উপযোগী।' },
  { nameBn: 'স্মার্ট Wi-Fi বাল্ব', name: 'Smart Wi-Fi Bulb', price: 850, variants: 'color', description: 'ফোন থেকে বাল্বের উজ্জ্বলতা ও রং নিয়ন্ত্রণ করুন। শৈলী ও মেজবানি আলো তৈরিতে আধুনিক সমাধান।' },
  { nameBn: 'স্মার্ট Wi-Fi প্লাগ', name: 'Smart Wi-Fi Plug', price: 750, variants: 'color', description: 'দূর থেকে বৈদ্যুতিক যন্ত্র চালু বা বন্ধ করার সুবিধা দেয়। টাইমার ও অ্যাপ কন্ট্রোলের মাধ্যমে ব্যবহার সহজ হয়।' },
  { nameBn: 'ওয়াই-ফাই সিকিউরিটি ক্যামেরা', name: 'Wi-Fi Security Camera', price: 1800, variants: 'resolution', description: 'ঘর, দোকান ও অফিসের নিরাপত্তার জন্য দূর থেকে লাইভ ভিউ ও রেকর্ডিং। নাইট ভিশন ও মোশন অ্যালার্ট সমর্থন করে।' },
  { nameBn: 'ওয়্যারলেস ভিডিও ডোরবেল', name: 'Wireless Video Doorbell', price: 2400, variants: 'color', description: 'দরজার আগের উপস্থিতি দেখে ফোনে অ্যালার্ট ও দ্বিমুখী কথোপকথন করতে সাহায্য করে। সহজ ওয়্যারলেস ইনস্টলেশন।' },
  { nameBn: 'ওয়্যারলেস কীবোর্ড', name: 'Wireless Keyboard', price: 900, variants: 'connection', description: 'অফিস, পড়াশোনা ও হোম সেটআপের জন্য আরামদায়ক টাইপিং। কমপ্যাক্ট লেআউট ও নির্ভরযোগ্য সংযোগ।' },
  { nameBn: 'ওয়্যারলেস মাউস', name: 'Wireless Mouse', price: 650, variants: 'connection', description: 'দৈনন্দিন কাজ ও গেমিংয়ের জন্য নির্ভুল কন্ট্রোল। আরামদায়ক গ্রিপ ও smooth scrolling সহ সুবিধাজনক।' },
  { nameBn: 'ব্লুটুথ গেমিং হেডসেট', name: 'Bluetooth Gaming Headset', price: 1500, variants: 'connection', description: 'গেম, মিউজিক ও কলের জন্য পরিষ্কার সাউন্ড। কমফোর্টেবল ইয়ারকাপ ও কোটরের নিয়ন্ত্রণ ব্যবহারকে সহজ করে।' },
  { nameBn: 'ট্রু ওয়্যারলেস ইয়ারবাড', name: 'True Wireless Earbuds', price: 1200, variants: 'battery', description: 'কমপ্যাক্ট চার্জিং কেস ও পরিষ্কার ব্লুটুথ সাউন্ডের জন্য উপযোগী। ছোট থেকে মাঝারি ইয়ার টিপস আরামদায়ক ব্যবহার দেয়।' },
  { nameBn: 'পোর্টেবল ব্লুটুথ স্পিকার', name: 'Portable Bluetooth Speaker', price: 1300, variants: 'color', description: 'ঘর, পিকনিক ও ভ্রমণে গান শোনার জন্য সুবিধাজনক স্পিকার। compact body ও বহনযোগ্য ডিজাইন।' },
  { nameBn: 'সুরক্ষিত মাল্টি পোর্ট পাওয়ার স্ট্রিপ', name: 'Protected Multi-Port Power Strip', price: 1100, variants: 'ports', description: 'একাধিক ডিভাইসের জন্য গোছানো পাওয়ার সংযোগ। অতিরিক্ত ভোল্টেজ ও শর্ট সার্কিট সুরক্ষা থাকলে ব্যবহার নিরাপদ হয়।' },
  { nameBn: 'ইউনিভার্সাল ট্রাভেল অ্যাডাপ্টার', name: 'Universal Travel Adapter', price: 600, variants: 'plugs', description: 'ভ্রমণের সময় বিভিন্ন ধরনের সকেটে ডিভাইস সংযোগের জন্য উপযোগী। কমপ্যাক্ট বডি ও সহজ ব্যবহার।' },
  { nameBn: 'USB-C মাল্টি পোর্ট হাব', name: 'USB-C Multi-Port Hub', price: 1400, variants: 'ports', description: 'ল্যাপটপে USB, HDMI, কার্ড রিডার ও চার্জিং পোর্ট একসঙ্গে সংযোগ করতে সাহায্য করে। পরিষ্কার ও পরিচিত ডেস্ক সেটআপে সুবিধাজনক।' },
  { nameBn: 'পোর্টেবল SOLID STATE Drive', name: 'Portable Solid State Drive', price: 2200, variants: 'storage', description: 'ছবি, ভিডিও ও কাজের ফাইল দ্রুত সংরক্ষণ ও ব্যাকআপের জন্য উপযোগী। হালকা ওপরিবর্তনযোগ্য স্টোরেজ সমাধান।' },
  { nameBn: 'হাই স্পিড মাইক্রো এসডি কার্ড', name: 'High Speed microSD Card', price: 550, variants: 'storage', description: 'মোবাইল, অ্যাকশন ক্যামেরা ও ড্রোনে ব্যবহারযোগ্য মেমরি সম্প্রসারণ। দ্রুত ডেটা রিড ও রাইট পারফরম্যান্স।' },
  { nameBn: 'USB ফ্ল্যাশ ড্রাইভ', name: 'USB Flash Drive', price: 450, variants: 'storage', description: 'দক্ষতাপূর্ণ স্টোরেজের জন্য ছোট ও বহনযোগ্য USB ড্রাইভ। নথি, ছবি ও প্রেজেন্টেশন স্থানান্তরে সুবিধাজনক।' },
  { nameBn: 'Full HD ওয়েবক্যামেরা', name: 'Full HD Webcam', price: 1700, variants: 'resolution', description: 'অনলাইন ক্লাস, মিটিং ও কনটেন্ট তৈরির জন্য পরিষ্কার ভিডিও। মাইক্রোফোন ও সহজ USB সংযোগের সুবিধা।' },
  { nameBn: 'এরগোনমিক ল্যাপটপ স্ট্যান্ড', name: 'Ergonomic Laptop Stand', price: 1200, variants: 'material', description: 'ল্যাপটপকে আরামদায়ক উচ্চতায় রাখে এবং বাতাস চলাচলের পথ খোলে রাখে। দীর্ঘদিনের কাজে ডেস্ক সেটআপ উন্নত করে।' },
  { nameBn: 'পোর্টেবল মনিটর', name: 'Portable Monitor', price: 8500, variants: 'size', description: 'ল্যাপটপের সঙ্গে অতিরিক্ত ডিসপ্লে প্রসারিত করতে উপযোগী। কাজ, গেম ও ভ্রমণে স্লিম কেবল-বেসড ব্যবহার।' },
  { nameBn: 'মিনি HD প্রজেক্টর', name: 'Mini HD Projector', price: 9500, variants: 'resolution', description: 'ঘরে ছোট স্ক্রিন থেকে বড় ভিউ নিতে HDMI ও ওয়্যারলেস সংযোগে উপযোগী। মুভি, প্রেজেন্টেশন ও গেমিংয়ে বহুমুখী।' },
  { nameBn: 'কমপ্যাক্ট ফোটো প্রিন্টার', name: 'Compact Photo Printer', price: 6500, variants: 'color', description: 'মোবাইলের ছবি দ্রুত ছোট প্রিন্টে রূপান্তর করতে সাহায্য করে। রোচ্চ অ্যালবাম ও উপহারার জন্য সুবিধাজনক।' },
  { nameBn: 'স্মার্ট ফিটনেস ওয়াচ', name: 'Smart Fitness Watch', price: 1800, variants: 'color', description: 'কল, নোটিফিকেশন ও দৈনন্দিন কার্যক্রম পর্যবেক্ষণের জন্য স্মার্ট ওয়াচ। ফিটনেস ও সময় পরিচালনাকে সহজ করে।' },
  { nameBn: 'ফিটনেস ট্র্যাকিং ব্যান্ড', name: 'Fitness Tracking Band', price: 950, variants: 'color', description: 'পদধ্বনি, কাজের সময় ও ঘুমের তথ্য দেখে দৈনন্দিন ফিটনেস লক্ষ্য অনুসরণে সাহায্য করে। হালকা ও আরামদায়ক।' },
  { nameBn: 'রিচার্জেবল ইলেকট্রিক টুথব্রাশ', name: 'Rechargeable Electric Toothbrush', price: 1100, variants: 'color', description: 'দাঁতের এনামেল পরিষ্কারে দ্রুত ও স্বাচ্ছন্দ্যকর ব্যবহারের জন্য তৈরি। একাধিক brushing mode ও রিচার্জেবল ব্যাটারি সুবিধা দেয়।' },
  { nameBn: 'হোট অ্যান্ড কোল্ড হেয়ার ড্রায়ার', name: 'Hot and Cold Hair Dryer', price: 1600, variants: 'power', description: 'দ্রুত শোষণ ও স্টাইলিংয়ের জন্য adjustable heat setting। কুল শট ব্যবহারে ফিনিশ সেট করা সহজ।' },
  { nameBn: 'রিচার্জেবল ইলেকট্রিক শেভার', name: 'Rechargeable Electric Shaver', price: 1400, variants: 'color', description: 'ঘরে ও ভ্রমণের জন্য সুবিধাজনক কর্তসীমিত শেভিং সিস্টেম। ওয়্যাশেবল হেড ও রিচার্জেবল ব্যাটারি ব্যবহার সহজ করে।' },
  { nameBn: 'কর্ডলেস বিয়ার্ড ট্রিমার', name: 'Cordless Beard Trimmer', price: 1250, variants: 'runtime', description: 'দাড়ির আকার সাজাতে নির্ভুল ট্রিমিং ও নরম ব্যবহারের জন্য উপযোগী। ছোট, পরিষ্কার ও বহনযোগ্য ডিজাইন।' },
  { nameBn: 'গ্যাজেট অর্গানাইজার', name: 'Gadget Organizer', price: 650, variants: 'color', description: 'ক্যাবল, চার্জার, মাউস ও ছোট অ্যাডাপ্টার গুছিয়ে রাখতে সহায়ক। ভ্রমণ ও ডেস্কে যন্ত্রপাতি পরিচ্ছন্ন রাখে।' }
];

const badges = ['নতুন', 'বেস্টসেলার', '', 'ইলেকট্রিক পিক', '১৫% ছাড়'];

const products = templates.flatMap((template, templateIndex) => {
  const variants = variantGroups[template.variants];
  return variants.map((variant, variantIndex) => {
    const id = 451 + templateIndex * variants.length + variantIndex;
    const price = Math.max(100, template.price + variant.delta);
    return {
      id,
      nameBn: `${template.nameBn} - ${variant.bn}`,
      name: `${template.name} - ${variant.en}`,
      category: 'electronics',
      categoryBn: 'ইলেকট্রিক পণ্য',
      price,
      originalPrice: Math.ceil(price * (1.12 + (id % 3) * 0.04) / 10) * 10,
      description: template.description,
      image: '',
      badge: badges[(templateIndex + variantIndex) % badges.length],
      rating: Number((4.2 + (id % 8) * 0.1).toFixed(1)),
      reviews: 45 + (id * 31) % 2400,
      stock: 15 + (id * 19) % 110
    };
  });
});

module.exports = products;
