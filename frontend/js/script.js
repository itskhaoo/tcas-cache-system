const API_BASE = 'http://localhost:5000/api';
let isDarkMode = true;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    setupNavigation();
    setupFormHandlers();
});

// ==================== THEME TOGGLE ====================
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const isDark = localStorage.getItem('isDarkMode') !== 'false';
    
    if (!isDark) {
        document.body.classList.add('light-mode');
        themeToggle.textContent = '☀️';
        isDarkMode = false;
    }
    
    themeToggle.addEventListener('click', () => {
        isDarkMode = !isDarkMode;
        if (isDarkMode) {
            document.body.classList.remove('light-mode');
            themeToggle.textContent = '🌙';
        } else {
            document.body.classList.add('light-mode');
            themeToggle.textContent = '☀️';
        }
        localStorage.setItem('isDarkMode', isDarkMode);
    });
}

// ==================== NAVIGATION ====================
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

function scrollTo(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// ==================== FORM HANDLERS ====================
function setupFormHandlers() {
    const form = document.getElementById('addStudentForm');
    form.addEventListener('submit', handleAddStudent);
}

async function handleAddStudent(e) {
    e.preventDefault();
    
    const studentData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        student_id: document.getElementById('student_id').value,
        thai_score: parseFloat(document.getElementById('thai_score').value) || 0,
        math_score: parseFloat(document.getElementById('math_score').value) || 0,
        english_score: parseFloat(document.getElementById('english_score').value) || 0,
        science_score: parseFloat(document.getElementById('science_score').value) || 0,
        social_score: parseFloat(document.getElementById('social_score').value) || 0,
        gpa: parseFloat(document.getElementById('gpa').value) || 0,
        university_choices: []
    };
    
    try {
        const response = await fetch(`${API_BASE}/students`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(studentData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showAlert('✅ เพิ่มข้อมูลนักเรียนสำเร็จ', 'success');
            document.getElementById('addStudentForm').reset();
        } else {
            showAlert('❌ ' + result.error, 'error');
        }
    } catch (error) {
        showAlert('❌ เกิดข้อผิดพลาด: ' + error.message, 'error');
    }
}

// ==================== SEARCH ====================
async function searchStudents() {
    const query = document.getElementById('searchInput').value;
    if (!query) {
        showAlert('❌ กรุณากรอกคำค้นหา', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/students/search?q=${query}`);
        const result = await response.json();
        
        const resultsContainer = document.getElementById('searchResults');
        resultsContainer.innerHTML = '';
        
        if (result.results.length === 0) {
            resultsContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">ไม่พบผลลัพธ์</p>';
            return;
        }
        
        result.results.forEach(student => {
            const card = document.createElement('div');
            card.className = 'result-card';
            card.innerHTML = `
                <h3>${student.name}</h3>
                <p><strong>อีเมล:</strong> ${student.email}</p>
                <p><strong>รหัส:</strong> ${student.student_id}</p>
                <p><strong>GPA:</strong> ${student.gpa.toFixed(2)}</p>
                <p><strong>สถานะ:</strong> ${student.status}</p>
            `;
            resultsContainer.appendChild(card);
        });
    } catch (error) {
        showAlert('❌ เกิดข้อผิดพลาด: ' + error.message, 'error');
    }
}

// ==================== RANKING ====================
async function loadRanking() {
    try {
        const response = await fetch(`${API_BASE}/ranking?limit=50`);
        const result = await response.json();
        
        const tbody = document.querySelector('.ranking-table tbody');
        tbody.innerHTML = '';
        
        if (result.ranking.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">ไม่มีข้อมูล</td></tr>';
            return;
        }
        
        result.ranking.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${student.rank}</td>
                <td>${student.name}</td>
                <td>${student.student_id}</td>
                <td>${student.total_score.toFixed(1)}</td>
                <td>${getStatusBadge(student.status)}</td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        showAlert('❌ เกิดข้อผิดพลาด: ' + error.message, 'error');
    }
}

// ==================== STATUS ====================
async function checkStatus() {
    const studentId = document.getElementById('statusStudentId').value;
    if (!studentId) {
        showAlert('❌ กรุณากรอกรหัสนักเรียน', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/status/${studentId}`);
        const result = await response.json();
        
        if (!response.ok) {
            showAlert('❌ ' + result.error, 'error');
            return;
        }
        
        const resultDiv = document.getElementById('statusResult');
        resultDiv.innerHTML = `
            <h3>${result.name}</h3>
            <p><strong>รหัส:</strong> ${result.student_id}</p>
            <p><strong>สถานะ:</strong> ${getStatusBadge(result.status)}</p>
            <p><strong>ยืนยันสิด:</strong> ${result.is_confirmed ? '✅ ใช่' : '❌ ไม่'}</p>
            <p><strong>สละสิด:</strong> ${result.is_withdrawn ? '✅ ใช่' : '❌ ไม่'}</p>
            <p><strong>คณะที่เลือก:</strong> ${result.confirmed_choice || 'ไม่มี'}</p>
        `;
    } catch (error) {
        showAlert('❌ เกิดข้อผิดพลาด: ' + error.message, 'error');
    }
}

// ==================== CONFIRM/WITHDRAW ====================
async function confirmChoice() {
    const studentId = document.getElementById('confirmStudentId').value;
    const choice = document.getElementById('confirmChoice').value;
    
    if (!studentId || !choice) {
        showAlert('❌ กรุณากรอกข้อมูลให้ครบ', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/students/${studentId}/confirm`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ university_choice: choice })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showAlert('✅ ยืนยันสิดสำเร็จ', 'success');
            document.getElementById('confirmStudentId').value = '';
            document.getElementById('confirmChoice').value = '';
        } else {
            showAlert('❌ ' + result.error, 'error');
        }
    } catch (error) {
        showAlert('❌ เกิดข้อผิดพลาด: ' + error.message, 'error');
    }
}

async function withdrawChoice() {
    const studentId = document.getElementById('withdrawStudentId').value;
    
    if (!studentId) {
        showAlert('❌ กรุณากรอกรหัสนักเรียน', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/students/${studentId}/withdraw`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showAlert('✅ สละสิดสำเร็จ', 'success');
            document.getElementById('withdrawStudentId').value = '';
        } else {
            showAlert('❌ ' + result.error, 'error');
        }
    } catch (error) {
        showAlert('❌ เกิดข้อผิดพลาด: ' + error.message, 'error');
    }
}

// ==================== UTILITIES ====================
function getStatusBadge(status) {
    const badges = {
        'registered': '📝 ลงทะเบียน',
        'confirmed': '✅ ยืนยัน',
        'withdrawn': '❌ สละสิด',
        'admitted': '🎓 สอบผ่าน'
    };
    return badges[status] || status;
}

function showAlert(message, type = 'info') {
    alert(message);
}
