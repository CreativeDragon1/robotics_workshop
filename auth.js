// Authentication Logic
import { auth, db, signInWithEmailAndPassword, createUserWithEmailAndPassword, doc, setDoc, getDoc, serverTimestamp } from './firebase-config.js';

const WORKSHOP_ID = 'main-workshop';

// Toggle password visibility
window.togglePassword = function(inputId, button) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        button.textContent = '🙈';
    } else {
        input.type = 'password';
        button.textContent = '👁️';
    }
};

// Show/Hide login tabs
window.showLoginTab = function(tab) {
    playBeep();
    
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    document.querySelectorAll('.tab-select-btn').forEach(btn => btn.classList.remove('active'));
    
    if (tab === 'signin') {
        document.getElementById('signin-form').classList.add('active');
        event.target.classList.add('active');
    } else {
        document.getElementById('signup-form').classList.add('active');
        event.target.classList.add('active');
    }
};

// Handle Sign In
window.handleSignIn = async function() {
    playBeep();
    
    const email = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value;
    const errorDiv = document.getElementById('signin-error');
    
    errorDiv.textContent = '';
    
    if (!email || !password) {
        errorDiv.textContent = 'Please fill in all fields';
        return;
    }
    
    try {
        // Sign in with Firebase Auth
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Get user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (!userDoc.exists()) {
            errorDiv.textContent = 'User profile not found. Please contact admin.';
            await auth.signOut();
            return;
        }
        
        const userData = userDoc.data();
        const role = userData.role;
        
        // Validate role
        if (!role || !['student', 'teacher', 'admin'].includes(role)) {
            errorDiv.textContent = 'Invalid role configuration. Contact admin.';
            await auth.signOut();
            return;
        }
        
        // Check if teacher needs approval
        if (role === 'teacher' && !userData.approved) {
            await showModal('ACCESS DENIED', 'Your teacher account is pending approval. Please contact the administrator.');
            await auth.signOut();
            return;
        }
        
        // Store user data in localStorage
        localStorage.setItem('userRole', role);
        localStorage.setItem('userName', userData.name);
        localStorage.setItem('userId', user.uid);
        
        if (role === 'student') {
            localStorage.setItem('studentLevel', userData.level);
        }
        
        await showModal('LOGIN SUCCESSFUL', `Welcome back, ${userData.name}!`);
        
        // Redirect based on role
        if (role === 'teacher' || role === 'admin') {
            window.location.href = 'teacher.html';
        } else {
            window.location.href = 'student.html';
        }
        
    } catch (error) {
        console.error('Sign in error:', error);
        
        if (error.code === 'auth/user-not-found') {
            errorDiv.textContent = 'No account found with this email';
        } else if (error.code === 'auth/wrong-password') {
            errorDiv.textContent = 'Incorrect password';
        } else if (error.code === 'auth/invalid-email') {
            errorDiv.textContent = 'Invalid email address';
        } else if (error.code === 'auth/too-many-requests') {
            errorDiv.textContent = 'Too many failed attempts. Try again later.';
        } else {
            errorDiv.textContent = 'Login failed: ' + error.message;
        }
    }
};

// Handle Sign Up
window.handleSignUp = async function() {
    playBeep();
    
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const role = document.getElementById('signup-role').value;
    const level = document.getElementById('signup-level').value;
    const errorDiv = document.getElementById('signup-error');
    
    errorDiv.textContent = '';
    
    if (!name || !email || !password) {
        errorDiv.textContent = 'Please fill in all fields';
        return;
    }
    
    if (role === 'student' && !level) {
        errorDiv.textContent = 'Please select your level';
        return;
    }
    
    if (password.length < 6) {
        errorDiv.textContent = 'Password must be at least 6 characters';
        return;
    }
    
    try {
        // Create user with Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Create user profile in Firestore
        await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            name: name,
            email: email,
            role: role,
            level: role === 'student' ? level : null,
            approved: (role === 'teacher') ? false : true, // Only teachers need approval
            createdAt: serverTimestamp()
        });
        
        // If student, also add to workshop
        if (role === 'student') {
            await setDoc(doc(db, 'workshops', WORKSHOP_ID, 'students', user.uid), {
                studentId: user.uid,
                name: name,
                level: level,
                online: false,
                createdAt: serverTimestamp()
            });
        }
        
        if (role === 'teacher') {
            await showModal('ACCOUNT CREATED', 'Your teacher account has been created but requires admin approval. You will be notified once approved.');
            await auth.signOut();
            
            // Switch to sign in tab
            showLoginTab('signin');
        } else if (role === 'admin') {
            await showModal('ADMIN ACCOUNT CREATED', `Welcome Admin ${name}! You have full system access.`);
            
            // Store user data
            localStorage.setItem('userRole', role);
            localStorage.setItem('userName', name);
            localStorage.setItem('userId', user.uid);
            
            // Redirect to teacher page (admins use teacher dashboard)
            window.location.href = 'teacher.html';
        } else {
            await showModal('ACCOUNT CREATED', `Welcome to Argyle's Workshop, ${name}!`);
            
            // Store user data
            localStorage.setItem('userRole', role);
            localStorage.setItem('userName', name);
            localStorage.setItem('userId', user.uid);
            localStorage.setItem('studentLevel', level);
            
            // Redirect to student page
            window.location.href = 'student.html';
        }
        
    } catch (error) {
        console.error('Sign up error:', error);
        
        if (error.code === 'auth/email-already-in-use') {
            errorDiv.textContent = 'Email already registered. Please sign in instead.';
        } else if (error.code === 'auth/invalid-email') {
            errorDiv.textContent = 'Invalid email address';
        } else if (error.code === 'auth/weak-password') {
            errorDiv.textContent = 'Password is too weak';
        } else {
            errorDiv.textContent = 'Registration failed: ' + error.message;
        }
    }
};

// Show/hide level select based on role
document.addEventListener('DOMContentLoaded', () => {
    const roleSelect = document.getElementById('signup-role');
    const levelGroup = document.getElementById('level-select-group');
    
    if (roleSelect && levelGroup) {
        roleSelect.addEventListener('change', () => {
            if (roleSelect.value === 'student') {
                levelGroup.style.display = 'block';
            } else {
                levelGroup.style.display = 'none';
            }
        });
    }
    
    // Enter key support
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const activeForm = document.querySelector('.auth-form.active');
                if (activeForm.id === 'signin-form') {
                    handleSignIn();
                } else {
                    handleSignUp();
                }
            }
        });
    });
});
