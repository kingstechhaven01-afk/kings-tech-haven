/**
 * MARKET PRICES + REAL PRODUCT PHOTOS (catalogue update of 9 December 2026)
 *
 * market  = what the item sells for in Nigeria right now (Naira), from Jumia, Slot, Konga, Jiji,
 *           Chert, price guides (NaijaTechGuide, Finelib, Marketplace.ng, TheCondia) and Computer
 *           Village averages. `est: true` means no clear listing was found and the figure is an
 *           estimate: confirm it with your supplier before quoting.
 * photos  = official manufacturer product photos (or GSMArena product renders for phones, tablets
 *           and watches), tried in order. On the live site each link is checked once during the
 *           catalogue update; the first one that loads is used, otherwise the drawing stays.
 *
 * Our selling price and the hidden lowest price are worked out from `market` by ./pricing-rules.ts.
 * When you update prices here, also bump CATALOG_VERSION so the live site applies them.
 */
import { MORE_MARKET } from "./more-products";

export const CATALOG_VERSION = "2026-12-19-master-catalogue-v3-photo-cleanup";

export type MarketInfo = { market: number; est?: boolean; source: string; photos: string[] };

const apple = (name: string) =>
  `https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/${name}?wid=1000&hei=1000&fmt=jpeg&qlt=90`;
