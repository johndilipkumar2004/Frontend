# Smart Attendance AI — Setup Guide

## IMPORTANT: Run these commands IN ORDER

### Step 1 — Open terminal in this folder
Right-click inside the SmartAttendanceAI2 folder → "Open in Terminal"
OR open Command Prompt and type:
```
cd C:\Users\johnd\OneDrive\Desktop\SmartAttendanceAI2
```

### Step 2 — Delete old node_modules if exists
```
rmdir /s /q node_modules
del package-lock.json
```

### Step 3 — Install packages
```
npm install --legacy-peer-deps
```
Wait 2-3 minutes for this to complete.

### Step 4 — Start the app
```
npx expo start --port 8082 --clear
```

### Step 5 — Scan QR code with Expo Go on your phone

---

## Demo Login Credentials
| Role    | ID                       | Password     |
|---------|--------------------------|--------------|
| Admin   | admin@university.edu     | admin123     |
| Faculty | anita@university.edu     | faculty123   |
| Student | 21CS045                  | student123   |
