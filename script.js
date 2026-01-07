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
function logout() {
    playBeep();
    
    if (confirm('CONFIRM LOGOUT? [Y/N]')) {
        window.location.href = 'index.html';
    }
}

// Teacher Dashboard Functions
function manageStudents() {
    playBeep();
    alert('LOADING STUDENT DATABASE...\n\n[Feature coming soon]');
}

function createAssignment() {
    playBeep();
    alert('ASSIGNMENT CREATOR\n\n[Feature coming soon]');
}

function broadcastMessage() {
    playBeep();
    const message = prompt('ENTER MESSAGE TO BROADCAST:');
    if (message) {
        alert('MESSAGE SENT TO ALL STUDENTS\n\n> ' + message);
    }
}

function gradeSubmissions() {
    playBeep();
    alert('GRADING SYSTEM\n\n[Feature coming soon]');
}

function viewAnalytics() {
    playBeep();
    alert('ANALYTICS DASHBOARD\n\n[Feature coming soon]');
}

function scheduleClass() {
    playBeep();
    alert('CLASS SCHEDULER\n\n[Feature coming soon]');
}

// Student Inbox Functions
function filterMessages(category) {
    playBeep();
    
    // Remove active class from all folders
    const folders = document.querySelectorAll('.folder-item');
    folders.forEach(folder => folder.classList.remove('active'));
    
    // Add active class to clicked folder
    event.target.closest('.folder-item').classList.add('active');
    
    // Update header
    const header = document.querySelector('.inbox-main .terminal-header');
    if (header) {
        header.textContent = 'INBOX - ' + category.toUpperCase();
    }
    
    console.log('Filtering messages by:', category);
}

function viewMessage(messageId) {
    playBeep();
    
    const messages = {
        1: {
            from: 'Prof. Johnson',
            subject: 'New Assignment: Final Robot Project',
            time: '15:42',
            body: `ASSIGNMENT DETAILS:\n\nYour final project has been posted to the course portal.\n\nPROJECT: Design and build an autonomous robot\nDUE DATE: January 25, 2026\nPOINTS: 100\n\nREQUIREMENTS:\n- Must navigate obstacle course\n- Implement 3+ sensors\n- Document all code\n- Submit video demonstration\n\nGood luck!`
        },
        2: {
            from: 'Robotics Lab',
            subject: 'Lab Equipment Reservation Confirmed',
            time: '12:18',
            body: `RESERVATION CONFIRMED\n\nStation: Lab #7\nDate: January 8, 2026\nTime: 14:00 - 17:00\nEquipment: Arduino Mega, Motor Controllers, Sensors\n\nPlease arrive on time. Bring your student ID.`
        },
        3: {
            from: 'Prof. Johnson',
            subject: 'Grade Posted: Arduino Programming Quiz',
            time: '09:30',
            body: `GRADE REPORT\n\nAssignment: Arduino Programming Quiz\nScore: 95/100\nClass Average: 82/100\n\nEXCELLENT WORK!\n\nFeedback: Great understanding of functions and loops. Minor syntax error on question 7.\n\nView detailed feedback in the course portal.`
        },
        4: {
            from: 'Admin',
            subject: 'Robotics Competition Registration Open',
            time: 'Jan 6',
            body: `ANNUAL ROBOTICS COMPETITION\n\nRegistration is now open for the 2026 Regional Robotics Championship!\n\nDate: March 15-16, 2026\nLocation: Convention Center\nTeam Size: 2-4 students\n\nRegister at: robotics.competition/register\nDeadline: February 1, 2026\n\nPrizes include scholarships and equipment grants!`
        },
        5: {
            from: 'Prof. Johnson',
            subject: 'Class Schedule Update',
            time: 'Jan 5',
            body: `SCHEDULE CHANGE\n\nNext week's lab session has been moved:\n\nOLD: Tuesday, Jan 14 at 10:00\nNEW: Thursday, Jan 16 at 10:00\n\nLocation remains the same (Lab Room 204).\n\nPlease update your calendars accordingly.`
        },
        6: {
            from: 'Library',
            subject: 'Book Return Reminder',
            time: 'Jan 4',
            body: `LIBRARY NOTICE\n\nThe following item is due soon:\n\nTitle: "Introduction to Robotics: Mechanics and Control"\nDue Date: January 10, 2026\n\nReturn to main library desk or renew online.\n\nLate fees: $1.00 per day`
        }
    };
    
    const msg = messages[messageId];
    if (msg) {
        alert(`FROM: ${msg.from}\nSUBJECT: ${msg.subject}\nTIME: ${msg.time}\n\n${'-'.repeat(50)}\n\n${msg.body}`);
        
        // Mark as read
        const messageElement = event.target.closest('.message-item');
        if (messageElement) {
            messageElement.classList.remove('unread');
            
            // Update unread count
            updateUnreadCount();
        }
    }
}

function updateUnreadCount() {
    const unreadMessages = document.querySelectorAll('.message-item.unread').length;
    const unreadElement = document.querySelector('.inbox-stats .status-yellow');
    if (unreadElement) {
        unreadElement.textContent = unreadMessages;
    }
}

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
