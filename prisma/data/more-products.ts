/**
 * CATALOGUE EXPANSION (9 December 2026): 61 more products, bringing the store to about 107.
 * `market` = Lagos street / online price today: Jiji (Lagos listings), Jumia, NaijaTechGuide, Finelib,
 * Nairametrics, Marketplace.ng. Jiji and Facebook Marketplace prices run below shop prices, which is
 * why the selling price adds our full gain on top (see pricing-rules.ts). `est` = estimate, confirm
 * with your supplier. Photos: product pages / Jumia listing photos (real product shots, often the box).
 */
import type { SeedProduct } from "./products";
import type { MarketInfo } from "./market-prices";

type Extra = Omit<SeedProduct, "price" | "images" | "stock"> & {
  stock?: number;
  fallback: string; // drawing used only if no photo can be found
  market: number;
  est?: boolean;
  source: string;
  photos?: string[];
};

const J = (path: string) => `page:https://www.jumia.com.ng/${path}.html`;

const UK = "UK_USED" as const;
const WIN = "Windows 11 Pro";

const EXTRA: Extra[] = [
  // ───────────── Laptops: UK-used business laptops (best sellers for students, offices, schools) ─────────────
  {
    name: "HP EliteBook 840 G6 Core i5 8GB/256GB (UK Used)", sku: "KTH-LP-HP840G6", category: "laptops", brand: "HP", condition: UK,
    processor: "Intel Core i5 (8th Gen)", ramGb: 8, storageGb: 256, screenInches: 14, gpu: "Intel UHD 620", os: WIN, color: "Silver", fallback: "laptop-silver",
    short: "Reliable, light business laptop at a student-friendly price.",
    description: "Clean UK-used HP EliteBook 840 G6 with 8th Gen Core i5, 8GB RAM and a fast 256GB SSD. Aluminium body, backlit keyboard and a sharp 14-inch Full HD screen: perfect for school, office and everyday work.",
    specs: { Display: "14\" Full HD", Keyboard: "Backlit", Weight: "1.48 kg" },
    market: 420_000, source: "Jumia: EliteBook 840 G6 i5 8/256 ₦420,000", photos: [J("hp-elitebook-840-g6-intel-core-i5-8gb-ram-256gb-ssd-backlit-keyboard-11-probag-418995162")], bestSeller: true,
  },
  {
    name: "HP EliteBook 840 G8 Core i7 16GB/512GB (UK Used)", sku: "KTH-LP-HP840G8-I7", category: "laptops", brand: "HP", condition: UK,
    processor: "Intel Core i7 (11th Gen)", ramGb: 16, storageGb: 512, screenInches: 14, gpu: "Intel Iris Xe", os: WIN, color: "Silver", fallback: "laptop-silver",
    short: "11th Gen Core i7 power in a slim aluminium business laptop.",
    description: "UK-used EliteBook 840 G8 with Core i7 11th Gen, 16GB RAM and 512GB SSD. Fast for multitasking, Excel, design and coding, with backlit keyboard and fingerprint login.",
    specs: { Display: "14\" Full HD IPS", Keyboard: "Backlit", Security: "Fingerprint reader" },
    market: 700_000, source: "Jumia: EliteBook 840 G8 i7 16/512 ₦670k–₦700k", photos: [J("hp-elitebook-840-g8-intel-core-i7-11th-generation-16gb-ram512gb-ssd-win-11-pro-backlit-keyboardbag-419689231")],
  },
  {
    name: "HP EliteBook 840 G10 Core i7 13th Gen 16GB/512GB", sku: "KTH-LP-HP840G10", category: "laptops", brand: "HP",
    processor: "Intel Core i7 (13th Gen)", ramGb: 16, storageGb: 512, screenInches: 14, gpu: "Intel Iris Xe", os: WIN, color: "Silver", fallback: "laptop-silver",
    short: "Newer-generation EliteBook with DDR5 memory and a 16:10 screen.",
    description: "HP EliteBook 840 G10 with 13th Gen Core i7, 16GB DDR5 RAM and 512GB SSD. A taller 14-inch WUXGA display, great webcam and long battery life for serious professionals.",
    specs: { Display: "14\" WUXGA (1920×1200)", Memory: "DDR5" },
    market: 940_000, source: "Jumia: EliteBook 840 G10 i7 ₦918k–₦975k", photos: [J("hp-elitebook-840-g10-13th-gen-intel-core-i7-16gb-ddr5-ram-512gb-ssd-14-wuxga-windows-11-pro-free-backpack-optical-mouse.-420428892")],
  },
  {
    name: "HP EliteBook 830 G8 Core i7 16GB/512GB (UK Used)", sku: "KTH-LP-HP830G8", category: "laptops", brand: "HP", condition: UK,
    processor: "Intel Core i7 (11th Gen)", ramGb: 16, storageGb: 512, screenInches: 13.3, gpu: "Intel Iris Xe", os: WIN, color: "Silver", fallback: "laptop-silver",
    short: "Compact 13-inch EliteBook that slips into any bag.",
    description: "UK-used HP EliteBook 830 G8 with Core i7 11th Gen, 16GB RAM and 512GB SSD. Small, strong and fast, with backlit keyboard.",
    market: 700_000, source: "Jumia: EliteBook 830 G8 i7 16/512 ₦700,000", photos: [J("hp-elitebook-830-g8-intel-core-i7-11th-generation-16gb-ram512gb-ssd-win-11-pro-backlit-keyboardbag-419070344")],
  },
  {
    name: "HP EliteBook x360 1040 G8 Touchscreen Core i7 16GB/512GB (UK Used)", sku: "KTH-LP-HPX3601040G8", category: "laptops", brand: "HP", condition: UK,
    processor: "Intel Core i7 (11th Gen)", ramGb: 16, storageGb: 512, screenInches: 14, gpu: "Intel Iris Xe", os: WIN, color: "Silver", fallback: "laptop-silver",
    short: "2-in-1 touchscreen: use it as a laptop or fold it into a tablet.",
    description: "Premium UK-used HP EliteBook x360 1040 G8 convertible with Core i7, 16GB RAM, 512GB SSD and a 14-inch touchscreen that flips 360°.",
    specs: { Display: "14\" Full HD touchscreen, 360° hinge" },
    market: 780_000, source: "Jumia ₦778k–₦850k; Jiji Lagos 1040 G7 ₦620k", photos: [J("hp-elitebook-x360-1040-g8-11th-gen-touchscreen-intel-core-i7-16gb-ram512gb-ssdbacklight-keyboardwin11-probag-382017927")], featured: true,
  },
  {
    name: "HP EliteBook x360 1030 G8 Touchscreen Core i7 16GB/512GB (UK Used)", sku: "KTH-LP-HPX3601030G8", category: "laptops", brand: "HP", condition: UK,
    processor: "Intel Core i7 (11th Gen)", ramGb: 16, storageGb: 512, screenInches: 13.3, gpu: "Intel Iris Xe", os: WIN, color: "Silver", fallback: "laptop-silver",
    short: "Small premium 2-in-1 with touchscreen and pen support.",
    description: "UK-used HP EliteBook x360 1030 G8 with Core i7, 16GB RAM and 512GB SSD in a compact 13.3-inch convertible design.",
    market: 680_000, source: "Jiji Lagos ₦565k; Jumia ₦690k–₦800k", photos: [J("hp-elitebook-x360-1030-g8-convertible-laptop-11th-gen-core-i7-16gb-ram-512gb-ssd-13.3-inch-fhd-touchscreen-backlit-keyboard-fingerprint-reader-windows-free-bagmouse-418279035")],
  },
  {
    name: "HP Elite Dragonfly G3 Core i7 32GB/512GB Touchscreen", sku: "KTH-LP-HPDRAGONFLYG3", category: "laptops", brand: "HP",
    processor: "Intel Core i7 (12th Gen)", ramGb: 32, storageGb: 512, screenInches: 13.5, gpu: "Intel Iris Xe", os: WIN, color: "Slate Blue", fallback: "laptop-navy",
    short: "Featherweight executive laptop with 32GB RAM.",
    description: "HP Elite Dragonfly G3: under 1 kg, 12th Gen Core i7, 32GB RAM, 512GB SSD and a 13.5-inch 3:2 touchscreen. Built for executives who travel.",
    market: 914_000, source: "Jumia: Dragonfly G3 i7 32/512 ₦914,000", photos: [J("hp-elite-dragonfly-g3-12th-gen-intel-core-i7-32gb-ram-512gb-ssd-13.5-wuxga-touchscreen-windows-11-pro-free-backpack-optical-mouse.-420525471")],
  },
  {
    name: "HP 15 Touchscreen Core i7 12th Gen 8GB/512GB", sku: "KTH-LP-HP15-I7", category: "laptops", brand: "HP",
    processor: "Intel Core i7 (12th Gen)", ramGb: 8, storageGb: 512, screenInches: 15.6, gpu: "Intel Iris Xe", os: "Windows 11 Home", color: "Silver", fallback: "laptop-silver",
    short: "Brand-new 15.6-inch touchscreen laptop for home and school.",
    description: "New HP 15 with 12th Gen Core i7, 8GB RAM, 512GB SSD and a 15.6-inch touchscreen. Big screen, full keyboard with number pad.",
    market: 1_190_000, source: "Jumia (official store) ₦1,190,900", photos: [J("15-12th-gen-intel-core-i7-8gb-ram-512gb-ssd-touchbacklit-keyboard-wins-11-hp-mpg2159960")],
  },
  {
    name: "Dell Latitude 7490 Core i5 8GB/256GB (UK Used)", sku: "KTH-LP-DL7490", category: "laptops", brand: "Dell", condition: UK,
    processor: "Intel Core i5 (8th Gen)", ramGb: 8, storageGb: 256, screenInches: 14, gpu: "Intel UHD 620", os: WIN, color: "Black", fallback: "laptop-black",
    short: "Tough, budget-friendly Dell for school and office.",
    description: "UK-used Dell Latitude 7490 with Core i5 8th Gen, 8GB RAM and 256GB SSD. Carbon-fibre lid, comfortable keyboard and long battery life. A favourite for school contracts.",
    market: 290_000, source: "Jiji Lagos (Ikeja, Lekki, Ikoyi): ₦290,000", bestSeller: true,
    photos: [J("dell-latitude-7490-intel-core-i5-256gb-ssd-8gb-ram-keyboard-backlit-windows-11-bag-418737776")],
  },
  {
    name: "Dell Latitude 5510 Core i5 8GB/256GB (UK Used)", sku: "KTH-LP-DL5510", category: "laptops", brand: "Dell", condition: UK,
    processor: "Intel Core i5 (10th Gen)", ramGb: 8, storageGb: 256, screenInches: 15.6, gpu: "Intel UHD", os: WIN, color: "Black", fallback: "laptop-black",
    short: "15.6-inch Dell business laptop with number pad.",
    description: "UK-used Dell Latitude 5510 with 10th Gen Core i5, 8GB RAM, 256GB SSD and a large 15.6-inch Full HD screen.",
    market: 350_000, source: "Jiji Lagos: ₦350,000",
    photos: [J("dell-latitude-5510-intel-core-i5-10th-gen-8gb-ram-256gb-ssd-w10p-101087795")],
  },
  {
    name: "Lenovo ThinkPad T14 Core i7 16GB/512GB (UK Used)", sku: "KTH-LP-T14-I7", category: "laptops", brand: "Lenovo", condition: UK,
    processor: "Intel Core i7 (10th Gen)", ramGb: 16, storageGb: 512, screenInches: 14, gpu: "Intel UHD", os: WIN, color: "Black", fallback: "laptop-black",
    short: "The legendary ThinkPad keyboard with Core i7 power.",
    description: "UK-used Lenovo ThinkPad T14 with Core i7, 16GB RAM and 512GB SSD. Military-grade toughness and the best keyboard in the business.",
    market: 640_000, source: "Jiji Lagos: ₦640,000",
    photos: [J("thinkpad-t14-gen-2-core-i7-1165g7-512gb-ssd-16gb-ram-14-4k-display-backlit-fingerprint-wins-10-lenovo-mpg2716447")],
  },
  {
    name: "Lenovo ThinkPad T14s Gen 1 Core i5 8GB/256GB (UK Used)", sku: "KTH-LP-T14S", category: "laptops", brand: "Lenovo", condition: UK,
    processor: "Intel Core i5 (10th Gen)", ramGb: 8, storageGb: 256, screenInches: 14, gpu: "Intel UHD", os: WIN, color: "Black", fallback: "laptop-black",
    short: "Slim ThinkPad at a great price.",
    description: "UK-used Lenovo ThinkPad T14s Gen 1 with Core i5, 8GB RAM and 256GB SSD in a thin, light body.",
    market: 310_000, source: "Jiji Lagos: ₦310,000",
    photos: [J("lenovo-thinkpad-t14-410229594")],
  },
  {
    name: "Lenovo ThinkPad X1 Carbon Core i7 16GB/512GB (UK Used)", sku: "KTH-LP-X1C-UK", category: "laptops", brand: "Lenovo", condition: UK,
    processor: "Intel Core i7", ramGb: 16, storageGb: 512, screenInches: 14, gpu: "Intel UHD", os: WIN, color: "Black", fallback: "laptop-black",
    short: "Premium ultralight X1 Carbon, UK-used price.",
    description: "UK-used Lenovo ThinkPad X1 Carbon with Core i7, 16GB RAM and 512GB SSD. Carbon-fibre body, only about 1.1 kg.",
    market: 550_000, source: "Jiji Lagos: X1 Carbon i7 16/512 ₦550,000",
    photos: [J("lenovo-thinkpad-x1-carbon-gen-11-intel-core-i7-512gb-ssd32gb-ram14-touch-backlit-fp-win-11-pro-351412786")],
  },
  {
    name: "Lenovo ThinkPad E14 Gen 5 Core i5 8GB/512GB", sku: "KTH-LP-E14G5", category: "laptops", brand: "Lenovo",
    processor: "Intel Core i5 (13th Gen)", ramGb: 8, storageGb: 512, screenInches: 14, gpu: "Intel Iris Xe", os: "Windows 11", color: "Graphite Black", fallback: "laptop-black",
    short: "Brand-new ThinkPad for small businesses.",
    description: "New Lenovo ThinkPad E14 Gen 5 with 13th Gen Core i5, 8GB RAM and 512GB SSD and a 16:10 14-inch screen.",
    market: 1_150_000, source: "Jiji Lagos (brand new): ₦1,150,000",
    photos: [J("lenovo-thinkpad-e14-gen-7-intelr-ultra-5-225u-16gb-ram-512gb-ssd-14-wuxga-display-backlit-keyboard-windows-11-pro-418860416")],
  },
  {
    name: "Apple MacBook Air 13\" M1 8GB/256GB (UK Used)", sku: "KTH-LP-MBA-M1-UK", category: "laptops", brand: "Apple", condition: UK,
    processor: "Apple M1", ramGb: 8, storageGb: 256, screenInches: 13.3, gpu: "7-core GPU", os: "macOS", color: "Gold", fallback: "laptop-gold",
    short: "The most affordable way into a fast, silent MacBook.",
    description: "Clean UK-used MacBook Air with Apple M1 chip, 8GB memory and 256GB SSD. Silent fanless design, Retina display and up to 18 hours of battery.",
    market: 780_000, est: true, source: "TheCondia: M1 Air ₦700k–₦800k (mostly used); Jumia new ₦1,375,000",
    photos: [J("macbook-air-13-m1-chip-8gb-256gb-2020-model-gold-apple-mpg1598801")], bestSeller: true,
  },
  {
    name: "Apple MacBook Air 13\" M4 16GB/256GB (2025)", sku: "KTH-LP-MBA13-M4", category: "laptops", brand: "Apple",
    processor: "Apple M4", ramGb: 16, storageGb: 256, screenInches: 13.6, gpu: "8-core GPU", os: "macOS", color: "Midnight", fallback: "laptop-navy",
    short: "New M4 MacBook Air with 16GB memory as standard.",
    description: "Apple MacBook Air 13 with M4 chip, 16GB unified memory and 256GB SSD. Liquid Retina display, 12MP Center Stage camera and all-day battery.",
    market: 2_600_000, source: "Jumia: MacBook Air 13\" M4 16/256 ₦2,600,000", photos: [J("apple-macbook-air-13-m4-chip-16gb-ram-256gb-2025-model-midnight-411304246")],
  },
  {
    name: "Apple MacBook Air 13\" M5 16GB/512GB (2026)", sku: "KTH-LP-MBA13-M5", category: "laptops", brand: "Apple",
    processor: "Apple M5", ramGb: 16, storageGb: 512, screenInches: 13.6, gpu: "10-core GPU", os: "macOS", color: "Midnight", fallback: "laptop-navy",
    short: "Apple's newest MacBook Air, M5 chip.",
    description: "The 2026 MacBook Air 13 with Apple M5, 16GB memory and 512GB SSD: the newest, fastest Air for students and professionals.",
    market: 2_750_000, source: "Jumia: MacBook Air 13\" M5 16/512 ₦2,750,000", photos: [J("apple-macbook-air-13-m5-chip-16gb-ram-512gb-2026-model-midnight-419993367")], newArrival: true,
  },
  {
    name: "Apple MacBook Air 15\" M3 16GB/512GB", sku: "KTH-LP-MBA15-M3", category: "laptops", brand: "Apple",
    processor: "Apple M3", ramGb: 16, storageGb: 512, screenInches: 15.3, gpu: "10-core GPU", os: "macOS", color: "Midnight", fallback: "laptop-navy",
    short: "Big-screen MacBook Air, still thin and silent.",
    description: "MacBook Air 15 with M3, 16GB memory and 512GB SSD. A roomy 15.3-inch Liquid Retina display and six-speaker sound.",
    market: 2_580_000, source: "Jumia: MacBook Air 15\" M3 16/512 ₦2,583,001", photos: [J("apple-2024-macbook-air-15-inch-m3-with-8core-cpu-and-10core-gpu-16gb-unified-memory-512gb-midnight-410320891")],
  },
  // ───────────── Gaming laptops ─────────────
  {
    name: "ASUS TUF Gaming A15 Ryzen 7 RTX 3050 16GB/512GB", sku: "KTH-GM-TUFA15", category: "gaming", brand: "ASUS",
    processor: "AMD Ryzen 7 7445HS", ramGb: 16, storageGb: 512, screenInches: 15.6, gpu: "NVIDIA GeForce RTX 3050 4GB", os: "Windows 11 Home", color: "Graphite Black", fallback: "laptop-gaming",
    short: "Affordable, tough gaming laptop.",
    description: "ASUS TUF Gaming A15 with Ryzen 7, 16GB RAM, 512GB SSD and RTX 3050 graphics. Military-grade durability and a 144Hz screen for smooth gaming.",
    market: 1_390_000, source: "Jumia: TUF A15 R7 RTX 3050 ₦1,390,000", photos: [J("asus-tuf-gaming-a15-fa506ncg-hn191w-amd-ryzentm-7-7445hs-512gb-ssd-16gb-ram-4gb-nvidiar-geforce-rtxtm-3050-420046415")],
  },
  {
    name: "HP Victus 15 Core 7 RTX 5060 16GB/512GB", sku: "KTH-GM-VICTUS15-5060", category: "gaming", brand: "HP",
    processor: "Intel Core 7 240H", ramGb: 16, storageGb: 512, screenInches: 15.6, gpu: "NVIDIA GeForce RTX 5060 8GB", os: "Windows 11", color: "Mica Silver", fallback: "laptop-gaming-grey",
    short: "New RTX 50-series graphics at a sensible price.",
    description: "HP Victus 15 with Intel Core 7 240H, 16GB RAM, 512GB SSD and the latest RTX 5060 8GB graphics on a 144Hz screen.",
    market: 2_100_000, source: "Jumia: Victus 15 RTX 5060 ₦2,049,840–₦2,100,000", photos: [J("hp-victus-15-fa2095nw-gaming-laptop-intel-core-7-240h-16gb-ram-512gb-ssd-nvidia-geforce-rtx-5060-8gb-15.6-fhd-ips-led-display-windows-1114th-genbacklit-keyboard-420487554")],
  },
  {
    name: "Lenovo LOQ 15 Core i7 RTX 5050 16GB/512GB", sku: "KTH-GM-LOQ15", category: "gaming", brand: "Lenovo",
    processor: "Intel Core i7-13650HX", ramGb: 16, storageGb: 512, screenInches: 15.6, gpu: "NVIDIA GeForce RTX 5050 8GB", os: "Windows 11 Home", color: "Luna Grey", fallback: "laptop-gaming-grey",
    short: "Powerful HX processor gaming laptop from Lenovo.",
    description: "Lenovo LOQ 15 with Core i7-13650HX, 16GB RAM, 512GB SSD and RTX 5050 8GB. Great for gaming, video editing and 3D.",
    market: 2_500_000, source: "Jumia: LOQ 15 i7 RTX 5050 ₦2,500,000", photos: [J("lenovo-loq-15-gaming-laptop-intel-core-i7-13650hx-16gb-ram-512gb-ssd-nvidia-geforce-rtx-5050-8gb-ai-powered-gaming-pc-420265085")],
  },
  {
    name: "Dell Alienware 16 Aurora RTX 5050 16GB/1TB", sku: "KTH-GM-AW16", category: "gaming", brand: "Dell",
    processor: "Intel Core 7 240H", ramGb: 16, storageGb: 1024, screenInches: 16, gpu: "NVIDIA GeForce RTX 5050 8GB", os: "Windows 11", color: "Interstellar Indigo", fallback: "laptop-gaming",
    short: "Alienware design and a sharp 2.5K screen.",
    description: "Dell Alienware 16 Aurora with Intel Core 7 240H, 16GB RAM, 1TB SSD and RTX 5050 8GB on a 16-inch 2560×1600 display.",
    market: 2_300_000, source: "Jumia: Alienware 16 Aurora RTX 5050 ₦2,299,000", photos: [J("dell-alienware-16-aurora-16.0-wqxga-2560-x-1600-16gb-ram-1tb-ssd-nvidia-geforce-rtx-5050-8gb-intel-core-7-240h-windows-11-gaming-mouse-419038864")],
  },
  {
    name: "HP Omen 16 Core i7 RTX 4050 16GB/512GB", sku: "KTH-GM-OMEN16", category: "gaming", brand: "HP",
    processor: "Intel Core i7 (13th Gen)", ramGb: 16, storageGb: 512, screenInches: 16.1, gpu: "NVIDIA GeForce RTX 4050 6GB", os: "Windows 11", color: "Shadow Black", fallback: "laptop-gaming",
    short: "Premium HP Omen gaming with strong cooling.",
    description: "HP Omen 16 with 13th Gen Core i7, 16GB RAM, 512GB SSD and RTX 4050 on a 16.1-inch high-refresh screen.",
    market: 2_350_000, source: "Jumia: Omen 16 i7 RTX 4050 ₦2,350,000", photos: [J("hp-omen-16-wd000nia-gaming-laptop-intel-core-i7-13th-gen-16gb-ram-512gb-ssd-nvidia-geforce-rtx-4050-4gb-16.1-inch-display-windows-11-420557473")],
  },
  {
    name: "ASUS ROG Strix G16 Core i7 RTX 5060 16GB/512GB", sku: "KTH-GM-ROGG16-5060", category: "gaming", brand: "ASUS",
    processor: "Intel Core i7-14650HX", ramGb: 16, storageGb: 512, screenInches: 16, gpu: "NVIDIA GeForce RTX 5060 8GB", os: "Windows 11 Home", color: "Volt Green", fallback: "laptop-gaming",
    short: "Newest ROG Strix with RTX 5060 and a 2.5K screen.",
    description: "ASUS ROG Strix G16 (2025) with Core i7-14650HX, 16GB RAM, 512GB SSD, RTX 5060 8GB and a 16-inch 2.5K display.",
    market: 2_655_000, source: "Jumia: ROG Strix G16 RTX 5060 ₦2,655,700", photos: [J("asus-rog-strix-g16-core-i7-14650hx-16gb-ram-512gb-ssd-nvidia-geforce-rtx-5060-16-2.5k-2560-x-1600-wqxga-wins-11-home-volt-green-with-perfect-warranty-g615jmr-420384345")], newArrival: true,
  },
  // ───────────── Phones ─────────────
  {
    name: "Apple iPhone 17 Pro Max 256GB", sku: "KTH-PH-IP17PM-256", category: "smartphones", brand: "Apple", processor: "Apple A19 Pro", storageGb: 256, screenInches: 6.9, os: "iOS", color: "Cosmic Orange", fallback: "phone-titanium",
    short: "Apple's top iPhone with the best camera ever in an iPhone.",
    description: "iPhone 17 Pro Max with A19 Pro chip, 256GB storage, a 6.9-inch ProMotion display and the Pro triple-camera system.",
    market: 2_150_000, source: "Finelib (Oct 2026) ₦2.13M–₦2.7M; Jiji Lagos ₦1.8M", featured: true, newArrival: true,
    photos: [J("apple-iphone-17-pro-max-6.9-256gb-12gb-ios-26-single-sim-cosmic-orange-418765389")],
  },
  {
    name: "Apple iPhone 17 256GB", sku: "KTH-PH-IP17-256", category: "smartphones", brand: "Apple", processor: "Apple A19", storageGb: 256, screenInches: 6.3, os: "iOS", color: "Lavender", fallback: "phone-violet",
    short: "The new standard iPhone, now with 120Hz ProMotion.",
    description: "iPhone 17 with A19 chip, 256GB storage and a 6.3-inch 120Hz display.",
    market: 1_300_000, source: "Finelib (Oct 2026) ₦1.29M–₦1.55M",
    photos: [J("apple-iphone-17-mist-blue-256gb-418787596")],
  },
  {
    name: "Apple iPhone Air 256GB", sku: "KTH-PH-IPAIR-256", category: "smartphones", brand: "Apple", processor: "Apple A19 Pro", storageGb: 256, screenInches: 6.5, os: "iOS", color: "Sky Blue", fallback: "phone-blue",
    short: "The thinnest iPhone ever made.",
    description: "iPhone Air: just 5.6 mm thin, with A19 Pro, 256GB storage and a 6.5-inch ProMotion display.",
    market: 1_180_000, source: "Jiji Lagos: iPhone Air 256GB ₦1,180,000",
    photos: [J("apple-iphone-17-air-iphone-air-6.5-thinnest-iphone-ever-256gb-12gb-esim-only-sky-blue-418892259")],
  },
  {
    name: "Apple iPhone 16 Pro 256GB", sku: "KTH-PH-IP16P-256", category: "smartphones", brand: "Apple", processor: "Apple A18 Pro", storageGb: 256, screenInches: 6.3, os: "iOS", color: "Natural Titanium", fallback: "phone-titanium",
    short: "Pro cameras in a hand-friendly size.",
    description: "iPhone 16 Pro with A18 Pro, 256GB storage, titanium design and the Pro 48MP camera system.",
    market: 1_290_000, source: "Jiji Lagos: iPhone 16 Pro 256GB ₦1,290,000",
    photos: [J("apple-iphone-16-pro-128gb-8gb-single-sim-5g-white-titanium-418531129")],
  },
  {
    name: "Apple iPhone 16 128GB", sku: "KTH-PH-IP16-128", category: "smartphones", brand: "Apple", processor: "Apple A18", storageGb: 128, screenInches: 6.1, os: "iOS", color: "Ultramarine", fallback: "phone-blue",
    short: "iPhone 16 with Camera Control button.",
    description: "iPhone 16 with A18 chip, 128GB storage, Camera Control and a 48MP Fusion camera.",
    market: 1_100_000, est: true, source: "Finelib iPhone 16 ₦1.18M–₦1.62M; Lagos open-box lower",
    photos: [J("apple-iphone-16-128gb-8gb-single-sim-teal-418715502")],
  },
  {
    name: "Apple iPhone 15 Pro Max 256GB (UK Used)", sku: "KTH-PH-IP15PM-UK", category: "smartphones", brand: "Apple", condition: UK, processor: "Apple A17 Pro", storageGb: 256, screenInches: 6.7, os: "iOS", color: "Natural Titanium", fallback: "phone-titanium",
    short: "Titanium Pro Max, clean UK-used.",
    description: "UK-used iPhone 15 Pro Max with A17 Pro, 256GB storage, titanium body and 5× telephoto camera. Battery health checked.",
    market: 1_000_000, est: true, source: "Jiji Lagos: 15 Pro Max 512GB ₦1,150,000 (256GB lower)", bestSeller: true,
    photos: [J("apple-iphone-15-pro-max-6.7-256gb-nano-sim-esim-5g-natural-381382767")],
  },
  {
    name: "Apple iPhone 14 Pro Max 256GB (UK Used)", sku: "KTH-PH-IP14PM-UK", category: "smartphones", brand: "Apple", condition: UK, processor: "Apple A16 Bionic", storageGb: 256, screenInches: 6.7, os: "iOS", color: "Deep Purple", fallback: "phone-violet",
    short: "Dynamic Island and 48MP camera at a great price.",
    description: "UK-used iPhone 14 Pro Max with 256GB storage, Always-On display, Dynamic Island and 48MP main camera.",
    market: 790_000, source: "Jiji Lagos: 14 Pro Max 256GB ₦790k–₦800k", bestSeller: true,
    photos: [J("apple-iphone-14-pro-max-6.7-256gb-rom-6gb-ram-nano-sim-purple-321406095")],
  },
  {
    name: "Apple iPhone 13 128GB (UK Used)", sku: "KTH-PH-IP13-UK", category: "smartphones", brand: "Apple", condition: UK, processor: "Apple A15 Bionic", storageGb: 128, screenInches: 6.1, os: "iOS", color: "Starlight", fallback: "phone-white",
    short: "Popular, dependable iPhone at an easy price.",
    description: "UK-used iPhone 13 with A15 Bionic, 128GB storage and dual 12MP cameras.",
    market: 350_000, source: "Jiji Lagos: iPhone 13 128GB ₦350,000",
    photos: [J("apple-iphone-13-6.1-128gb-rom-4gb-ram-3240mah-pink-271248585")],
  },
  {
    name: "Apple iPhone 12 128GB (UK Used)", sku: "KTH-PH-IP12-UK", category: "smartphones", brand: "Apple", condition: UK, processor: "Apple A14 Bionic", storageGb: 128, screenInches: 6.1, os: "iOS", color: "Green", fallback: "phone-green",
    short: "5G iPhone with OLED screen for less.",
    description: "UK-used iPhone 12 with 128GB storage, Super Retina XDR OLED display and 5G.",
    market: 345_000, source: "Jiji Lagos: iPhone 12 128GB ₦345,000",
    photos: [J("apple-iphone-12-6.1-128gb-rom-4gb-ram-2815mah-green-271026847")],
  },
  {
    name: "Apple iPhone 11 Pro Max 64GB (UK Used)", sku: "KTH-PH-IP11PM-UK", category: "smartphones", brand: "Apple", condition: UK, processor: "Apple A13 Bionic", storageGb: 64, screenInches: 6.5, os: "iOS", color: "Space Grey", fallback: "phone-black",
    short: "Big-screen iPhone with triple camera on a budget.",
    description: "UK-used iPhone 11 Pro Max with 64GB storage, 6.5-inch OLED display and triple camera.",
    market: 185_000, source: "Jiji Lagos: iPhone 11 Pro Max 64GB ₦185,000",
    photos: [J("iphone-11-pro-max-6.5-inch-4gb-ram-64gb-rom-ios-13-12mp12mp12mp12mp-4g-lte-smartphone-space-grey-apple-mpg1719345")],
  },
  {
    name: "Samsung Galaxy S24 Ultra 256GB", sku: "KTH-PH-S24U-256", category: "smartphones", brand: "Samsung", processor: "Snapdragon 8 Gen 3", ramGb: 12, storageGb: 256, screenInches: 6.8, os: "Android", color: "Titanium Black", fallback: "phone-black",
    short: "S Pen, 200MP camera and Galaxy AI.",
    description: "Galaxy S24 Ultra with Snapdragon 8 Gen 3, 12GB RAM, 256GB storage, built-in S Pen and 200MP camera.",
    market: 1_450_000, source: "NaijaTechGuide: S24 Ultra ₦1,450,000", photos: [J("samsung-galaxy-s24-ultra-6.8-256gb12gb-single-sim-5g-blue-401905043")],
  },
  {
    name: "Samsung Galaxy S25 256GB", sku: "KTH-PH-S25-256", category: "smartphones", brand: "Samsung", processor: "Snapdragon 8 Elite", ramGb: 12, storageGb: 256, screenInches: 6.2, os: "Android", color: "Navy", fallback: "phone-blue",
    short: "Compact flagship with Galaxy AI.",
    description: "Galaxy S25 with Snapdragon 8 Elite for Galaxy, 12GB RAM and 256GB storage in a compact 6.2-inch body.",
    market: 1_100_000, source: "NaijaTechGuide: S25 ₦1,100,000",
  },
  {
    name: "Samsung Galaxy S25 FE 256GB", sku: "KTH-PH-S25FE", category: "smartphones", brand: "Samsung", processor: "Exynos 2400", ramGb: 8, storageGb: 256, screenInches: 6.7, os: "Android", color: "Icyblue", fallback: "phone-blue",
    short: "Flagship features for less.",
    description: "Galaxy S25 FE with 8GB RAM, 256GB storage, 6.7-inch 120Hz display and triple camera with 3× zoom.",
    market: 900_000, source: "NaijaTechGuide: S25 FE ₦900,000",
    photos: [J("samsung-galaxy-s25-fe-dual-sim-8gb-ram-256gb-5g-jet-black-418855044")],
  },
  {
    name: "Samsung Galaxy Z Flip7 256GB", sku: "KTH-PH-ZFLIP7", category: "smartphones", brand: "Samsung", processor: "Exynos 2500", ramGb: 12, storageGb: 256, screenInches: 6.9, os: "Android", color: "Blue Shadow", fallback: "phone-fold",
    short: "Stylish flip phone with a big cover screen.",
    description: "Galaxy Z Flip7 folds to pocket size, with a 4.1-inch FlexWindow cover screen and 6.9-inch main display.",
    market: 1_250_000, source: "NaijaTechGuide: Z Flip7 ₦1,250,000",
    photos: [J("galaxy-z-flip-7-5g-6.9-256gb-rom-12gb-ram-1-physical-sim-esim-4300mah-jet-black-samsung-mpg12036663")],
  },
  {
    name: "Samsung Galaxy A36 5G 256GB", sku: "KTH-PH-A36", category: "smartphones", brand: "Samsung", processor: "Snapdragon 6 Gen 3", ramGb: 8, storageGb: 256, screenInches: 6.7, os: "Android", color: "Awesome Black", fallback: "phone-black",
    short: "Smooth mid-range Samsung with 6 years of updates.",
    description: "Galaxy A36 5G with 8GB RAM, 256GB storage, 6.7-inch Super AMOLED 120Hz display and 50MP camera.",
    market: 448_000, source: "NaijaTechGuide: A36 ₦448,000",
    photos: [J("samsung-galaxy-a36-5g-6.7-8gb-ram-256gb-rom-android-15-dual-sim-awesome-black-411207060")],
  },
  {
    name: "Samsung Galaxy A26 5G 128GB", sku: "KTH-PH-A26", category: "smartphones", brand: "Samsung", processor: "Exynos 1380", ramGb: 6, storageGb: 128, screenInches: 6.7, os: "Android", color: "Black", fallback: "phone-black",
    short: "Water-resistant Samsung with a big AMOLED screen.",
    description: "Galaxy A26 5G with 6GB RAM, 128GB storage, IP67 water resistance and a 6.7-inch Super AMOLED display.",
    market: 365_000, source: "NaijaTechGuide: A26 ₦365,000",
    photos: [J("samsung-galaxy-a26-5g-6.7-6gb-ram-128gb-rom-android-15-dual-sim-black-418149656")],
  },
  {
    name: "Samsung Galaxy A16 128GB", sku: "KTH-PH-A16", category: "smartphones", brand: "Samsung", ramGb: 4, storageGb: 128, screenInches: 6.7, os: "Android", color: "Blue Black", fallback: "phone-black",
    short: "Affordable Samsung with long software support.",
    description: "Galaxy A16 with 128GB storage, a 6.7-inch Super AMOLED display and 5000mAh battery.",
    market: 215_000, source: "NaijaTechGuide: A16 ₦215,000",
  },
  {
    name: "Samsung Galaxy A06 64GB", sku: "KTH-PH-A06", category: "smartphones", brand: "Samsung", ramGb: 4, storageGb: 64, screenInches: 6.7, os: "Android", color: "Black", fallback: "phone-black",
    short: "Genuine Samsung at an entry price.",
    description: "Galaxy A06 with 64GB storage, 6.7-inch screen and a 5000mAh battery that lasts all day.",
    market: 135_500, source: "NaijaTechGuide: A06 ₦135,500",
    photos: [J("samsung-galaxy-a06-6.7-4gb-ram-128gb-rom-android-14-black-384423199")],
  },
  {
    name: "Infinix Note 50 Pro+ 5G", sku: "KTH-PH-NOTE50PP", category: "smartphones", brand: "Infinix", ramGb: 12, storageGb: 256, screenInches: 6.78, os: "Android", color: "Titanium Grey", fallback: "phone-titanium",
    short: "Infinix flagship with fast charging and great cameras.",
    description: "Infinix Note 50 Pro+ 5G with 12GB RAM, 256GB storage, 100W fast charging and a periscope telephoto camera.",
    market: 680_000, source: "Nairametrics: ₦650k–₦800k, most ₦654k–₦722k",
    photos: [J("infinix-note-50-pro-6.78-12gb-ram256gb-rom-android-15-5000mah-5g-grey-412470224")],
  },
  // ───────────── Tablets ─────────────
  {
    name: "Apple iPad 11\" A16 128GB Wi-Fi (2025)", sku: "KTH-TB-IPAD11-A16", category: "tablets", brand: "Apple", processor: "Apple A16", ramGb: 6, storageGb: 128, screenInches: 11, os: "iPadOS", color: "Blue", fallback: "tablet-blue",
    short: "The everyday iPad, now with double the storage.",
    description: "Apple iPad 11-inch (A16) with 128GB storage, Liquid Retina display, Touch ID and USB-C. Great for school, notes and movies.",
    market: 740_000, source: "Jumia: iPad 11\" A16 128GB ₦740,000", photos: [J("apple-ipad-11-a16-chip-liquid-retina-display-128gb-wi-fi-only-blue-419172391")], bestSeller: true,
  },
  {
    name: "Apple iPad Air 11\" M4 128GB Wi-Fi", sku: "KTH-TB-IPADAIR-M4", category: "tablets", brand: "Apple", processor: "Apple M4", storageGb: 128, screenInches: 11, os: "iPadOS", color: "Blue", fallback: "tablet-blue",
    short: "Newest iPad Air with M4 chip.",
    description: "iPad Air 11-inch with Apple M4, 128GB storage and Apple Pencil Pro support.",
    market: 1_335_000, source: "Jumia: iPad Air 11\" M4 128GB ₦1,335,000", photos: [J("apple-ipad-air-11-m4-128gb-wi-fi-only-blue-420126400")],
  },
  {
    name: "Apple iPad Pro 11\" M5 256GB Wi-Fi", sku: "KTH-TB-IPADPRO11-M5", category: "tablets", brand: "Apple", processor: "Apple M5", storageGb: 256, screenInches: 11, os: "iPadOS", color: "Space Black", fallback: "tablet-black",
    short: "Ultra-thin iPad Pro with OLED and M5.",
    description: "iPad Pro 11-inch with Apple M5, 256GB storage and the stunning Ultra Retina XDR (tandem OLED) display.",
    market: 1_650_000, source: "Jumia: iPad Pro 11 M5 256GB ₦1,650,000", photos: [J("apple-ipad-pro-11-m5-256gb-wi-fi-419894361")],
  },
  {
    name: "Samsung Galaxy Tab A9 64GB", sku: "KTH-TB-TABA9", category: "tablets", brand: "Samsung", ramGb: 4, storageGb: 64, screenInches: 8.7, os: "Android", color: "Graphite", fallback: "tablet-black",
    short: "Compact, affordable Samsung tablet for kids and reading.",
    description: "Galaxy Tab A9 with 8.7-inch display, 64GB storage and Samsung Kids mode.",
    market: 170_000, est: true, source: "Jiji Lagos new Tab A9 listings (estimate)",
    photos: [J("samsung-galaxy-tab-a9-8.7-android-13-4gb-ram-64gb-4g-silver-268113713")],
  },
  // ───────────── Consoles ─────────────
  {
    name: "Sony PlayStation 5 Pro 2TB", sku: "KTH-GM-PS5PRO", category: "gaming", brand: "Sony", storageGb: 2048, color: "White", fallback: "console-white",
    short: "The most powerful PlayStation, 2TB storage.",
    description: "PS5 Pro with upgraded GPU, PlayStation Spectral Super Resolution and 2TB SSD. Brand new in box.",
    market: 2_100_000, est: true, source: "Jumia PS5 Pro ₦1.81M–₦2.55M; Marketplace.ng ₦1.15M–₦1.35M (older)", photos: [J("sony-playstation-5-pro-2tb-401851028"), J("sony-playstation-5-pro-2tb-401401354")], featured: true,
  },
  {
    name: "Sony PlayStation 5 Slim Digital Edition 1TB", sku: "KTH-GM-PS5S-DIG", category: "gaming", brand: "Sony", storageGb: 1024, color: "White", fallback: "console-white",
    short: "PS5 Slim without the disc drive: download your games.",
    description: "PS5 Slim Digital Edition with 1TB SSD and DualSense controller. Brand new in box.",
    market: 1_050_000, est: true, source: "Jumia ₦1.35M; Lagos street ₦0.95M–₦1.1M", photos: [J("sony-playstation-5-ps5-slim-digital-console-1tb-420333694")],
  },
  {
    name: "Microsoft Xbox Series X 1TB", sku: "KTH-GM-XSX", category: "gaming", brand: "Microsoft", storageGb: 1024, color: "Black", fallback: "console-white",
    short: "4K gaming and Game Pass.",
    description: "Xbox Series X with 1TB SSD, true 4K gaming up to 120fps and access to Xbox Game Pass.",
    market: 1_000_000, est: true, source: "Marketplace.ng: ₦950k–₦1.1M",
    photos: [J("microsoft-xbox-series-x-gaming-console-1tb-ssd-black-262092076")],
  },
  {
    name: "Microsoft Xbox Series S 512GB", sku: "KTH-GM-XSS", category: "gaming", brand: "Microsoft", storageGb: 512, color: "Robot White", fallback: "console-white",
    short: "Small, affordable next-gen console.",
    description: "Xbox Series S, all-digital, 512GB SSD, 1440p gaming up to 120fps.",
    market: 500_000, est: true, source: "Marketplace.ng: ₦430k–₦560k",
    photos: [J("generic-xbox-series-s-console-512-gb-ssd-382471270")],
  },
  {
    name: "Nintendo Switch 2", sku: "KTH-GM-SWITCH2", category: "gaming", brand: "Nintendo", storageGb: 256, color: "Black", fallback: "console-white",
    short: "Nintendo's new console: play at home or on the go.",
    description: "Nintendo Switch 2 with a bigger 7.9-inch 1080p screen, 256GB storage and magnetic Joy-Con 2 controllers.",
    market: 800_000, est: true, source: "Marketplace.ng: ₦750k–₦820k; Jiji Lagos listings",
    photos: [J("nintendo-switch-2-console-256gb-internal-storage-7.9-inch-lcd-up-to-120fps-415458681")],
  },
  // ───────────── Accessories ─────────────
  {
    name: "JBL Charge 6 Portable Speaker", sku: "KTH-AC-JBLCHARGE6", category: "audio", brand: "JBL", color: "Black", fallback: "speaker-black",
    short: "Newest JBL Charge: louder, 28-hour battery.",
    description: "JBL Charge 6 with bigger bass, IP68 water and dust proof, up to 28 hours playtime and built-in power bank.",
    market: 230_000, source: "Jumia: Charge 6 ₦215k–₦250k", photos: [J("jbl-charge-6-portable-waterproof-wireless-bluetooth-speaker-419064302")],
  },
  {
    name: "Oraimo SpaceBuds Pro ANC Earbuds", sku: "KTH-AC-ORASBPRO", category: "audio", brand: "Oraimo", color: "Black", fallback: "earbuds-black",
    short: "Oraimo's best earbuds with adaptive noise cancelling.",
    description: "Oraimo SpaceBuds Pro true wireless earbuds with adaptive hybrid ANC, spatial audio and long battery life.",
    market: 117_500, source: "Jumia (Oraimo store): ₦117,540", photos: [J("oraimo-spacebuds-pro-true-wireless-bluetooth-earbuds-adaptive-hybrid-anc-418242038")],
  },
  {
    name: "Oraimo BoomPop Pro ANC Headphones", sku: "KTH-AC-ORABOOMPRO", category: "audio", brand: "Oraimo", color: "Grey", fallback: "headphones-silver",
    short: "Over-ear wireless headphones with noise cancelling.",
    description: "Oraimo BoomPop Pro over-ear wireless headphones with hybrid noise cancellation and deep bass.",
    market: 38_300, source: "Jumia (Oraimo store): ₦38,313", photos: [J("oraimo-boompop-pro-wireless-headphones-over-ear-hybrid-noise-cancellation-grey-419096144")],
  },
  {
    name: "Oraimo Watch Nova 2 AMOLED Smart Watch", sku: "KTH-AC-ORANOVA2", category: "wearables", brand: "Oraimo", color: "Black", fallback: "watch-black",
    short: "Big AMOLED smart watch with calls and health tracking.",
    description: "Oraimo Watch Nova 2 with a 2.01-inch AMOLED screen, Bluetooth calling, heart-rate and sleep tracking.",
    market: 51_500, source: "Jumia (Oraimo store): ₦51,500", photos: [J("oraimo-watch-nova-2-2.01-amoled-screen-smart-watch-418767180")],
  },
  {
    name: "Oraimo PowerNova QF1 27000mAh Power Bank", sku: "KTH-AC-ORAQF1", category: "power", brand: "Oraimo", color: "Black", fallback: "powerbank-black",
    short: "27,000mAh: charge your phone many times over.",
    description: "Oraimo PowerNova QF1 27000mAh power bank with 22.5W fast charging and digital display.",
    market: 30_600, source: "Jumia (Oraimo store): ₦30,600", photos: [J("oraimo-powernova-qf1-power-bank-27000mah-22.5w-fast-charging-smart-digital-display-418235246")],
  },
  {
    name: "Logitech MX Master 4 Wireless Mouse", sku: "KTH-AC-MXM4", category: "keyboards-mice", brand: "Logitech", color: "Graphite", fallback: "mouse-grey",
    short: "The newest MX Master, with haptic feedback.",
    description: "Logitech MX Master 4 high-performance wireless mouse with haptic feedback, MagSpeed scrolling and multi-device use.",
    market: 216_000, source: "Jumia: MX Master 4 ₦216,000", photos: [J("logitech-logitech-mx-master-4-high-performance-wireless-mouse-with-haptic-feedback-419283600")],
  },
  {
    name: "Logitech M720 Triathlon Multi-Device Mouse", sku: "KTH-AC-M720", category: "keyboards-mice", brand: "Logitech", color: "Black", fallback: "mouse-black",
    short: "Switch between 3 devices at the touch of a button.",
    description: "Logitech M720 Triathlon wireless mouse with hyper-fast scrolling and up to 24 months battery life.",
    market: 50_000, source: "Jumia: M720 ₦50,000", photos: [J("logitech-m720-triathlon-multi-device-wireless-mouse-with-hyper-fast-scrolling-419361750")],
  },
  {
    name: "Logitech C270 HD Webcam", sku: "KTH-AC-C270", category: "accessories", brand: "Logitech", color: "Black", fallback: "monitor-flat",
    short: "Clear video calls and online classes.",
    description: "Logitech C270 720p HD webcam with built-in noise-reducing microphone. Plug and play.",
    market: 27_900, source: "Jumia: C270 ₦27,900", photos: [J("c270-hd-webcam-720p-picture-capturing-video-calls-logitech-mpg12080384")],
  },
  {
    name: "Logitech H390 USB Headset with Mic", sku: "KTH-AC-H390", category: "audio", brand: "Logitech", color: "Black", fallback: "headphones-black",
    short: "Comfortable headset for calls, classes and call centres.",
    description: "Logitech H390 USB headset with noise-cancelling microphone and in-line volume controls. Ideal for offices and schools.",
    market: 40_000, source: "Jumia: H390 ₦39,500–₦42,000", photos: [J("logitech-h390-usb-headset-with-noise-canceling-microphone-420353688")],
  },
];

export const MORE_PRODUCTS: SeedProduct[] = EXTRA.map(({ fallback, market, est, source, photos, stock, ...p }) => ({
  ...p,
  price: market,
  stock: stock ?? 5,
  images: [fallback],
}));

export const MORE_MARKET: Record<string, MarketInfo> = Object.fromEntries(
  EXTRA.map((e) => [e.sku, { market: e.market, est: e.est, source: e.source, photos: e.photos ?? [] }]),
);
