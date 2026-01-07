// Update time display
function updateTime() {
    const now = new Date();
    const timeElements = document.querySelectorAll('#current-time');
    const dateElements = document.querySelectorAll('#current-date');
    
    const timeString = now.toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    
    const dateString = now.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
    });
    
    timeElements.forEach(el => {
        if (el) el.textContent = timeString;
    });
    
    dateElements.forEach(el => {
        if (el) el.textContent = dateString;
    });
}

// Initialize time updates
setInterval(updateTime, 1000);
updateTime();

// Custom Modal System
function showModal(title, message, buttons = ['OK']) {
    return new Promise((resolve) => {
        // Remove existing modal if any
        const existingModal = document.querySelector('.modal-overlay');
        if (existingModal) existingModal.remove();
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        
        const modalBox = document.createElement('div');
        modalBox.className = 'modal-box';
        
        const header = document.createElement('div');
        header.className = 'modal-header';
        header.textContent = title;
        
        const body = document.createElement('div');
        body.className = 'modal-body';
        body.textContent = message;
        
        const footer = document.createElement('div');
        footer.className = 'modal-footer';
        
        buttons.forEach((btnText, index) => {
            const btn = document.createElement('button');
            btn.className = 'modal-btn ' + (index === 0 ? 'modal-btn-primary' : 'modal-btn-secondary');
            btn.textContent = btnText;
            btn.onclick = () => {
                playBeep();
                modal.classList.remove('active');
                setTimeout(() => modal.remove(), 300);
                resolve(btnText);
            };
            footer.appendChild(btn);
        });
        
        modalBox.appendChild(header);
        modalBox.appendChild(body);
        modalBox.appendChild(footer);
        modal.appendChild(modalBox);
        document.body.appendChild(modal);
        
        setTimeout(() => modal.classList.add('active'), 10);
    });
}

function showConfirm(title, message) {
    return new Promise((resolve) => {
        const existingModal = document.querySelector('.modal-overlay');
        if (existingModal) existingModal.remove();
        
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        
        const modalBox = document.createElement('div');
        modalBox.className = 'modal-box';
        
        const header = document.createElement('div');
        header.className = 'modal-header';
        header.textContent = title;
        
        const body = document.createElement('div');
        body.className = 'modal-body';
        body.textContent = message;
        
        const footer = document.createElement('div');
        footer.className = 'modal-footer';
        
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'modal-btn modal-btn-secondary';
        cancelBtn.textContent = 'CANCEL';
        cancelBtn.onclick = () => {
            playBeep();
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
            resolve(false);
        };
        
        const confirmBtn = document.createElement('button');
        confirmBtn.className = 'modal-btn modal-btn-danger';
        confirmBtn.textContent = 'CONFIRM';
        confirmBtn.onclick = () => {
            playBeep();
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
            resolve(true);
        };
        
        footer.appendChild(cancelBtn);
        footer.appendChild(confirmBtn);
        
        modalBox.appendChild(header);
        modalBox.appendChild(body);
        modalBox.appendChild(footer);
        modal.appendChild(modalBox);
        document.body.appendChild(modal);
        
        setTimeout(() => modal.classList.add('active'), 10);
    });
}

// Role selection
function selectRole(role) {
    playBeep();
    
    if (role === 'teacher') {
        window.location.href = 'teacher.html';
    } else if (role === 'student') {
        window.location.href = 'student.html';
    }
}

// Logout function
async function logout() {
    playBeep();
    
    const confirmed = await showConfirm('CONFIRM LOGOUT', 'Are you sure you want to logout?');
    if (confirmed) {
        // Import Firebase auth dynamically
        const { auth, signOut } = await import('./firebase-config.js');
        
        // Sign out from Firebase
        await signOut(auth);
        
        // Clear localStorage
        localStorage.removeItem('studentLevel');
        localStorage.removeItem('studentId');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        localStorage.removeItem('userId');
        
        window.location.href = 'index.html';
    }
}


// Teacher Dashboard Functions
async function sendBroadcast() {
    playBeep();
    
    const message = document.getElementById('messageInput').value;
    const allStudents = document.getElementById('allStudents').checked;
    const beginners = document.getElementById('beginners').checked;
    const advanced = document.getElementById('advanced').checked;
    
    if (!message.trim()) {
        await showModal('ERROR', 'Message cannot be empty!');
        return;
    }
    
    let recipients = '';
    if (allStudents) recipients = 'ALL STUDENTS';
    else if (beginners && advanced) recipients = 'BEGINNERS & ADVANCED';
    else if (beginners) recipients = 'BEGINNERS ONLY';
    else if (advanced) recipients = 'ADVANCED ONLY';
    else {
        await showModal('ERROR', 'Please select recipients!');
        return;
    }
    
    // Get current time
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    
    // Create broadcast object
    const broadcast = {
        message: message,
        recipients: recipients,
        time: timeString,
        timestamp: now.getTime()
    };
    
    // Store broadcast in localStorage
    let broadcasts = JSON.parse(localStorage.getItem('broadcasts') || '[]');
    broadcasts.unshift(broadcast);
    if (broadcasts.length > 10) broadcasts = broadcasts.slice(0, 10); // Keep only last 10
    localStorage.setItem('broadcasts', JSON.stringify(broadcasts));
    
    // Update history display
    updateBroadcastHistory();
    
    // Clear form
    document.getElementById('messageInput').value = '';
    
    await showModal('BROADCAST SENT', `TO: ${recipients}\n\nMESSAGE: ${message}`);
}

