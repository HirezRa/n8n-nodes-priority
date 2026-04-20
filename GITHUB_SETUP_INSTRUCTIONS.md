# הוראות יצירת Repository ב-GitHub

## ⚠️ חשוב: צריך ליצור את ה-Repository קודם!

הקוד מוכן, אבל צריך ליצור את ה-Repository ב-GitHub לפני שנוכל לדחוף את הקוד.

## שלב 1: יצירת Repository ב-GitHub

### 1. היכנס לחשבון GitHub שלך:
- לך ל: https://github.com/HirezRa
- לחץ על "New repository" (כפתור ירוק) או "+" → "New repository"

### 2. מלא את הפרטים:
- **Repository name**: `n8n-nodes-priority`
- **Description**: `n8n community node for Priority ERP systems integration via REST API (OData v4.0)`
- **Visibility**: ✅ Public
- **Initialize with README**: ❌ (לא לסמן - יש לנו כבר README)
- **Add .gitignore**: ❌ (לא לסמן - יש לנו כבר .gitignore)
- **Choose a license**: MIT License

### 3. לחץ על "Create repository"

## שלב 2: העלאת הקוד

לאחר יצירת ה-Repository, הרץ את הפקודות הבאות:

```bash
# בתיקיית הפרויקט
cd n8n-nodes-erez

# דחוף את הקוד ל-GitHub
git push -u origin master
```

## שלב 3: יצירת Release

### 1. היכנס ל-Repository ב-GitHub:
- לך ל: https://github.com/HirezRa/n8n-nodes-priority

### 2. יצירת Release:
- לחץ על "Releases" (בצד ימין)
- לחץ על "Create a new release"
- מלא את הפרטים:
  - **Tag version**: `v0.3.5`
  - **Release title**: `Priority Community Node v0.3.5`
  - **Description**: העתק את התוכן מ-CHANGELOG.md

### 3. לחץ על "Publish release"

## שלב 4: בדיקת הקישורים

לאחר יצירת ה-Repository, הקישורים הבאים יעבדו:

- **Repository**: https://github.com/HirezRa/n8n-nodes-priority
- **npm Package**: https://www.npmjs.com/package/n8n-nodes-priority
- **README**: https://github.com/HirezRa/n8n-nodes-priority#readme

## שלב 5: הגדרת GitHub Pages (אופציונלי)

### 1. היכנס ל-Settings:
- לך ל-Repository ב-GitHub
- לחץ על "Settings" (בתפריט העליון)

### 2. הגדרת Pages:
- גלול למטה ל-"Pages" (בסיידבר השמאלי)
- תחת "Source" בחר "Deploy from a branch"
- בחר "master" branch ו-"/ (root)" folder
- לחץ על "Save"

## שלב 6: הגדרת GitHub Actions (אופציונלי)

צור קובץ `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [ master ]
  pull_request:
    branches: [ master ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linter
      run: npm run lint
    
    - name: Build
      run: npm run build
```

## תמיכה

אם יש בעיות:
1. ודא שה-Repository נוצר ב-GitHub
2. ודא שהקישור נכון: https://github.com/HirezRa/n8n-nodes-priority
3. ודא שיש לך הרשאות לכתוב ל-Repository
4. פתח issue ב-GitHub אם יש בעיות

## סיכום

הקוד מוכן ומוכן להעלאה! רק צריך ליצור את ה-Repository ב-GitHub קודם.

**השלבים:**
1. ✅ יצירת Repository ב-GitHub
2. ⏳ העלאת הקוד (`git push`)
3. ⏳ יצירת Release
4. ⏳ בדיקת קישורים

**הקוד מוכן ב:**
- `D:\n8n-nodes\n8n-nodes-erez\`
- Git repository מוכן
- Remote מוגדר ל-GitHub
- כל הקבצים מוכנים


