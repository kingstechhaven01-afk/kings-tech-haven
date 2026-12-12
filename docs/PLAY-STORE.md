# Putting the app on Google Play (when sales allow the $25)

The Play Store version is the **same app**: a thin Android wrapper (a "Trusted Web Activity") around
https://kings-tech-haven.onrender.com (or your own domain later). Products, prices, orders, accounts, King Points
and notifications all come from this website, so there is nothing to rebuild and updates to the site appear in the
app instantly. Free tool: PWABuilder (by Microsoft).

> Do this **after** moving to your own domain if you plan to (e.g. kingstechhaven.com.ng). The Play app is tied to
> the address it opens; changing the address later means publishing an update.

## 1. Google Play developer account (one-time $25)
1. Go to play.google.com/console, sign in with the business Google account, pay $25, verify identity
   (ID + phone). Choose **Organization** if you have CAC registration (no tester rule), otherwise **Personal**.
2. **Personal accounts created after Nov 2023**: before going public you must run a *closed test* with at least
   12 testers who keep the app installed for 14 days in a row. Plan this early (family, staff, loyal customers).

## 2. Make the Android package (free, about 10 minutes)
1. Open https://www.pwabuilder.com, enter the store address, click **Start**. It should score the manifest and
   service worker green (both are already in place).
2. Click **Package for stores → Android → Generate**. Settings:
   - Package ID: `com.kingstechhaven.app` (cannot be changed later)
   - App name: King's Tech Haven · Short name: King's Tech
   - Signing key: **Create new**. Download the zip and keep `signing.keystore` + the passwords **safe and backed up**.
     Losing them means you can never update the app.
   - Notifications: enable "Notification delegation" (so pushes show as the app's notifications).
3. The zip contains `app-release-bundle.aab` (upload to Play) and `assetlinks.json`.

## 3. Prove the website and app belong together
In Play Console → your app → **Test and release → App integrity → App signing**, copy the
**SHA-256 certificate fingerprint**. On Render → Environment, add:
```
ANDROID_PACKAGE_NAME=com.kingstechhaven.app
ANDROID_SHA256_FINGERPRINTS=AA:BB:...   (Play's app-signing key; add the upload key too, comma separated)
```
Save and redeploy. Check https://kings-tech-haven.onrender.com/.well-known/assetlinks.json shows them.
If this is wrong the app still works but shows a browser address bar at the top.

## 4. Store listing
- Icon 512×512: `public/brand/icon-512.png`. Feature graphic 1024×500 (make in Canva).
- Phone screenshots: `public/app/screen-*.jpg` or new ones from your phone.
- Privacy policy URL: https://kings-tech-haven.onrender.com/privacy
- Category: Shopping. Content rating questionnaire: no violence, etc. Data safety: account info, purchase history,
  approximate location none, payments handled by Paystack/Flutterwave.
- Upload the `.aab` to **Closed testing**, add 12+ testers' Gmail addresses, wait 14 days, then apply for Production.

## Apple App Store (later, $99/year)
Apple often rejects apps that are "just a website" (guideline 4.2). Until then, iPhone customers install from Safari
(Share → Add to Home Screen) and get notifications. When ready: wrap with PWABuilder's iOS package or Capacitor and add
native touches (Apple Pay, native push, offline catalogue) before submitting.