function updateBroadcastHistory() {
    const historyDiv = document.getElementById('broadcastHistory');
    if (!historyDiv) return;
    
    const broadcasts = JSON.parse(localStorage.getItem('broadcasts') || '[]');
    
    if (broadcasts.length === 0) {
        historyDiv.innerHTML = '<div class="history-item">No broadcasts sent yet</div>';
        return;
    }
    
    historyDiv.innerHTML = broadcasts.map(b => `
        <div class="history-item">
            <span class="timestamp">[${b.time}]</span>
            <strong>${b.recipients}:</strong> ${b.message}
        </div>
    `).join('');
}

// Student Dashboard Functions
function switchTab(tabName) {
    playBeep();
    
    // Remove active class from all tabs and buttons
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    // Add active class to selected tab
    document.getElementById(tabName + '-tab').classList.add('active');
    event.target.classList.add('active');
}

function updateLevel() {
    playBeep();
    
    const level = document.getElementById('studentLevel').value;
    if (!level) return;
    
    // Store level
    localStorage.setItem('studentLevel', level);
    
    // Update syllabus display
    updateSyllabus(level);
    
    // Load broadcasts for this level
    loadBroadcasts();
}

function updateSyllabus(level) {
    const syllabusDiv = document.getElementById('syllabus-content');
    if (!syllabusDiv) return;
    
    if (!level) {
        syllabusDiv.innerHTML = '<p class="placeholder-text">Please select your level to view syllabus</p>';
        return;
    }
    
    // You can add syllabus content here later
    syllabusDiv.innerHTML = `
        <div class="syllabus-info">
            <p><strong>LEVEL:</strong> ${level.toUpperCase()}</p>
            <p class="placeholder-text">Syllabus content will be added by instructor</p>
        </div>
    `;
}

function loadBroadcasts() {
    const messagesDiv = document.getElementById('messagesList');
    if (!messagesDiv) return;
    
    const broadcasts = JSON.parse(localStorage.getItem('broadcasts') || '[]');
    const studentLevel = localStorage.getItem('studentLevel');
    
    // Filter broadcasts based on student level
    const relevantBroadcasts = broadcasts.filter(b => {
        if (b.recipients === 'ALL STUDENTS') return true;
        if (!studentLevel) return false;
        if (b.recipients === 'BEGINNERS ONLY' && studentLevel === 'beginner') return true;
        if (b.recipients === 'ADVANCED ONLY' && studentLevel === 'advanced') return true;
        if (b.recipients === 'BEGINNERS & ADVANCED') return true;
        return false;
    });
    
    if (relevantBroadcasts.length === 0) {
        messagesDiv.innerHTML = 'No new messages';
        return;
    }
    
    messagesDiv.innerHTML = relevantBroadcasts.map(b => `
        <div class="broadcast-msg">
            <span class="timestamp">[${b.time}]</span> ${b.message}
        </div>
    `).join('');
}

// Generate student ID
function generateStudentId() {
    const idField = document.getElementById('studentId');
    if (!idField) return;
    
    let studentId = localStorage.getItem('studentId');
    if (!studentId) {
        studentId = 'STU_' + Math.random().toString(36).substr(2, 6).toUpperCase();
        localStorage.setItem('studentId', studentId);
    }
    idField.textContent = studentId;
}

// Initialize based on page
document.addEventListener('DOMContentLoaded', function() {
    // Teacher page
    if (document.getElementById('broadcastHistory')) {
        updateBroadcastHistory();
    }
    
    // Student page
    if (document.getElementById('studentId')) {
        generateStudentId();
        
        // Load saved level
        const savedLevel = localStorage.getItem('studentLevel');
        if (savedLevel) {
            document.getElementById('studentLevel').value = savedLevel;
            updateSyllabus(savedLevel);
        }
        
        loadBroadcasts();
        
        // Refresh broadcasts every 5 seconds
        setInterval(loadBroadcasts, 5000);
    }
});

// Sound effect (retro beep)
function playBeep() {
    // Create a simple beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        console.log('Audio not supported');
    }
}

// Add hover sound to all clickable items
document.addEventListener('DOMContentLoaded', function() {
    const clickableItems = document.querySelectorAll('.menu-item, .folder-item, .message-item, button');
    
    clickableItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            // Visual feedback on hover
            this.style.transition = 'all 0.1s ease';
        });
    });
    
    // Add styling to certain elements (optional)
    const terminalHeaders = document.querySelectorAll('.terminal-header');
    terminalHeaders.forEach(header => {
        header.style.fontWeight = 'bold';
    });
});

// Easter egg: Konami code
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', function(e) {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        alert('🤖 CHEAT CODE ACTIVATED! 🤖\n\nYou found the secret!\n\nGREETINGS, HACKER!\nSYSTEM ACCESS: GRANTED');
        konamiCode = [];
    }
});

console.log('%c ROBOTICS DASHBOARD v1.0 ', 'background: #ffff00; color: #000; font-size: 20px; font-family: monospace; padding: 10px;');
console.log('%c SYSTEM LOADED SUCCESSFULLY ', 'background: #000; color: #ffff00; font-size: 14px; font-family: monospace;');
console.log('%c Try the Konami code! ↑ ↑ ↓ ↓ ← → ← → B A ', 'color: #ff6600; font-family: monospace;');
