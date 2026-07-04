# TCAS Cache System 🎓

ระบบแคชสำหรับการจัดการการสมัครเข้ามหาวิทยาลัย TCAS (Thai University Admission System)

## ✨ Features

- ✅ **เพิ่มข้อมูลนักเรียน** - Add Student Information
- ✅ **ยืนยันสิด** - Confirm University Choice
- ✅ **สละสิด** - Withdraw Choice
- ✅ **ค้นหาผลสอบ** - Search Score
- ✅ **จัดลำดับคะแนน** - Ranking System
- ✅ **ดูสถานะ** - View Application Status
- ✅ **Dark/Light Mode** - Theme Switcher
- ✅ **Modern UI** - Cyan & Purple Design

## 🛠 Tech Stack

### Backend
- **Python 3.9+**
- **Flask** - Web Framework
- **SQLite** - Database
- **SQLAlchemy** - ORM

### Frontend
- **HTML5**
- **CSS3** - Modern Styling
- **JavaScript (Vanilla)** - Interactivity
- **Responsive Design**

## 📁 Project Structure

```
tcas-cache-system/
├── backend/
│   ├── app.py
│   ├── models.py
│   ├── routes.py
│   ├── cache.py
│   ├── config.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── assets/
└── README.md
```

## 🚀 Quick Start

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```

Backend runs at: `http://localhost:5000`

### Frontend
Open `frontend/index.html` in your browser

## 📚 API Endpoints

- `POST /api/students` - Add Student
- `GET /api/students/<id>` - Get Student Info
- `POST /api/students/<id>/confirm` - Confirm Choice
- `POST /api/students/<id>/withdraw` - Withdraw Choice
- `GET /api/students/search?name=<name>` - Search Student
- `GET /api/ranking` - Get Ranking List
- `GET /api/status/<id>` - Get Application Status

## 🎨 Design

- **Color Scheme**: Dark Mode (Dark Gray/Black) + Cyan (#00D9D9) + Purple (#A855F7)
- **Font**: Modern, Clean
- **Animations**: Smooth Transitions
- **Responsive**: Mobile & Desktop

## 👤 Author

itskhaoo

## 📄 License

MIT
