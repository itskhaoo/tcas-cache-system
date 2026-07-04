// Timezone data
const TIMEZONES = {
    'Asia/Bangkok': 'Bangkok 🇹🇭',
    'Asia/Tokyo': 'Tokyo 🇯🇵',
    'Asia/Hong_Kong': 'Hong Kong 🇭🇰',
    'Asia/Singapore': 'Singapore 🇸🇬',
    'Asia/Dubai': 'Dubai 🇦🇪',
    'Asia/Kolkata': 'India 🇮🇳',
    'Asia/Shanghai': 'Shanghai 🇨🇳',
    'Australia/Sydney': 'Sydney 🇦🇺',
    'Australia/Melbourne': 'Melbourne 🇦🇺',
    'Pacific/Auckland': 'Auckland 🇳🇿',
    'Europe/London': 'London 🇬🇧',
    'Europe/Paris': 'Paris 🇫🇷',
    'Europe/Berlin': 'Berlin 🇩🇪',
    'Europe/Moscow': 'Moscow 🇷🇺',
    'America/New_York': 'New York 🇺🇸',
    'America/Chicago': 'Chicago 🇺🇸',
    'America/Denver': 'Denver 🇺🇸',
    'America/Los_Angeles': 'Los Angeles 🇺🇸',
    'America/Toronto': 'Toronto 🇨🇦',
    'America/Vancouver': 'Vancouver 🇨🇦',
    'America/Mexico_City': 'Mexico City 🇲🇽',
    'America/Sao_Paulo': 'São Paulo 🇧🇷',
    'America/Buenos_Aires': 'Buenos Aires 🇦🇷',
    'Pacific/Honolulu': 'Honolulu 🇺🇸',
};

let selectedClocks = [];
let isDarkMode = true;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    updateMainClock();
    loadPreferences();
    populateTimezoneSelect();
    setInterval(updateAllClocks, 1000);
});

// Theme Toggle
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

// Update Main Clock (Bangkok)
function updateMainClock() {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('th-TH', {
        timeZone: 'Asia/Bangkok',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    
    const dateFormatter = new Intl.DateTimeFormat('th-TH', {
        timeZone: 'Asia/Bangkok',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });
    
    document.getElementById('mainTime').textContent = formatter.format(now);
    document.getElementById('mainDate').textContent = dateFormatter.format(now);
}

// Get time offset
function getTimeOffset(timezone) {
    const now = new Date();
    const utc = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const local = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    const offset = (local - utc) / 3600000;
    return offset;
}

// Format offset
function formatOffset(offset) {
    const sign = offset >= 0 ? '+' : '';
    const hours = Math.abs(Math.floor(offset));
    const minutes = Math.abs((offset % 1) * 60);
    return `UTC${sign}${hours}:${minutes.toString().padStart(2, '0')}`;
}

// Get formatted time for timezone
function getFormattedTime(timezone) {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    return formatter.format(now);
}

function getFormattedDate(timezone) {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        month: 'short',
        day: 'numeric'
    });
    return formatter.format(now);
}

// Add timezone clock
function addTimezone(timezone, name) {
    if (selectedClocks.find(c => c.timezone === timezone)) {
        alert('⚠️ Timezone already added');
        return;
    }
    
    selectedClocks.push({ timezone, name });
    renderClocks();
    document.getElementById('timezoneSelect').value = 'add';
}

// Remove timezone clock
function removeTimezone(timezone) {
    selectedClocks = selectedClocks.filter(c => c.timezone !== timezone);
    renderClocks();
}

// Render all clocks
function renderClocks() {
    const grid = document.getElementById('clocksGrid');
    grid.innerHTML = '';
    
    selectedClocks.forEach(({ timezone, name }) => {
        const card = document.createElement('div');
        card.className = 'clock-card';
        card.innerHTML = `
            <div class="clock-card-header">
                <div class="clock-card-title">${name}</div>
                <button class="remove-btn" onclick="removeTimezone('${timezone}')">✕</button>
            </div>
            <div class="clock-card-time" id="time-${timezone}">00:00:00</div>
            <div class="clock-card-date" id="date-${timezone}">Jan 1</div>
            <div class="clock-card-offset" id="offset-${timezone}">UTC+0</div>
        `;
        grid.appendChild(card);
    });
    
    updateAllClocks();
}

// Update all clocks
function updateAllClocks() {
    updateMainClock();
    
    selectedClocks.forEach(({ timezone }) => {
        const timeEl = document.getElementById(`time-${timezone}`);
        const dateEl = document.getElementById(`date-${timezone}`);
        const offsetEl = document.getElementById(`offset-${timezone}`);
        
        if (timeEl) {
            timeEl.textContent = getFormattedTime(timezone);
            dateEl.textContent = getFormattedDate(timezone);
            offsetEl.textContent = formatOffset(getTimeOffset(timezone));
        }
    });
}

// Populate timezone select
function populateTimezoneSelect() {
    const select = document.getElementById('timezoneSelect');
    
    Object.entries(TIMEZONES).forEach(([tz, name]) => {
        const option = document.createElement('option');
        option.value = tz;
        option.textContent = name;
        select.appendChild(option);
    });
    
    select.addEventListener('change', (e) => {
        if (e.target.value !== 'add') {
            addTimezone(e.target.value, TIMEZONES[e.target.value]);
        }
    });
}

// Clear all clocks
function clearAllClocks() {
    if (confirm('🗑️ Clear all clocks?')) {
        selectedClocks = [];
        renderClocks();
        localStorage.removeItem('selectedClocks');
    }
}

// Save preferences
function savePreferences() {
    localStorage.setItem('selectedClocks', JSON.stringify(selectedClocks));
    alert('✅ Preferences saved!');
}

// Load preferences
function loadPreferences() {
    const saved = localStorage.getItem('selectedClocks');
    if (saved) {
        try {
            selectedClocks = JSON.parse(saved);
            renderClocks();
        } catch (e) {
            console.error('Error loading preferences:', e);
        }
    }
}
