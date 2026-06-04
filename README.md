# 🔴 Pinterest Downloader

موقع لتحميل الصور والفيديوهات من Pinterest — مبني بـ Node.js + Express.

---

## 🚀 رفع على Render (مجاناً) — خطوة بخطوة

### 1. حمّل المشروع
فك ضغط الملف الذي حمّلته.

### 2. ارفعه على GitHub
1. روح [github.com](https://github.com) وسجّل دخول
2. اضغط **New repository** → اسمه `pinterest-downloader`
3. فتح Terminal/CMD جوه فولدر المشروع وشغّل:
```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/اسمك/pinterest-downloader.git
git push -u origin main
```

### 3. ارفعه على Render
1. روح [render.com](https://render.com) وسجّل بـ GitHub
2. اضغط **New +** → **Web Service**
3. اختار الـ repo اللي رفعته
4. الإعدادات التلقائية صح — اضغط **Deploy**
5. بعد دقيقتين هيديك رابط زي: `https://pinterest-downloader-xxxx.onrender.com`

**خلاص! 🎉**

---

## 💻 تشغيل محلي على جهازك

```bash
# تثبيت المكتبات
npm install

# تشغيل السيرفر
npm start

# افتح المتصفح على
http://localhost:3000
```

---

## 📁 هيكل المشروع

```
pinterest-downloader/
├── server.js          # السيرفر الرئيسي
├── package.json       # المكتبات
├── render.yaml        # إعدادات Render
└── public/
    └── index.html     # الواجهة
```

---

## ⚙️ كيف يعمل

1. المستخدم يلصق رابط Pinterest (pin.it أو pinterest.com/pin/)
2. السيرفر يحل الرابط المختصر ويفتح صفحة Pinterest
3. يستخرج روابط الصور والفيديوهات مباشرة
4. المتصفح يحمّل الملف عبر السيرفر (بدون مشاكل CORS)

---

## 🛠 المكتبات المستخدمة

- **express** — السيرفر
- **axios** — طلبات HTTP
- **cors** — حل مشكلة CORS
