# MIDO Player

برنامج تشغيل أغاني وفيديوهات للكمبيوتر (أوفلاين) بـ 6 ثيمات وتحديث تلقائي عبر GitHub.

## خطوات التشغيل وبناء ملف الـ `.exe`
1. حول صورة اللوجو إلى صيغة `.ico` وسمّها `icon.ico` وضعها داخل فولدر `MIDO-Player`.
2. افتح `package.json` واستبدل `YOUR_GITHUB_USERNAME` باسم حسابك على GitHub.
3. شغّل الأوامر التالية داخل الفولدر:
   ```bash
   npm install
   npm start
   ```
4. لبناء ملف `.exe` ورفعه على GitHub Releases:
   ```bash
   set GH_TOKEN=YOUR_GITHUB_TOKEN
   npm run build
   ```
