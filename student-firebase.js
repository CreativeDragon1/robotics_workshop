// Student Dashboard - Firebase Integration
import { db, collection, doc, setDoc, onSnapshot, query, orderBy, where, serverTimestamp, updateDoc } from './firebase-config.js';

// Workshop ID (must match teacher's)
const WORKSHOP_ID = 'main-workshop';

// Generate or get student ID
function getStudentId() {
    let studentId = localStorage.getItem('studentId');
    if (!studentId) {
        studentId = 'STU_' + Math.random().toString(36).substr(2, 6).toUpperCase();
        localStorage.setItem('studentId', studentId);
    }
    return studentId;
}

// Update student in Firestore
async function updateStudentInFirebase(level) {
    const studentId = getStudentId();
    
    try {
        await setDoc(doc(db, 'workshops', WORKSHOP_ID, 'students', studentId), {
            studentId: studentId,
            level: level,
            online: true,
            lastSeen: serverTimestamp()
        }, { merge: true });
    } catch (error) {
        console.error('Error updating student:', error);
    }
}

// Load broadcasts from Firestore (real-time)
function loadBroadcastsFromFirebase() {
    const messagesDiv = document.getElementById('messagesList');
    if (!messagesDiv) return;
    
    const studentLevel = localStorage.getItem('studentLevel');
    if (!studentLevel) {
        messagesDiv.innerHTML = 'Please select your level to view messages';
        return;
    }
    
    // Query broadcasts
    const q = query(
        collection(db, 'workshops', WORKSHOP_ID, 'broadcasts'),
        orderBy('timestamp', 'desc')
    );
    
    // Real-time listener
    onSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
            messagesDiv.innerHTML = 'No new messages';
            return;
        }
        
        // Filter broadcasts based on student level
        const relevantBroadcasts = [];
        
        snapshot.forEach(doc => {
            const data = doc.data();
            const recipients = data.recipients;
            
            if (recipients === 'ALL STUDENTS' ||
                recipients === 'BEGINNERS & ADVANCED' ||
                (recipients === 'BEGINNERS ONLY' && studentLevel === 'beginner') ||
                (recipients === 'ADVANCED ONLY' && studentLevel === 'advanced')) {
                relevantBroadcasts.push({
                    id: doc.id,
                    ...data
                });
            }
        });
        
        if (relevantBroadcasts.length === 0) {
            messagesDiv.innerHTML = 'No new messages';
            return;
        }
        
        messagesDiv.innerHTML = relevantBroadcasts.map(broadcast => {
            const time = broadcast.timestamp ? 
                broadcast.timestamp.toDate().toLocaleTimeString('en-US', { 
                    hour12: false, 
                    hour: '2-digit', 
                    minute: '2-digit' 
                }) : 'N/A';
            
            return `
                <div class="broadcast-msg">
                    <span class="timestamp">[${time}]</span> ${broadcast.message}
                </div>
            `;
        }).join('');
    });
}

// Override updateLevel to use Firebase
window.updateLevelWithFirebase = async function() {
    playBeep();
    
    const level = document.getElementById('studentLevel').value;
    if (!level) return;
    
    // Store level locally
    localStorage.setItem('studentLevel', level);
    
    // Update in Firebase
    await updateStudentInFirebase(level);
    
    // Update syllabus display
    updateSyllabus(level);
    
    // Load broadcasts
    loadBroadcastsFromFirebase();
};

// Mark student as offline when leaving
window.addEventListener('beforeunload', async () => {
    const studentId = getStudentId();
    try {
        await updateDoc(doc(db, 'workshops', WORKSHOP_ID, 'students', studentId), {
            online: false,
            lastSeen: serverTimestamp()
        });
    } catch (error) {
        console.error('Error updating offline status:', error);
    }
});

// Override the updateLevel function
window.updateLevel = window.updateLevelWithFirebase;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('studentId')) {
        // Set student ID in UI
        document.getElementById('studentId').textContent = getStudentId();
        
        // Load saved level
        const savedLevel = localStorage.getItem('studentLevel');
        if (savedLevel) {
            document.getElementById('studentLevel').value = savedLevel;
            updateStudentInFirebase(savedLevel);
            updateSyllabus(savedLevel);
            loadBroadcastsFromFirebase();
        }
        
        // Keep student marked as online
        setInterval(() => {
            const level = localStorage.getItem('studentLevel');
            if (level) {
                updateStudentInFirebase(level);
            }
        }, 30000); // Every 30 seconds
    }
});