const gsm = (slug: string) => `https://fdn2.gsmarena.com/vv/bigpic/${slug}.jpg`;
const psref = (path: string) => `https://psref.lenovo.com/syspool/Sys/Image/${path}`;
const J = (path: string) => `page:https://www.jumia.com.ng/${path}.html`;
const wiki = (file: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${file}`;

export const MARKET: Record<string, MarketInfo> = {
  // ───────────── Laptops ─────────────
  "KTH-LP-MBA13-M3": {
    market: 1_850_000, est: true, source: "Jumia: M2 13\" ₦1.55M, M3 15\" ₦2.58M, M4 13\" ₦2.6M (Dec 2026)",
    photos: [apple("mba13-midnight-select-202402"), apple("macbook-air-midnight-select-20220606")],
  },
  "KTH-LP-MBP14-M4P": {
    market: 3_450_000, source: "Jumia: MacBook Pro 14\" M5 16GB/512GB ₦3,450,000",
    photos: [apple("mbp14-spaceblack-select-202410"), apple("mbp14-m5-spaceblack-select-202510"), apple("mbp14-spacegray-select-202310")],
  },
  "KTH-LP-HP840G8": {
    market: 600_000, source: "Jumia: EliteBook 840 G8 i5 16GB/512GB ₦599,000–₦615,000",
    photos: [J("hp-elitebook-840-g8-touchscreen-intel-core-i5-16gb-ram512ssd-win-11-pro-258710436"), wiki("HP_EliteBook_840_G8.jpg")],
  },
  "KTH-LP-DL5420": {
    market: 450_000, source: "Jumia: Latitude 5420 i5 ₦433,000–₦510,000",
    photos: [
      "https://i.dell.com/is/image/DellContent//content/dam/ss2/product-images/dell-client-products/notebooks/latitude-notebooks/14-5420/media-gallery-r/laptop_latitude_14_5420_gallery_3.psd?fmt=png-alpha&pscan=auto&scl=1&hei=402&wid=569&qlt=100,1&resMode=sharp2&size=569,402&chrss=full",
    ],
  },
  "KTH-LP-X1C11": {
    market: 1_640_000, source: "Chert: X1 Carbon G11 i7 ₦1,637,408",
    photos: [psref("ThinkPad/ThinkPad_X1_Carbon_Gen_11/ThinkPad_X1_Carbon_Gen_11_CT1_01.png"), J("lenovo-thinkpad-x1-carbon-gen-11-intel-core-i7-512gb-ssd32gb-ram14-touch-backlit-fp-win-11-pro-351412786")],
  },
  "KTH-LP-HPPAV15": {
    market: 1_150_000, source: "NaijaTechGuide Pavilion 15 ₦1.105M–₦1.62M; Jumia HP 15 i7 ₦1.19M",
    photos: [J("hp-pavilion-15-laptop-15.6-intel-core-i5-1335u-8gb512gb-ssd-2gb-nvidia-geforce-mx550-graphics-windows-11-420402069")],
  },
  "KTH-LP-ZB14": {
    market: 1_450_000, est: true, source: "Chert/Slot list Zenbook 14 OLED (call for price); similar Core Ultra 7 laptops ₦1.3M–₦1.6M",
    photos: ["https://dlcdnwebimgs.asus.com/gain/caf912a5-5bc2-4a81-ac8f-6339e488f549/w800", "https://dlcdnwebimgs.asus.com/gain/be67987f-28c5-40d9-aaa6-d14c3ef73839/"],
  },
  "KTH-LP-IPS3": {
    market: 520_000, est: true, source: "Jumia/Slot: IdeaPad Slim 3 / IdeaPad 15 i3 8GB/256GB ₦480k–₦560k",
    photos: [psref("IdeaPad/IdeaPad_Slim_3_15IRU8/IdeaPad_Slim_3_15IRU8_CT1_01.png"), psref("IdeaPad/IdeaPad_Slim_3_15IAH8/IdeaPad_Slim_3_15IAH8_CT1_01.png")],
  },
  "KTH-LP-SURF7": {
    market: 2_100_000, est: true, source: "Estimate from US price + import costs; few Nigerian listings",
    photos: ["https://images.ctfassets.net/jy9s7k22hbg4/6uA1y7WPAa2rr12F4697iR/ca166d32700be667d4d0ad9743095254/Surface_Laptop_300_Screen_Sizes_13_Platinum__3_.jpg"],
  },
  // ───────────── Phones ─────────────
  "KTH-PH-IP16PM-256": {
    market: 1_950_000, source: "Marketplace.ng: new (official) ₦1.92M–₦2.1M; grey import from ₦1.3M",
    photos: [gsm("apple-iphone-16-pro-max"), apple("iphone-16-pro-max-finish-select-202409-6-9inch-deserttitanium")],
  },
  "KTH-PH-IP15-128": {
    market: 1_050_000, est: true, source: "Estimate: new iPhone 15 128GB ₦0.95M–₦1.15M in Lagos/Benin stores",
    photos: [gsm("apple-iphone-15"), apple("iphone-15-finish-select-202309-6-1inch-blue")],
  },
  "KTH-PH-S25U-256": {
    market: 1_450_000, source: "NaijaTechGuide ₦1,499,000; Nairametrics ₦1.4M",
    photos: [gsm("samsung-galaxy-s25-ultra-sm-s938"), gsm("samsung-galaxy-s25-ultra")],
  },
  "KTH-PH-A56": {
    market: 520_000, source: "NaijaTechGuide: Galaxy A56 ₦520,000",
    photos: [gsm("samsung-galaxy-a56"), gsm("samsung-galaxy-a56-5g")],
  },
  "KTH-PH-ZFOLD6": {
    market: 1_900_000, est: true, source: "NaijaTechGuide lists Z Fold6 ₦1.98M (Fold7 now ₦1.95M–₦2.29M)",
    photos: [gsm("samsung-galaxy-z-fold6"), gsm("samsung-galaxy-z-fold6-5g")],
  },
  "KTH-PH-PX9P": {
    market: 1_050_000, est: true, source: "Estimate: Pixel 9 Pro UK-used/new grey import ₦0.95M–₦1.2M",
    photos: [J("google-pixel-9-pro-128gb-12gb-ram-dual-sim-physical-esim-obsidian-black-381864240"), gsm("google-pixel-9-pro"), gsm("google-pixel9-pro")],
  },
  "KTH-PH-CAMON40P": {
    market: 360_000, source: "TheCondia: Camon 40 Pro ₦360,000",
    photos: [gsm("tecno-camon-40-pro"), gsm("tecno-camon-40-pro-4g")],
  },
  "KTH-PH-NOTE50P": {
    market: 370_000, source: "TheCondia: Note 50 Pro ₦370,000",
    photos: [gsm("infinix-note-50-pro"), gsm("infinix-note-50-pro-4g")],
  },
  "KTH-PH-RN14P": {
    market: 350_000, est: true, source: "Estimate: Redmi Note 14 Pro 8/256 ₦320k–₦380k",
    photos: [gsm("xiaomi-redmi-note-14-pro-4g"), gsm("xiaomi-redmi-note-14-pro-5g"), gsm("xiaomi-redmi-note-14-pro")],
  },
  // ───────────── Tablets ─────────────
  "KTH-TB-IPADAIR-M2": {
    market: 1_050_000, est: true, source: "Jumia: iPad Air 11\" M4 ₦1.335M; M2 stock now ₦0.95M–₦1.1M",
    photos: [gsm("apple-ipad-air-11-2024"), apple("ipad-air-11-select-wifi-spacegray-202405")],
  },
  "KTH-TB-IPAD10": {
    market: 700_000, source: "Jumia: iPad 10th Gen 64GB Wi-Fi ₦700,000",
    photos: [gsm("apple-ipad-2022"), apple("ipad-10th-gen-finish-select-202212-blue-wifi")],
  },
  "KTH-TB-TABS10FE": {
    market: 620_000, est: true, source: "Estimate: Tab S10 FE 8/128 ₦580k–₦680k",
    photos: [gsm("samsung-galaxy-tab-s10-fe"), gsm("samsung-galaxy-tab-s10-fe-5g")],
  },
  "KTH-TB-TABP12": {
    market: 450_000, est: true, source: "Estimate: Lenovo Tab P12 8/128 ₦420k–₦500k",
    photos: [gsm("lenovo-tab-p12"), psref("Lenovo_Tablets/Lenovo_Tab_P12/Lenovo_Tab_P12_CT1_01.png")],
  },
  // ───────────── Gaming ─────────────
  "KTH-GM-ROGG16": {
    market: 2_600_000, est: true, source: "Chert/Jumia: Strix G16 RTX 4060–5070 ₦2.2M–₦3.2M",
    photos: ["https://dlcdnwebimgs.asus.com/files/media/E16CF64B-339C-4BE7-A03A-C49389ABCF43/v1/img/kv/pd-front.png", "https://dlcdnwebimgs.asus.com/gain/C0280928-8FA3-4166-8F3F-FDEB3FBF0CDF"],
  },
  "KTH-GM-VICTUS15": {
    market: 1_200_000, source: "NaijaTechGuide: Victus 15 ₦1.199M–₦1.29M",
    photos: [J("hp-victus-15-fa2013dx-gaming-laptop-13th-gen-i5-13420h-16gb-512gb-ssd-nvidia-geforce-rtx-3050-6gb-15.6-fhd-415907032")],
  },
  "KTH-GM-PC-R7-4070S": {
    market: 2_300_000, est: true, source: "Parts cost estimate (Ryzen 7, RTX 4070 Super, 32GB, 2TB) + build",
    photos: [J("msi-gaming-desktop-pc-codex-r2-c13nvl7-487us-418739476"), "jumia:gaming pc rtx 4070", "jumia:gaming desktop rtx"],
  },
  "KTH-GM-PC-I5-4060": {
    market: 1_350_000, est: true, source: "Parts cost estimate (Core i5, RTX 4060, 16GB, 1TB) + build",
    photos: [J("msi-aegis-gaming-desktop-420247089"), "jumia:gaming pc rtx 4060", "jumia:gaming desktop rtx"],
  },
  "KTH-GM-ODYG5": {
    market: 420_000, est: true, source: "Estimate: Odyssey G5 27\" ₦380k–₦460k",
    photos: [J("samsung-lc27g55tqwmxue-27-inches-odyssey-g5-144hz-curved-monitor-72138488"), wiki("Samsung_Odyssey_G5.jpg")],
  },
  "KTH-GM-PS5S": {
    market: 1_150_000, source: "Jumia: PS5 Slim 1TB ₦1,104,000–₦1,299,000",
    photos: [J("sony-playstation-5-slim-disc-ps5-slim-console-1tb-419538311"), J("sony-playstation-5-slim-ps5-slim-console-367752378")],
  },
  "KTH-GM-DUALSENSE": {
    market: 105_000, est: true, source: "Estimate: DualSense ₦95k–₦115k",
    photos: ["https://gmedia.playstation.com/is/image/SIEPDC/dualsense-controller-product-thumbnail-01-en-14sep21"],
  },
  "KTH-GM-XBOXCTRL": {
    market: 95_000, est: true, source: "Estimate: Xbox Wireless Controller ₦85k–₦105k",
    photos: ["https://cms-assets.xboxservices.com/assets/62/96/62965c6a-429c-47b1-b901-ff69a6081d43.jpg?n=Xbox-Wireless-Controller_Image-Hero-768_Black_1920x831_03.jpg"],
  },
  // ───────────── Accessories ─────────────
  "KTH-AC-WH1000XM5": {
    market: 480_000, source: "Jumia: Sony WH-1000XM5 ₦425,000–₦550,000",
    photos: ["https://ng.jumia.is/unsafe/fit-in/680x680/filters:fill(white)/product/47/5796331/1.jpg?2551", J("sony-wh-1000xm5-wireless-noise-canceling-headphones-black-133697574")],
  },
  "KTH-AC-AIRPODSPRO2": {
    market: 330_000, est: true, source: "Estimate: AirPods Pro 2 USB-C genuine ₦300k–₦360k",
    photos: [apple("MTJV3"), apple("MQD83")],
  },
  "KTH-AC-ORAIMOFP4": { market: 45_000, est: true, source: "Estimate: Oraimo FreePods 4 ₦40k–₦50k", photos: [J("oraimo-freepods-4-active-noise-cancellation-earbuds-227147793"), ] },
  "KTH-AC-JBLCHARGE5": {
    market: 210_000, source: "Jumia: JBL Charge 5 ₦200,000–₦219,000",
    photos: [J("jbl-charge-5-portable-bluetooth-speaker-black-400304909")],
  },
  "KTH-AC-AWS10": {
    market: 600_000, est: true, source: "Estimate: Apple Watch S10 GPS 42mm ₦560k–₦650k",
    photos: [J("apple-watch-series-10-with-sport-band-gps-42mm-rose-gold-388434920"), gsm("apple-watch-series10-aluminum"), gsm("apple-watch-series-10-aluminum")],
  },
  "KTH-AC-GW7": {
    market: 380_000, est: true, source: "Estimate: Galaxy Watch7 44mm ₦350k–₦420k",
    photos: [gsm("samsung-galaxy-watch7"), gsm("samsung-galaxy-watch7-44mm")],
  },
  "KTH-AC-MXM3S": {
    market: 145_000, source: "Jumia (Logitech store): MX Master 3S ₦145,000",
    photos: ["https://resource.logitech.com/w_800,h_686,ar_7:6,c_pad,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/logitech/en/products/mice/mx-master-3s/2025-update/mx-master-3s-bluetooth-edition-top-view-black-new-1.png", J("logitech-logitech-mx-master-3s-advanced-wireless-mouse-bluetooth-edition-63958280")],
  },
  "KTH-AC-GPROX2": {
    market: 230_000, est: true, source: "Estimate: G Pro X Superlight 2 ₦210k–₦250k",
    photos: ["https://resource.logitechg.com/w_800,h_686,ar_7:6,c_pad,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/gaming/en/products/pro-x-superlight-2/new-gallery-assets-2025/pro-x-superlight-2-mice-top-angle-black-gallery-1.png"],
  },
  "KTH-AC-K552": { market: 50_000, est: true, source: "Estimate: Redragon K552 ₦45k–₦55k", photos: ["page:https://redragonshop.com/products/redragon-kumara-k552", wiki("Redragon_K552.jpg")] },
  "KTH-AC-MXKEYSS": {
    market: 170_000, est: true, source: "Estimate: MX Keys S ₦155k–₦185k",
    photos: ["https://resource.logitech.com/c_fill,q_auto,f_auto,dpr_1.0/d_transparent.gif/content/dam/logitech/en/products/keyboards/mx-keys-s/migration-assets-for-delorean-2025/gallery/mx-keys-s-top-view-graphite-us.png"],
  },
  "KTH-AC-ORAPB20K": { market: 30_000, est: true, source: "Estimate: Oraimo 20000mAh ₦25k–₦35k", photos: [J("oraimo-traveller-2-byte-20000mah-exclusive-smart-power-85803062"), ] },
  "KTH-AC-ANKER65": {
    market: 55_000, est: true, source: "Estimate: Anker 715 Nano II 65W ₦50k–₦60k",
    photos: ["https://cdn.shopify.com/s/files/1/0493/9834/9974/products/A2663111-Anker_715_Charger_Nano_II_65W.png?v=1767756360"],
  },
  "KTH-AC-T7-1TB": { market: 190_000, est: true, source: "Estimate: Samsung T7 1TB ₦170k–₦210k", photos: [J("samsung-t7-touch-type-c-usb-3.2-1tb-portable-ssd-up-to-108232795"), wiki("Samsung_T7_Portable_SSD.jpg")] },
  "KTH-AC-SDEXT-2TB": { market: 320_000, est: true, source: "Estimate: SanDisk Extreme 2TB ₦290k–₦350k", photos: [J("sandisk-2tb-extreme-portable-ssd-1050mbs-230374321"), ] },
  "KTH-AC-AX55": {
    market: 120_000, est: true, source: "Estimate: Archer AX55 ₦105k–₦135k",
    photos: ["https://static.tp-link.com/upload/image-line/Overview_Archer_AX55_01_large_20210816012555f.jpg"],
  },
  "KTH-AC-U2724D": {
    market: 800_000, est: true, source: "Estimate: UltraSharp 27 4K USB-C (U2723QE) ₦750k–₦900k",
    photos: [
      "https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/peripherals/monitors/u-series/u2723qe/media-gallery/monitor-u2723qe-gallery-3.psd?fmt=png-alpha&pscan=auto&scl=1&hei=804&wid=872&qlt=100,1&resMode=sharp2&size=872,804&chrss=full",
    ],
  },
};

/** Web addresses product photos may come from (also listed in next.config.ts images.remotePatterns). */
export const PHOTO_HOSTS = [
  "store.storeimages.cdn-apple.com",
  "fdn2.gsmarena.com",
  "psref.lenovo.com",
  "upload.wikimedia.org",
  "dlcdnwebimgs.asus.com",
  "images.ctfassets.net",
  "i.dell.com",
  "gmedia.playstation.com",
  "cms-assets.xboxservices.com",
  "resource.logitech.com",
  "resource.logitechg.com",
  "cdn.shopify.com",
  "static.tp-link.com",
  "ng.jumia.is",
];

// Selling prices transcribed from exact model/specification matches in the KTH MASTER PRICE LIST sheet.
// These are KTH listed prices, not supplier costs. The master workbook remains the source of truth.
export const MASTER_CATALOG_PRICES: Record<string, { sellingPrice: number; source: string; quotedAt: string }> = {
  "KTH-LP-DL5420": { sellingPrice: 420_000, quotedAt: "2026-11-09", source: "KTH Master Price List: Dell Latitude 5420, non-touchscreen, Core i5-1135G7 11th Gen, 8GB RAM, 256GB SSD. Listed price ₦420,000." },
  "KTH-LP-DL5510": { sellingPrice: 370_000, quotedAt: "2026-12-14", source: "KTH Master Price List: Dell Latitude 5510, non-touchscreen, Core i5-10310U 10th Gen, 8GB RAM, 256GB SSD. Listed price ₦370,000." },
  "KTH-LP-HPX3601030G8": { sellingPrice: 700_000, quotedAt: "2026-04-29", source: "KTH Master Price List: HP EliteBook x360 1030 G8, touchscreen, Core i7-1185G7 11th Gen, 16GB RAM, 512GB SSD. Listed price ₦700,000." },
  "KTH-LP-T14S": { sellingPrice: 420_000, quotedAt: "2026-06-19", source: "KTH Master Price List: Lenovo ThinkPad T14s Gen 1, non-touchscreen, Core i5-10210U 10th Gen, 8GB RAM, 256GB SSD. Listed price ₦420,000." },
  "KTH-LP-MBA-M1-UK": { sellingPrice: 840_000, quotedAt: "2025-03-26", source: "KTH Master Price List: Apple MacBook Air M1, 8GB RAM, 256GB SSD. Listed price ₦840,000." },
};
// Confirmed selling prices from the latest KTH master price workbook.
// Only exact model/specification matches with recent supplier quotes belong here.
// Missing or stale quotes are shown as price-on-request, never as demo estimates.
export const SUPPLIER_SELLING_PRICES: Record<string, { sellingPrice: number; supplierPrice: number; floorPrice: number; source: string; quotedAt: string }> = {
  "KTH-LP-DL5510": {
    supplierPrice: 250_000,
    sellingPrice: 370_000,
    floorPrice: 320_000,
    quotedAt: "2026-12-14",
    source: "DORZINETECH WhatsApp quote, 14 Dec 2026: Dell Latitude 5510, Core i5-10310U 10th Gen, 8GB RAM, 256GB SSD, 15-inch FHD. Supplier ₦250,000 + ₦120,000 KTH markup.",
  },
};

// The catalogue expansion lives in ./more-products.ts.
Object.assign(MARKET, MORE_MARKET);
