// Teacher Dashboard - Firebase Integration
import { db, collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, getDocs } from './firebase-config.js';

// Workshop ID (you can change this or make it dynamic)
const WORKSHOP_ID = 'main-workshop';

// Send Broadcast to Firestore
window.sendBroadcastToFirebase = async function() {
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
    
    try {
        playBeep();
        
        // Add to Firestore
        await addDoc(collection(db, 'workshops', WORKSHOP_ID, 'broadcasts'), {
            message: message,
            recipients: recipients,
            timestamp: serverTimestamp(),
            readBy: []
        });
        
        // Clear form
        document.getElementById('messageInput').value = '';
        
        await showModal('BROADCAST SENT', `TO: ${recipients}\n\nMESSAGE: ${message}`);
    } catch (error) {
        console.error('Error sending broadcast:', error);
        await showModal('ERROR', 'Failed to send broadcast. Check console for details.');
    }
};

// Load Broadcast History
function loadBroadcastHistory() {
    const historyDiv = document.getElementById('broadcastHistory');
    if (!historyDiv) return;
    
    // Real-time listener for broadcasts
    const q = query(
        collection(db, 'workshops', WORKSHOP_ID, 'broadcasts'),
        orderBy('timestamp', 'desc'),
        limit(10)
    );
    
    onSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
            historyDiv.innerHTML = '<div class="history-item">No broadcasts sent yet</div>';
            return;
        }
        
        historyDiv.innerHTML = snapshot.docs.map(doc => {
            const data = doc.data();
            const time = data.timestamp ? data.timestamp.toDate().toLocaleTimeString('en-US', { 
                hour12: false, 
                hour: '2-digit', 
                minute: '2-digit' 
            }) : 'N/A';
            
            return `
                <div class="history-item">
                    <span class="timestamp">[${time}]</span>
                    <strong>${data.recipients}:</strong> ${data.message}
                </div>
            `;
        }).join('');
    });
}

// Load Student Stats
async function loadStudentStats() {
    try {
        const studentsSnapshot = await getDocs(collection(db, 'workshops', WORKSHOP_ID, 'students'));
        
        const totalStudents = studentsSnapshot.size;
        let onlineCount = 0;
        let beginnersCount = 0;
        let advancedCount = 0;
        
        studentsSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.online) onlineCount++;
            if (data.level === 'beginner') beginnersCount++;
            if (data.level === 'advanced') advancedCount++;
        });
        
        // Update UI
        const totalEl = document.getElementById('totalStudents');
        const onlineEl = document.getElementById('onlineStudents');
        const beginnersEl = document.getElementById('beginnersCount');
        const advancedEl = document.getElementById('advancedCount');
        
        if (totalEl) totalEl.textContent = totalStudents;
        if (onlineEl) onlineEl.textContent = onlineCount;
        if (beginnersEl) beginnersEl.textContent = beginnersCount;
        if (advancedEl) advancedEl.textContent = advancedCount;
    } catch (error) {
        console.error('Error loading student stats:', error);
    }
}

// Override the sendBroadcast function to use Firebase
window.sendBroadcast = window.sendBroadcastToFirebase;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('broadcastHistory')) {
        loadBroadcastHistory();
        loadStudentStats();
        
        // Refresh stats every 10 seconds
        setInterval(loadStudentStats, 10000);
    }
});
