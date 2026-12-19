/**
 * STARTER CATALOGUE. Edit products in Admin → Products, or edit this file.
 * Selling prices are NOT typed here any more: they are worked out from today's Nigerian market price
 * in ./market-prices.ts using the markup rules in ./pricing-rules.ts. Real product photos also come
 * from ./market-prices.ts (the drawings listed in `images` are only the fallback).
 */
import { BULK_NOTE } from "./pricing-rules";
import { SUPPLIER_SELLING_PRICES } from "./market-prices";
import { MORE_PRODUCTS } from "./more-products";

export type SeedProduct = {
  name: string;
  sku: string;
  category: string; // category slug
  brand: string; // brand name
  price: number;
  compareAtPrice?: number;
  stock: number;
  condition?: "NEW" | "UK_USED" | "REFURBISHED";
  processor?: string;
  ramGb?: number;
  storageGb?: number;
  screenInches?: number;
  gpu?: string;
  os?: string;
  color?: string;
  images: string[]; // file names in /public/products (without .svg) or full URLs
  short: string;
  description: string;
  specs?: Record<string, string>;
  warrantyMonths?: number;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  rating?: [number, number]; // [average, count]
};

const BASE_PRODUCTS: SeedProduct[] = [
  // ───────────── Laptops ─────────────
  {
    name: "Apple MacBook Air 13\" M3 (2024)", sku: "KTH-LP-MBA13-M3", category: "laptops", brand: "Apple",
    price: 1_650_000, compareAtPrice: 1_780_000, stock: 8, processor: "Apple M3", ramGb: 8, storageGb: 256, screenInches: 13.6,
    gpu: "8-core GPU", os: "macOS", color: "Midnight", images: ["laptop-navy", "laptop-silver"],
    short: "Feather-light, fanless and up to 18 hours of battery life.",
    description: "The MacBook Air with M3 is strikingly thin and fast, with a brilliant 13.6-inch Liquid Retina display, 1080p FaceTime camera, MagSafe charging and all-day battery life. Perfect for students, creators and professionals on the move.",
    specs: { Display: "13.6\" Liquid Retina, 2560×1664", Battery: "Up to 18 hours", Weight: "1.24 kg", Ports: "2× Thunderbolt / USB 4, MagSafe 3, 3.5mm jack", Camera: "1080p FaceTime HD" },
    featured: true, bestSeller: true, rating: [4.9, 64],
  },
  {
    name: "Apple MacBook Pro 14\" M5 (16GB / 512GB)", sku: "KTH-LP-MBP14-M4P", category: "laptops", brand: "Apple",
    price: 3_450_000, stock: 4, processor: "Apple M5", ramGb: 16, storageGb: 512, screenInches: 14.2,
    gpu: "10-core GPU", os: "macOS", color: "Space Black", images: ["laptop-spacegrey", "laptop-black"],
    short: "Apple's newest MacBook Pro: pro speed for video, code and design with a stunning XDR display.",
    description: "The latest MacBook Pro 14 with the M5 chip handles demanding creative and development work with ease. The Liquid Retina XDR display, six-speaker sound system and up to 24 hours of battery make it a true workstation you can carry.",
    specs: { Display: "14.2\" Liquid Retina XDR, 120Hz", Battery: "Up to 24 hours", Weight: "1.55 kg", Ports: "3× Thunderbolt 4, HDMI, SDXC, MagSafe 3" },
    featured: true, newArrival: true, rating: [4.9, 21],
  },
  {
    name: "HP EliteBook 840 G8 (UK Used)", sku: "KTH-LP-HP840G8", category: "laptops", brand: "HP", condition: "UK_USED",
    price: 520_000, compareAtPrice: 560_000, stock: 15, processor: "Intel Core i5", ramGb: 16, storageGb: 512, screenInches: 14,
    gpu: "Intel Iris Xe", os: "Windows 11 Pro", color: "Silver", images: ["laptop-silver"],
    short: "Business-grade build, backlit keyboard and fingerprint login.",
    description: "A clean, tested UK-used EliteBook 840 G8 with 11th Gen Intel Core i5, 16GB RAM and fast 512GB SSD. Aluminium body, Bang & Olufsen audio and a comfortable backlit keyboard: ideal for office work and school.",
    specs: { Generation: "11th Gen Intel", Display: "14\" Full HD IPS", Battery: "Up to 9 hours", Weight: "1.35 kg", Extras: "Backlit keyboard, fingerprint reader" },
    warrantyMonths: 6, bestSeller: true, rating: [4.7, 112],
  },
  {
    name: "Dell Latitude 5420 (UK Used)", sku: "KTH-LP-DL5420", category: "laptops", brand: "Dell", condition: "UK_USED",
    price: 385_000, stock: 20, processor: "Intel Core i5", ramGb: 8, storageGb: 256, screenInches: 14,
    gpu: "Intel Iris Xe", os: "Windows 11 Pro", color: "Black", images: ["laptop-black"],
    short: "Reliable everyday business laptop at a great price.",
    description: "The Dell Latitude 5420 is a dependable workhorse with 11th Gen Core i5, solid build quality and a full set of ports. Thoroughly tested and cleaned by our technicians.",
    specs: { Generation: "11th Gen Intel", Display: "14\" HD", Battery: "Up to 8 hours", Ports: "USB-C, 2× USB-A, HDMI, RJ45" },
    warrantyMonths: 6, rating: [4.5, 76],
  },
  {
    name: "Lenovo ThinkPad X1 Carbon Gen 11", sku: "KTH-LP-X1C11", category: "laptops", brand: "Lenovo",
    price: 1_480_000, stock: 5, processor: "Intel Core i7", ramGb: 16, storageGb: 512, screenInches: 14,
    gpu: "Intel Iris Xe", os: "Windows 11 Pro", color: "Deep Black", images: ["laptop-black", "laptop-spacegrey"],
    short: "Ultralight carbon-fibre flagship with legendary ThinkPad keyboard.",
    description: "Weighing just 1.12 kg, the X1 Carbon Gen 11 combines 13th Gen Intel Core i7 performance with military-grade durability, a sharp 2.2K display and excellent battery life.",
    specs: { Generation: "13th Gen Intel", Display: "14\" 2.2K IPS", Weight: "1.12 kg", Battery: "Up to 12 hours" },
    featured: true, rating: [4.8, 33],
  },
  {
    name: "HP Pavilion 15 (2024)", sku: "KTH-LP-HPPAV15", category: "laptops", brand: "HP",
    price: 735_000, compareAtPrice: 790_000, stock: 10, processor: "Intel Core i7", ramGb: 16, storageGb: 512, screenInches: 15.6,
    gpu: "Intel Iris Xe", os: "Windows 11 Home", color: "Natural Silver", images: ["laptop-silver"],
    short: "Big screen, great speakers, strong everyday performance.",
    description: "The HP Pavilion 15 is a well-rounded laptop for study, work and entertainment, with a 15.6-inch Full HD display, numeric keypad and fast charging.",
    specs: { Display: "15.6\" Full HD IPS", Battery: "Up to 8 hours", Weight: "1.75 kg" },
    newArrival: true, rating: [4.6, 41],
  },
  {
    name: "ASUS Zenbook 14 OLED", sku: "KTH-LP-ZB14", category: "laptops", brand: "ASUS",
    price: 1_120_000, stock: 6, processor: "Intel Core Ultra 7", ramGb: 16, storageGb: 1024, screenInches: 14,
    gpu: "Intel Arc", os: "Windows 11 Home", color: "Ponder Blue", images: ["laptop-navy"],
    short: "Vivid 3K OLED screen in a slim, premium body.",
    description: "A gorgeous OLED display, AI-ready Intel Core Ultra processor and long battery life make the Zenbook 14 a superb choice for creators and professionals.",
    specs: { Display: "14\" 3K OLED 120Hz", Weight: "1.2 kg", Battery: "Up to 15 hours" },
    newArrival: true, rating: [4.7, 18],
  },
  {
    name: "Lenovo IdeaPad Slim 3", sku: "KTH-LP-IPS3", category: "laptops", brand: "Lenovo",
    price: 465_000, stock: 18, processor: "Intel Core i3", ramGb: 8, storageGb: 256, screenInches: 15.6,
    gpu: "Intel UHD", os: "Windows 11 Home", color: "Arctic Grey", images: ["laptop-spacegrey"],
    short: "Affordable, dependable laptop for students and home.",
    description: "The IdeaPad Slim 3 delivers everything you need for school, browsing and office apps, with a privacy shutter webcam and Dolby Audio.",
    specs: { Display: "15.6\" Full HD", Weight: "1.6 kg" },
    rating: [4.4, 58],
  },
  {
    name: "Microsoft Surface Laptop 7", sku: "KTH-LP-SURF7", category: "laptops", brand: "Microsoft",
    price: 1_590_000, stock: 3, processor: "Snapdragon X Elite", ramGb: 16, storageGb: 512, screenInches: 13.8,
    gpu: "Adreno", os: "Windows 11 Home", color: "Platinum", images: ["laptop-gold"],
    short: "Copilot+ PC with outstanding battery life and touchscreen.",
    description: "Surface Laptop 7 brings Snapdragon X Elite performance, a PixelSense touchscreen and all-day battery to a beautifully crafted aluminium design.",
    specs: { Display: "13.8\" PixelSense touch", Battery: "Up to 20 hours" },
    rating: [4.6, 12],
  },
  // ───────────── Smartphones ─────────────
  {
    name: "Apple iPhone 16 Pro Max 256GB", sku: "KTH-PH-IP16PM-256", category: "smartphones", brand: "Apple",
    price: 2_150_000, compareAtPrice: 2_290_000, stock: 9, processor: "Apple A18 Pro", ramGb: 8, storageGb: 256, screenInches: 6.9,
    os: "iOS", color: "Desert Titanium", images: ["phone-titanium"],
    short: "Biggest iPhone display, pro camera system and titanium design.",
    description: "iPhone 16 Pro Max features a 6.9-inch Super Retina XDR display, A18 Pro chip, 48MP Fusion camera with 5× telephoto and Camera Control. Built from grade 5 titanium.",
    specs: { Display: "6.9\" Super Retina XDR, 120Hz", Camera: "48MP + 48MP ultra wide + 12MP 5× telephoto", Battery: "Up to 33 hours video", Network: "5G, eSIM + nano-SIM" },
    featured: true, bestSeller: true, rating: [4.9, 143],
  },
  {
    name: "Apple iPhone 15 128GB", sku: "KTH-PH-IP15-128", category: "smartphones", brand: "Apple",
    price: 1_180_000, stock: 12, processor: "Apple A16 Bionic", ramGb: 6, storageGb: 128, screenInches: 6.1,
    os: "iOS", color: "Blue", images: ["phone-blue"],
    short: "Dynamic Island, 48MP camera and USB-C.",
    description: "iPhone 15 brings Dynamic Island, a 48MP main camera and USB-C charging in a colour-infused glass and aluminium design.",
    specs: { Display: "6.1\" Super Retina XDR", Camera: "48MP + 12MP ultra wide" },
    bestSeller: true, rating: [4.8, 97],
  },
  {
    name: "Samsung Galaxy S25 Ultra 256GB", sku: "KTH-PH-S25U-256", category: "smartphones", brand: "Samsung",
    price: 1_890_000, compareAtPrice: 1_990_000, stock: 7, processor: "Snapdragon 8 Elite", ramGb: 12, storageGb: 256, screenInches: 6.9,
    os: "Android", color: "Titanium Black", images: ["phone-black"],
    short: "200MP camera, built-in S Pen and Galaxy AI.",
    description: "The Galaxy S25 Ultra pairs a 200MP camera and 100× Space Zoom with Snapdragon 8 Elite for Galaxy, built-in S Pen and seven years of updates.",
    specs: { Display: "6.9\" QHD+ Dynamic AMOLED 2X, 120Hz", Camera: "200MP + 50MP + 50MP + 10MP", Battery: "5000 mAh, 45W" },
    featured: true, bestSeller: true, rating: [4.8, 88],
  },
  {
    name: "Samsung Galaxy A56 5G", sku: "KTH-PH-A56", category: "smartphones", brand: "Samsung",
    price: 520_000, stock: 25, processor: "Exynos 1580", ramGb: 8, storageGb: 256, screenInches: 6.7,
    os: "Android", color: "Awesome Lilac", images: ["phone-violet"],
    short: "Premium mid-ranger with great camera and battery.",
    description: "Galaxy A56 5G offers a bright Super AMOLED display, IP67 water resistance, 50MP OIS camera and two-day battery.",
    specs: { Display: "6.7\" Super AMOLED, 120Hz", Battery: "5000 mAh, 45W" },
    newArrival: true, rating: [4.6, 52],
  },
  {
    name: "Samsung Galaxy Z Fold6", sku: "KTH-PH-ZFOLD6", category: "smartphones", brand: "Samsung",
    price: 2_350_000, stock: 3, processor: "Snapdragon 8 Gen 3", ramGb: 12, storageGb: 512, screenInches: 7.6,
    os: "Android", color: "Navy", images: ["phone-fold"],
    short: "A phone that opens into a tablet.",
    description: "Galaxy Z Fold6 unfolds to a 7.6-inch screen for multitasking, reading and gaming, and folds into a pocketable phone.",
    specs: { "Main display": "7.6\" foldable AMOLED", "Cover display": "6.3\"", Battery: "4400 mAh" },
    rating: [4.7, 14],
  },
  {
    name: "Google Pixel 9 Pro", sku: "KTH-PH-PX9P", category: "smartphones", brand: "Google",
    price: 1_420_000, stock: 5, processor: "Google Tensor G4", ramGb: 16, storageGb: 128, screenInches: 6.3,
    os: "Android", color: "Obsidian", images: ["phone-black"],
    short: "Google's best camera and AI features.",
    description: "Pixel 9 Pro delivers outstanding photos and videos, helpful Gemini AI features and seven years of OS updates.",
    specs: { Display: "6.3\" Super Actua, 120Hz", Camera: "50MP + 48MP + 48MP 5× telephoto" },
    rating: [4.7, 19],
  },
  {
    name: "Tecno Camon 40 Pro", sku: "KTH-PH-CAMON40P", category: "smartphones", brand: "Tecno",
    price: 365_000, compareAtPrice: 395_000, stock: 30, processor: "MediaTek Dimensity 7300", ramGb: 8, storageGb: 256, screenInches: 6.78,
    os: "Android", color: "Emerald", images: ["phone-green"],
    short: "Stylish camera phone with fast charging.",
    description: "Tecno Camon 40 Pro features a 50MP main camera, curved AMOLED display and 45W fast charging at a great price.",
    specs: { Display: "6.78\" AMOLED, 144Hz", Battery: "5100 mAh, 45W" },
    bestSeller: true, rating: [4.5, 134],
  },
  {
    name: "Infinix Note 50 Pro", sku: "KTH-PH-NOTE50P", category: "smartphones", brand: "Infinix",
    price: 335_000, stock: 28, processor: "MediaTek Helio G100", ramGb: 8, storageGb: 256, screenInches: 6.78,
    os: "Android", color: "Racing Red", images: ["phone-red"],
    short: "Big battery, big screen, wireless charging.",
    description: "Infinix Note 50 Pro packs a large AMOLED display, 5200 mAh battery with 90W charging and stereo JBL speakers.",
    specs: { Display: "6.78\" AMOLED", Battery: "5200 mAh, 90W" },
    rating: [4.4, 66],
  },
  {
    name: "Redmi Note 14 Pro", sku: "KTH-PH-RN14P", category: "smartphones", brand: "Xiaomi",
    price: 398_000, stock: 16, processor: "MediaTek Dimensity 7300 Ultra", ramGb: 8, storageGb: 256, screenInches: 6.67,
    os: "Android", color: "Ocean Blue", images: ["phone-blue"],
    short: "Flagship-style design and 200MP camera.",
    description: "Redmi Note 14 Pro combines a 200MP camera, IP68 durability and a 1.5K AMOLED display.",
    specs: { Display: "6.67\" 1.5K AMOLED", Battery: "5500 mAh" },
    rating: [4.5, 47],
  },
  // ───────────── Tablets ─────────────
  {
    name: "Apple iPad Air 11\" M2 128GB", sku: "KTH-TB-IPADAIR-M2", category: "tablets", brand: "Apple",
    price: 1_020_000, stock: 7, processor: "Apple M2", ramGb: 8, storageGb: 128, screenInches: 11,
    os: "iPadOS", color: "Space Grey", images: ["tablet-spacegrey"],
    short: "Powerful, colourful and Apple Pencil Pro ready.",
    description: "iPad Air with M2 brings serious performance to a thin and light design, with a Liquid Retina display and support for Apple Pencil Pro and Magic Keyboard.",
    specs: { Display: "11\" Liquid Retina", Camera: "12MP landscape front camera", Connectivity: "Wi-Fi 6E" },
    featured: true, rating: [4.8, 29],
  },
  {
    name: "Apple iPad (10th Gen) 64GB", sku: "KTH-TB-IPAD10", category: "tablets", brand: "Apple",
    price: 545_000, compareAtPrice: 590_000, stock: 14, processor: "Apple A14 Bionic", ramGb: 4, storageGb: 64, screenInches: 10.9,
    os: "iPadOS", color: "Blue", images: ["tablet-blue"],
    short: "The everyday iPad for school, work and play.",
    description: "A colourful all-screen design, A14 Bionic chip and USB-C make iPad 10th Gen a great everyday tablet.",
    specs: { Display: "10.9\" Liquid Retina" },
    bestSeller: true, rating: [4.7, 81],
  },
  {
    name: "Samsung Galaxy Tab S10 FE", sku: "KTH-TB-TABS10FE", category: "tablets", brand: "Samsung",
    price: 640_000, stock: 9, processor: "Exynos 1580", ramGb: 8, storageGb: 128, screenInches: 10.9,
    os: "Android", color: "Silver", images: ["tablet-silver"],
    short: "S Pen included, IP68 protection.",
    description: "Galaxy Tab S10 FE includes the S Pen in the box, an IP68 rating and a bright 90Hz display: ideal for notes, drawing and entertainment.",
    specs: { Display: "10.9\" 90Hz", Battery: "8000 mAh", "In the box": "S Pen" },
    newArrival: true, rating: [4.6, 23],
  },
  {
    name: "Lenovo Tab P12", sku: "KTH-TB-TABP12", category: "tablets", brand: "Lenovo",
    price: 420_000, stock: 6, processor: "MediaTek Dimensity 7050", ramGb: 8, storageGb: 128, screenInches: 12.7,
    os: "Android", color: "Storm Grey", images: ["tablet-black"],
    short: "Huge 12.7\" 3K screen with pen support.",
    description: "Lenovo Tab P12 is a large-screen tablet for streaming, reading and productivity, with Lenovo Tab Pen Plus included.",
    specs: { Display: "12.7\" 3K", Battery: "10200 mAh" },
    rating: [4.4, 15],
  },
  // ───────────── Gaming ─────────────
  {
    name: "ASUS ROG Strix G16 (RTX 4070)", sku: "KTH-GM-ROGG16", category: "gaming", brand: "ASUS",
    price: 2_380_000, compareAtPrice: 2_550_000, stock: 4, processor: "Intel Core i9", ramGb: 16, storageGb: 1024, screenInches: 16,
    gpu: "NVIDIA GeForce RTX 4070 8GB", os: "Windows 11 Home", color: "Eclipse Grey", images: ["laptop-gaming", "laptop-gaming-grey"],
    short: "High-refresh gaming beast with RTX 4070.",
    description: "Dominate any game with 14th Gen Intel Core i9, RTX 4070 graphics and a 240Hz QHD+ display. Advanced cooling keeps performance high in long sessions.",
    specs: { Display: "16\" QHD+ 240Hz", Cooling: "Tri-fan, liquid metal", Keyboard: "Per-key RGB" },
    featured: true, bestSeller: true, rating: [4.8, 37],
  },
  {
    name: "HP Victus 15 Gaming (RTX 3050)", sku: "KTH-GM-VICTUS15", category: "gaming", brand: "HP",
    price: 980_000, stock: 8, processor: "AMD Ryzen 5", ramGb: 16, storageGb: 512, screenInches: 15.6,
    gpu: "NVIDIA GeForce RTX 3050 6GB", os: "Windows 11 Home", color: "Mica Silver", images: ["laptop-gaming-grey"],
    short: "Entry gaming laptop with 144Hz display.",
    description: "HP Victus 15 is the smart entry into PC gaming, with Ryzen 5 power, RTX graphics and a smooth 144Hz screen.",
    specs: { Display: "15.6\" FHD 144Hz" },
    rating: [4.5, 44],
  },
  {
    name: "KTH Custom Gaming PC: Ryzen 7 / RTX 4070 Super", sku: "KTH-GM-PC-R7-4070S", category: "gaming", brand: "King's Tech Haven",
    price: 2_150_000, stock: 3, processor: "AMD Ryzen 7", ramGb: 32, storageGb: 2048, gpu: "NVIDIA GeForce RTX 4070 Super 12GB",
    os: "Windows 11 Pro", color: "Black / RGB", images: ["desktop-gaming"],
    short: "Built and stress-tested in our Benin City workshop.",
    description: "A custom-built 1440p gaming PC with AMD Ryzen 7 7800X3D, RTX 4070 Super, 32GB DDR5 and 2TB NVMe SSD in an airflow RGB case. Includes cable management, Windows setup and 12-month build warranty.",
    specs: { Motherboard: "B650 Wi-Fi", PSU: "750W 80+ Gold", Cooling: "240mm AIO", Case: "Tempered glass, 6× ARGB fans" },
    featured: true, newArrival: true, rating: [5, 9],
  },
  {
    name: "KTH Starter Gaming PC: Core i5 / RTX 4060", sku: "KTH-GM-PC-I5-4060", category: "gaming", brand: "King's Tech Haven",
    price: 1_250_000, stock: 5, processor: "Intel Core i5", ramGb: 16, storageGb: 1024, gpu: "NVIDIA GeForce RTX 4060 8GB",
    os: "Windows 11 Pro", color: "White / RGB", images: ["desktop-white"],
    short: "Smooth 1080p gaming, assembled and tested locally.",
    description: "Great 1080p gaming performance with Intel Core i5-14400F and RTX 4060. Built with quality parts and fully tested before delivery.",
    specs: { Motherboard: "B760", PSU: "650W 80+ Bronze", Case: "White mesh, 4× ARGB fans" },
    rating: [4.8, 11],
  },
  {
    name: "Samsung Odyssey G5 27\" Curved Gaming Monitor", sku: "KTH-GM-ODYG5", category: "gaming", brand: "Samsung",
    price: 395_000, compareAtPrice: 430_000, stock: 10, screenInches: 27, color: "Black", images: ["monitor-curved"],
    short: "1000R curved QHD 165Hz.",
    description: "Immersive 1000R curvature, QHD resolution and 165Hz refresh with 1ms response for fast competitive play.",
    specs: { Resolution: "2560×1440", Refresh: "165Hz", Response: "1ms MPRT", Panel: "VA, HDR10" },
    rating: [4.6, 28],
  },
  {
    name: "Sony PlayStation 5 Slim (Disc)", sku: "KTH-GM-PS5S", category: "gaming", brand: "Sony",
    price: 865_000, stock: 6, storageGb: 1024, color: "White", images: ["console-white", "controller-white"],
    short: "Lightning-fast loading and stunning 4K gaming.",
    description: "PS5 Slim with disc drive, 1TB SSD and DualSense wireless controller with haptic feedback and adaptive triggers.",
    specs: { Output: "Up to 4K 120Hz", "In the box": "Console, DualSense controller, HDMI cable" },
    bestSeller: true, rating: [4.9, 72],
  },
  {
    name: "Sony DualSense Wireless Controller", sku: "KTH-GM-DUALSENSE", category: "gaming", brand: "Sony",
    price: 98_000, stock: 22, color: "White", images: ["controller-white"],
    short: "Haptic feedback and adaptive triggers.",
    description: "Feel every moment with immersive haptics, adaptive triggers and a built-in microphone.",
    rating: [4.8, 59],
  },
  {
    name: "Xbox Wireless Controller", sku: "KTH-GM-XBOXCTRL", category: "gaming", brand: "Microsoft",
    price: 82_000, stock: 18, color: "Carbon Black", images: ["controller-black"],
    short: "Works with Xbox, PC and mobile.",
    description: "Textured grips, hybrid D-pad and Bluetooth for PC, Android and iOS gaming.",
    rating: [4.7, 40],
  },
  // ───────────── Accessories ─────────────
  {
    name: "Sony WH-1000XM5 Noise Cancelling Headphones", sku: "KTH-AC-WH1000XM5", category: "audio", brand: "Sony",
    price: 465_000, compareAtPrice: 510_000, stock: 9, color: "Black", images: ["headphones-black"],
    short: "Industry-leading noise cancellation, 30-hour battery.",
    description: "Sony WH-1000XM5 delivers class-leading noise cancellation, exceptional sound and crystal-clear calls with 30 hours of battery.",
    specs: { Battery: "30 hours", Charging: "USB-C, 3 min = 3 hours", Connectivity: "Bluetooth 5.2, multipoint" },
    featured: true, bestSeller: true, rating: [4.8, 66],
  },
  {
    name: "Apple AirPods Pro (2nd Gen, USB-C)", sku: "KTH-AC-AIRPODSPRO2", category: "audio", brand: "Apple",
    price: 335_000, stock: 15, color: "White", images: ["earbuds-white"],
    short: "Active noise cancellation and adaptive audio.",
    description: "AirPods Pro 2 with H2 chip, up to 2× more noise cancellation, Adaptive Audio and a USB-C MagSafe case.",
    specs: { Battery: "6 hours (30 with case)", Protection: "IP54" },
    bestSeller: true, rating: [4.8, 101],
  },
  {
    name: "Oraimo FreePods 4 ANC", sku: "KTH-AC-ORAIMOFP4", category: "audio", brand: "Oraimo",
    price: 38_500, stock: 60, color: "Black", images: ["earbuds-black"],
    short: "Affordable ANC earbuds with deep bass.",
    description: "Oraimo FreePods 4 bring active noise cancellation, punchy bass and 35.5 hours total playtime.",
    rating: [4.4, 210],
  },
  {
    name: "JBL Charge 5 Portable Speaker", sku: "KTH-AC-JBLCHARGE5", category: "audio", brand: "JBL",
    price: 198_000, stock: 12, color: "Midnight Blue", images: ["speaker-navy"],
    short: "Bold sound, IP67, 20 hours of play.",
    description: "JBL Charge 5 delivers powerful JBL Pro Sound, waterproof and dustproof design, and a built-in power bank.",
    rating: [4.7, 48],
  },
  {
    name: "Apple Watch Series 10 GPS 42mm", sku: "KTH-AC-AWS10", category: "wearables", brand: "Apple",
    price: 590_000, stock: 6, color: "Jet Black", images: ["watch-black"],
    short: "Thinnest Apple Watch with the biggest display.",
    description: "Apple Watch Series 10 with wide-angle OLED display, sleep apnea notifications and fast charging.",
    rating: [4.8, 22],
  },
  {
    name: "Samsung Galaxy Watch7 44mm", sku: "KTH-AC-GW7", category: "wearables", brand: "Samsung",
    price: 395_000, stock: 8, color: "Silver", images: ["watch-silver"],
    short: "Advanced health tracking with Galaxy AI.",
    description: "Galaxy Watch7 tracks sleep, heart health and workouts with a bright sapphire crystal display.",
    rating: [4.6, 17],
  },
  {
    name: "Logitech MX Master 3S Wireless Mouse", sku: "KTH-AC-MXM3S", category: "keyboards-mice", brand: "Logitech",
    price: 145_000, stock: 14, color: "Graphite", images: ["mouse-grey"],
    short: "Quiet clicks, 8K DPI, multi-device.",
    description: "The MX Master 3S is a precision mouse with ultra-fast MagSpeed scrolling and quiet clicks, connecting up to three devices.",
    rating: [4.8, 39],
  },
  {
    name: "Logitech G Pro X Superlight 2", sku: "KTH-AC-GPROX2", category: "keyboards-mice", brand: "Logitech",
    price: 210_000, stock: 7, color: "Black", images: ["mouse-black"],
    short: "60g esports wireless mouse.",
    description: "Ultra-lightweight wireless gaming mouse with HERO 2 sensor and LIGHTSPEED wireless.",
    rating: [4.9, 14],
  },
  {
    name: "Redragon K552 RGB Mechanical Keyboard", sku: "KTH-AC-K552", category: "keyboards-mice", brand: "Redragon",
    price: 48_000, compareAtPrice: 55_000, stock: 35, color: "Black", images: ["keyboard-black"],
    short: "Durable TKL mechanical keyboard with RGB.",
    description: "Compact tenkeyless mechanical keyboard with tactile switches, RGB backlighting and metal top plate.",
    rating: [4.5, 88],
  },
  {
    name: "Logitech MX Keys S Wireless Keyboard", sku: "KTH-AC-MXKEYSS", category: "keyboards-mice", brand: "Logitech",
    price: 168_000, stock: 9, color: "Pale Grey", images: ["keyboard-white"],
    short: "Smart illumination and perfect-stroke keys.",
    description: "MX Keys S offers a comfortable typing experience, smart backlighting and multi-device switching.",
    rating: [4.7, 25],
  },
  {
    name: "Oraimo Traveller 20000mAh Power Bank", sku: "KTH-AC-ORAPB20K", category: "power", brand: "Oraimo",
    price: 32_000, stock: 80, color: "Black", images: ["powerbank-black"],
    short: "Charge your phone up to 5 times. 22.5W fast charge.",
    description: "A dependable 20000mAh power bank with fast charging, LED display and dual outputs. Perfect for NEPA outages and travel.",
    specs: { Capacity: "20000 mAh", Output: "22.5W max" },
    bestSeller: true, rating: [4.6, 305],
  },
  {
    name: "Anker 715 Charger (Nano II 65W)", sku: "KTH-AC-ANKER65", category: "power", brand: "Anker",
    price: 58_000, stock: 30, color: "Black", images: ["charger-white"],
    short: "Charge your laptop, phone and tablet from one plug.",
    description: "Compact GaN charger with 3 ports that powers laptops, phones and tablets at full speed.",
    rating: [4.7, 44],
  },
  {
    name: "Samsung T7 Portable SSD 1TB", sku: "KTH-AC-T7-1TB", category: "storage-networking", brand: "Samsung",
    price: 165_000, stock: 13, storageGb: 1024, color: "Titan Grey", images: ["ssd-black"],
    short: "Up to 1,050MB/s in your pocket.",
    description: "Fast, compact and durable USB 3.2 portable SSD for backups, video and gaming libraries.",
    rating: [4.8, 31],
  },
  {
    name: "SanDisk Extreme Portable SSD 2TB", sku: "KTH-AC-SDEXT-2TB", category: "storage-networking", brand: "SanDisk",
    price: 285_000, stock: 6, storageGb: 2048, color: "Grey", images: ["ssd-silver"],
    short: "Rugged, IP65 rated, 2TB of fast storage.",
    description: "Drop-resistant, water and dust resistant portable SSD with up to 1050MB/s read speeds.",
    rating: [4.7, 19],
  },
  {
    name: "TP-Link Archer AX55 Wi-Fi 6 Router", sku: "KTH-AC-AX55", category: "storage-networking", brand: "TP-Link",
    price: 118_000, stock: 11, color: "White", images: ["router-white"],
    short: "Faster, wider Wi-Fi 6 coverage for home and office.",
    description: "Dual-band Wi-Fi 6 router with up to 3Gbps speeds, OneMesh support and easy app setup.",
    rating: [4.5, 27],
  },
  {
    name: "Dell UltraSharp 27\" 4K USB-C Hub Monitor (U2723QE)", sku: "KTH-AC-U2724D", category: "accessories", brand: "Dell",
    price: 800_000, stock: 4, screenInches: 27, color: "Silver", images: ["monitor-flat"],
    short: "Sharp 4K, IPS Black and single-cable USB-C docking.",
    description: "A crisp 4K IPS Black monitor with excellent colour accuracy and a USB-C hub (90W charging, Ethernet, USB ports) to power and connect your laptop with one cable.",
    rating: [4.7, 16],
  },
];

const BULK_CATEGORIES = new Set(["laptops", "smartphones", "tablets", "gaming"]);

export const SAMPLE_PRODUCTS: SeedProduct[] = [...BASE_PRODUCTS, ...MORE_PRODUCTS].map((p) => {
  const quote = SUPPLIER_SELLING_PRICES[p.sku];
  return {
    ...p,
    // Do not publish old demo prices or broad market estimates as KTH quotes.
    // Zero is rendered as “Request current price” until an exact supplier quote is confirmed.
    price: quote?.sellingPrice ?? 0,
    compareAtPrice: undefined,
    description: BULK_CATEGORIES.has(p.category) ? `${p.description}\n\n${BULK_NOTE}` : p.description,
  };
});
