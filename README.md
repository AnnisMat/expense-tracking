# โปรแกรมบันทึกค่าใช้จ่าย (Expense Tracker)

โปรแกรมบันทึกและจัดการค่าใช้จ่ายส่วนบุคคล พร้อมระบบฐานข้อมูลและการสร้างรายงาน

## ✨ คุณสมบัติหลัก

### 📊 Dashboard & Analytics
- แสดงสรุปข้อมูลค่าใช้จ่ายแบบเรียลไทม์
- กราฟแสดงแนวโน้มค่าใช้จ่ายรายเดือน
- แผนภูมิวงกลมแสดงสัดส่วนการใช้จ่ายตามหมวดหมู่
- สถิติและตัวเลขสำคัญ

### 💾 ระบบฐานข้อมูล
- **IndexedDB**: ฐานข้อมูลหลักในเบราว์เซอร์
- **localStorage**: ระบบสำรองเมื่อไม่สามารถใช้ฐานข้อมูลได้
- การบันทึกอัตโนมัติ
- ระบบสำรองข้อมูล (Backup & Restore)

### 🔍 การกรองและจัดเรียงข้อมูล
- กรองตามหมวดหมู่
- กรองตามช่วงเวลา (วันที่เริ่มต้น - สิ้นสุด)
- จัดเรียงตาม: วันที่, จำนวนเงิน, หมวดหมู่
- เรียงลำดับ: มากไปน้อย หรือ น้อยไปมาก

### 📱 การใช้งาน
- เพิ่ม/แก้ไข/ลบรายการค่าใช้จ่าย
- จัดหมวดหมู่ตามประเภทการใช้จ่าย
- ส่งออกข้อมูลเป็นไฟล์ JSON
- นำเข้าข้อมูลจากไฟล์

## 📁 โครงสร้างไฟล์

```
expense-tracker/
├── index.html              # หน้าหลักของโปรแกรม
├── styles.css              # ไฟล์ CSS สำหรับแต่งหน้า
├── database-manager.js     # จัดการฐานข้อมูล IndexedDB
├── expense-data.js         # จัดการข้อมูลค่าใช้จ่าย
├── expense-manager.js      # ฟังก์ชันหลักของโปรแกรม
├── chart-manager.js        # จัดการกราฟและแผนภูมิ
├── app.js                  # ไฟล์หลักเชื่อมต่อทุกส่วน
└── README.md              # คู่มือการใช้งาน
```

## 🚀 การติดตั้งและใช้งาน

### ความต้องการของระบบ
- เบราว์เซอร์ที่รองรับ IndexedDB (Chrome, Firefox, Safari, Edge)
- JavaScript เปิดใช้งาน
- พื้นที่เก็บข้อมูลในเบราว์เซอร์

### วิธีติดตั้ง

1. **ดาวน์โหลดไฟล์**
   ```bash
   # ดาวน์โหลดไฟล์ทั้งหมดมาไว้ในโฟลเดอร์เดียวกัน
   ```

2. **เปิดไฟล์**
   - เปิดไฟล์ `index.html` ในเบราว์เซอร์
   - หรือใช้ Web Server สำหรับการพัฒนา:
   ```bash
   # ใช้ Python
   python -m http.server 8000
   
   # ใช้ Node.js
   npx http-server
   
   # ใช้ Live Server (VS Code Extension)
   ```

3. **ใช้งาน**
   - โปรแกรมจะเริ่มต้นอัตโนมัติ
   - ข้อมูลตัวอย่างจะถูกสร้างขึ้นในครั้งแรก

## 🎯 วิธีใช้งาน

### การเพิ่มค่าใช้จ่าย
1. คลิกแท็บ "เพิ่มรายจ่าย"
2. กรอกข้อมูล:
   - จำนวนเงิน
   - หมวดหมู่
   - รายละเอียด
   - วันที่
3. คลิก "เพิ่มค่าใช้จ่าย"

### การดู Dashboard
1. คลิกแท็บ "Dashboard"
2. ดูสรุปข้อมูลในการ์ดต่างๆ
3. ดูกราฟแนวโน้มและสัดส่วน

### การกรองข้อมูล
1. คลิกแท็บ "รายการค่าใช้จ่าย"
2. ใช้ตัวกรองด้านบน:
   - เลือกหมวดหมู่
   - กำหนดช่วงวันที่
   - เลือกการจัดเรียง

### การสำรองข้อมูล
```javascript
// สร้างสำรองข้อมูล
await window.expenseData.createBackup();

// ส่งออกข้อมูล
window.expenseApp.exportAppData();
```

## ⌨️ Keyboard Shortcuts

- `Ctrl+1`: ไปยัง Dashboard
- `Ctrl+2`: ไปยังหน้าเพิ่มรายจ่าย
- `Ctrl+3`: ไปยังรายการค่าใช้จ่าย
- `Ctrl+S`: บันทึกข้อมูล
- `Ctrl+E`: ส่งออกข้อมูล
- `ESC`: ล้างตัวกรอง (ในหน้ารายการ)

## 🗄️ ระบบฐานข้อมูล

### IndexedDB Tables

#### 1. expenses
```javascript
{
  id: number,           // รหัสอ้างอิง
  amount: number,       // จำนวนเงิน
  category: string,     // หมวดหมู่
  description: string,  // รายละเอียด
  date: string,        // วันที่ (YYYY-MM-DD)
  createdAt: string,   // วันที่สร้าง (ISO)
  updatedAt: string    // วันที่แก้ไขล่าสุด (ISO)
}
```

