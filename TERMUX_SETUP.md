# دليل تشغيل نظام إدارة القواطر على Termux 📱

هذا الدليل يشرح كيفية تثبيت وتشغيل نظام إدارة القواطر على هاتفك الذكي باستخدام تطبيق Termux.

## المتطلبات

- **تطبيق Termux** - قم بتحميله من [F-Droid](https://f-droid.org/en/packages/com.termux/) أو [GitHub](https://github.com/termux/termux-app)
- **مساحة تخزين** - حوالي 500 ميجابايت على الأقل
- **اتصال إنترنت** - للتحميل والتثبيت

## الخطوة 1: تثبيت Termux

1. افتح متجر التطبيقات (Google Play أو F-Droid)
2. ابحث عن "Termux"
3. اضغط "تثبيت"
4. افتح التطبيق بعد التثبيت

## الخطوة 2: تحديث النظام

عند فتح Termux لأول مرة، قم بتحديث النظام:

```bash
apt update && apt upgrade -y
```

## الخطوة 3: تثبيت Node.js و npm

```bash
apt install nodejs npm -y
```

تحقق من التثبيت:

```bash
node --version
npm --version
```

## الخطوة 4: تثبيت Git

```bash
apt install git -y
```

## الخطوة 5: تثبيت Python (اختياري لكن موصى به)

```bash
apt install python -y
```

## الخطوة 6: استنساخ المشروع

```bash
cd ~
git clone https://github.com/abdulqaderalmahdly-spec/truck-management-system.git
cd truck-management-system
```

## الخطوة 7: تثبيت الاعتماديات

```bash
npm install
```

أو إذا كنت تريد استخدام pnpm (أسرع):

```bash
npm install -g pnpm
pnpm install
```

## الخطوة 8: إعداد قاعدة البيانات

```bash
npm run db:push
```

أو مع pnpm:

```bash
pnpm db:push
```

## الخطوة 9: تشغيل المشروع

```bash
npm run dev
```

أو مع pnpm:

```bash
pnpm dev
```

ستظهر رسالة مثل هذه:

```
Server running on http://localhost:3000/
```

## الخطوة 10: الوصول إلى التطبيق

### الطريقة 1: من نفس الهاتف

1. افتح متصفح الويب على هاتفك
2. اكتب في شريط العنوان: `http://localhost:3000`
3. اضغط Enter

### الطريقة 2: من جهاز كمبيوتر على نفس الشبكة

1. اكتشف عنوان IP الخاص بهاتفك في Termux:

```bash
ifconfig
```

ابحث عن السطر الذي يحتوي على `inet` (مثل: `192.168.1.100`)

2. من جهاز الكمبيوتر، افتح المتصفح واكتب:

```
http://192.168.1.100:3000
```

## الأوامر المهمة

### إيقاف التطبيق

اضغط `Ctrl + C` في Termux

### إعادة تشغيل التطبيق

```bash
npm run dev
```

### عرض السجلات

السجلات تظهر مباشرة في Termux أثناء التشغيل

### تحديث المشروع من GitHub

```bash
git pull origin main
npm install
npm run db:push
npm run dev
```

## استكشاف الأخطاء

### المشكلة: "command not found: npm"

**الحل:**

```bash
apt install nodejs npm -y
```

### المشكلة: "port 3000 already in use"

**الحل:** استخدم منفذ مختلف:

```bash
PORT=3001 npm run dev
```

### المشكلة: "database connection error"

**الحل:** تأكد من تشغيل قاعدة البيانات:

```bash
npm run db:push
```

### المشكلة: "out of memory"

**الحل:** أغلق التطبيقات الأخرى وحاول مرة أخرى

## نصائح للعمل على Termux

1. **استخدم Ctrl + C لنسخ والنقر المزدوج للصق** في Termux
2. **احفظ جلسة العمل** باستخدام `screen` أو `tmux`:

```bash
apt install screen
screen -S truck-app
npm run dev
# اضغط Ctrl + A ثم D للخروج والعودة لاحقاً
screen -r truck-app  # للعودة إلى الجلسة
```

3. **استخدم Wi-Fi** بدلاً من بيانات الهاتف للأداء الأفضل
4. **أبقِ الشاشة مضاءة** أثناء التطوير

## ميزات النظام على Termux

✅ إدارة الشاحنات والسائقين  
✅ تتبع الشحنات والصيانة  
✅ التقارير والإيرادات  
✅ سجل التدقيق الكامل  
✅ كشف حساب السائقين  

## الدعم والمساعدة

إذا واجهت مشاكل:

1. تحقق من أن جميع الاعتماديات مثبتة
2. حاول حذف مجلد `node_modules` وإعادة التثبيت:

```bash
rm -rf node_modules
npm install
```

3. تأكد من اتصالك بالإنترنت
4. جرب على جهاز كمبيوتر أولاً للتأكد من أن المشروع يعمل

## معلومات الاتصال

للمساعدة والدعم:
- **الهاتف**: 737254619
- **Facebook**: @abdulqader.mahdly

---

**ملاحظة**: قد يكون الأداء على Termux أبطأ من الكمبيوتر، لكنه كافٍ للتطوير والاختبار.
