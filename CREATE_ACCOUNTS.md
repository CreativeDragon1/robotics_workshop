# 🔐 How to Manually Create User Accounts

Since sign-up is disabled, follow these steps to create accounts for your workshop:

## Method 1: Using Firebase Console (Recommended)

### Step 1: Create Authentication Account
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **roboticon-ac098**
3. Click **Authentication** in left sidebar
4. Click **Users** tab
5. Click **Add User** button
6. Enter:
   - **Email**: user@example.com
   - **Password**: (minimum 6 characters)
7. Click **Add User**
8. **Copy the User UID** (you'll need this!)

### Step 2: Create Firestore User Profile
1. Go to **Firestore Database** in left sidebar
2. Navigate to `users` collection (create if doesn't exist)
3. Click **Add Document**
4. Set **Document ID** = the UID you copied
5. Add fields:
   - `uid` (string): paste the UID
   - `name` (string): User's full name
   - `email` (string): user@example.com
   - `role` (string): "student" | "teacher" | "admin"
   - `level` (string): "beginner" | "advanced" (only for students)
   - `approved` (boolean): true
   - `createdAt` (timestamp): Click "Use server timestamp"
6. Click **Save**

### Step 3: For Students Only
If creating a student account, also add them to the workshop:

1. In Firestore, navigate to: `workshops/main-workshop/students`
2. Click **Add Document**
3. Set **Document ID** = the student's UID
4. Add fields:
   - `studentId` (string): student's UID
   - `name` (string): Student's name
   - `level` (string): "beginner" | "advanced"
   - `online` (boolean): false
   - `createdAt` (timestamp): Use server timestamp
5. Click **Save**

## Quick Reference - User Document Structure

### Admin Account
```json
{
  "uid": "abc123xyz",
  "name": "Admin Name",
  "email": "admin@example.com",
  "role": "admin",
  "level": null,
  "approved": true,
  "createdAt": <server-timestamp>
}
```

### Teacher Account
```json
{
  "uid": "def456uvw",
  "name": "Teacher Name",
  "email": "teacher@example.com",
  "role": "teacher",
  "level": null,
  "approved": true,
  "createdAt": <server-timestamp>
}
```

### Student Account (in users collection)
```json
{
  "uid": "ghi789rst",
  "name": "Student Name",
  "email": "student@example.com",
  "role": "student",
  "level": "beginner",
  "approved": true,
  "createdAt": <server-timestamp>
}
```

### Student Entry (in workshops/main-workshop/students)
```json
{
  "studentId": "ghi789rst",
  "name": "Student Name",
  "level": "beginner",
  "online": false,
  "createdAt": <server-timestamp>
}
```

## Batch Creating Multiple Students

For creating many students at once, you can use Firebase Admin SDK or import a JSON file. Contact your developer for assistance with bulk imports.

## Troubleshooting

**User can't log in:**
- Check that both Authentication account AND Firestore user document exist
- Verify the role in Firestore matches what they're selecting on login
- Make sure `approved` is set to `true`
- Check that email/password are correct

**Student not receiving messages:**
- Verify student exists in `workshops/main-workshop/students` collection
- Check that `level` field matches (beginner/advanced)
- Make sure student is logged in and on the correct page

**Teacher can't access dashboard:**
- Set `approved: true` in their Firestore user document
- Verify role is exactly "teacher" (lowercase)