#### 2. categories
```javascript
{
  id: number,          // รหัสอ้างอิง
  name: string,        // ชื่อหมวดหมู่
  icon: string,        // ไอคอน
  color: string,       // สี
  isActive: boolean,   // สถานะใช้งาน
  createdAt: string    // วันที่สร้าง
}
```

#### 3. settings
```javascript
{
  key: string,         // คีย์ของการตั้งค่า
  value: any,          // ค่าของการตั้งค่า
  updatedAt: string    // วันที่แก้ไขล่าสุด
}
```

#### 4. backups
```javascript
{
  id: number,          // รหัสอ้างอิง
  expenses: array,     // ข้อมูลค่าใช้จ่าย
  categories: array,   // ข้อมูลหมวดหมู่
  settings: object,    // การตั้งค่า
  createdAt: string,   // วันที่สร้าง
  version: string      // เวอร์ชัน
}
```

### การใช้งาน Database API

```javascript
// เพิ่มค่าใช้จ่าย
await window.databaseManager.addExpense({
  amount: 500,
  category: 'อาหาร',
  description: 'ข้าวเที่ยง',
  date: '2024-08-18'
});

// ดึงข้อมูลทั้งหมด
const expenses = await window.databaseManager.getAllExpenses();

// ค้นหาตามช่วงวันที่
const expensesInRange = await window.databaseManager.getExpensesByDateRange(
  '2024-08-01', 
  '2024-08-31'
);

// ค้นหาตามหมวดหมู่
const foodExpenses = await window.databaseManager.getExpensesByCategory('อาหาร');
```

## 🛠️ การแก้ไขและปรับแต่ง

### เพิ่มหมวดหมู่ใหม่
```javascript
await window.databaseManager.addCategory({
  name: 'หมวดหมู่ใหม่',
  icon: 'star',
  color: '#ff6b6b',
  isActive: true
});
```

### ปรับแต่งสี Theme
แก้ไขไฟล์ `styles.css`:
```css
:root {
  --primary-color: #3b82f6;
  --secondary-color: #10b981;
  --danger-color: #ef4444;
  --warning-color: #f59e0b;
}
```

### เพิ่มฟังก์ชันใหม่
1. สร้างฟังก์ชันใน `expense-manager.js`
2. เพิ่ม UI ใน `index.html`
3. เพิ่ม CSS ใน `styles.css`
4. เพิ่ม Event Listener ใน `app.js`

## 🐛 Debug และ Troubleshooting

### Debug Console Commands
```javascript
// ดูข้อมูลระบบ
window.debugApp.getInfo()

// รีเซ็ตโปรแกรม
window.debugApp.reset()

// ส่งออกข้อมูล
window.debugApp.export()

// สร้าง Backup
window.debugApp.backup()

// ล้างฐานข้อมูล
window.debugApp.clearDB()
```

### ปัญหาที่พบบ่อย

#### 1. ไม่สามารถบันทึกข้อมูลได้
- ตรวจสอบว่า JavaScript เปิดใช้งาน
- ตรวจสอบ Console สำหรับ Error Messages
- ลองรีเฟรชหน้าเว็บ

#### 2. กราฟไม่แสดง
- ตรวจสอบว่า Chart.js โหลดสำเร็จ
- ตรวจสอบข้อมูลในฐานข้อมูล
- ตรวจสอบ Console Errors

#### 3. ข้อมูลหายหลังปิดเบราว์เซอร์
- ตรวจสอบว่าใช้โหมด Incognito หรือไม่
- ตรวจสอบการตั้งค่าความเป็นส่วนตัวของเบราว์เซอร์
- ลองสร้าง Backup ก่อนปิดเบราว์เซอร์

## 📊 Performance & Storage

### การจัดการหน่วยความจำ
- ข้อมูลถูกเก็บใน IndexedDB (ไม่มีขีดจำกัด)
- Auto-backup ทุก 24 ชั่วโมง
- ไฟล์ backup จะถูกลบอัตโนมัติหลังจาก 30 วัน

### ข้อมูลที่แนะนำ
- รายจ่าย: ไม่จำกัด
- หมวดหมู่: สูงสุด 50 หมวด
- Backup: เก็บ 10 ไฟล์ล่าสุด

## 🔒 ความปลอดภัย

- ข้อมูลเก็บในเครื่องผู้ใช้เท่านั้น
- ไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์ภายนอก
- รองรับการใช้งานแบบออฟไลน์

## 🆕 การอัปเดต

### Version 1.0.0
- ระบบฐานข้อมูล IndexedDB
- Dashboard และ Analytics
- ระบบ Backup & Restore
- การกรองและจัดเรียงข้อมูล
- Responsive Design

## 📞 การสนับสนุน

หากพบปัญหาหรือต้องการความช่วยเหลือ:
1. ตรวจสอบ Console ในเบราว์เซอร์
2. ลอง Debug Commands
3. รีเฟรชหน้าเว็บ
4. รีเซ็ตโปรแกรม (จะลบข้อมูลทั้งหมด)

---

**หมายเหตุ**: โปรแกรมนี้พัฒนาสำหรับการใช้งานส่วนบุคคล ข้อมูลจะถูกเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น