# 🔐 Encrypted Password Manager

A secure, full-stack password manager built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**. It allows users to securely store, manage, and organize their login credentials using client-side AES-256-GCM encryption.

<!-- Tech Stack Badges -->
<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />
</p>

---

## 📸 Screenshots

### 1. Login Page

<!-- Add your login screenshot here -->

![Login Page](./screenshots/login.png)

### 2. Register Page

<!-- Add your register screenshot here -->

![Register Page](./screenshots/register.png)

### 3. Unlock Vault

<!-- Add your vault unlock screenshot here -->

![Unlock Vault](./screenshots/unlock-vault.png)

### 4. Dashboard

<!-- Add your dashboard screenshot here -->

![Dashboard](./screenshots/dashboard.png)

### 5. Add Password

<!-- Add your add password screenshot here -->

![Add Password](./screenshots/add-password.png)

---

## ✨ Features

- 🔐 **User Authentication** – Secure registration and login using JWT authentication.
- 🛡️ **AES-256-GCM Encryption** – Encrypts sensitive vault information before sending it to the server.
- 🔑 **Master Password Protection** – Derives an encryption key using PBKDF2-SHA-256.
- 📁 **Password Management** – Add, view, edit, and delete saved credentials.
- 🔍 **Search Functionality** – Quickly find saved credentials.
- 🎲 **Password Generator** – Generate strong and random passwords.
- 👁️ **Show/Hide Password** – Toggle password visibility.
- 📋 **Copy to Clipboard** – Easily copy usernames and passwords.
- 📊 **Dashboard** – View saved credentials and vault security status.
- 🔒 **Protected Routes** – Restrict vault access to authenticated users.
- 🌱 **Seed Script** – Automatically populate the database with demo credentials.
- 📱 **Responsive UI** – Clean interface for desktop and mobile devices.

---

## 🛠️ Tech Stack

| Technology     | Purpose                       |
| -------------- | ----------------------------- |
| React.js       | Frontend user interface       |
| Vite           | Frontend build tool           |
| Node.js        | Backend runtime               |
| Express.js     | REST API                      |
| MongoDB        | Database                      |
| Mongoose       | MongoDB object modeling       |
| JWT            | Authentication                |
| bcryptjs       | Account password hashing      |
| Web Crypto API | Client-side encryption        |
| AES-256-GCM    | Vault data encryption         |
| PBKDF2         | Encryption key derivation     |
| CSS3           | Styling and responsive design |
| Lucide React   | Icons                         |

---

## 🔐 Security Implementation

This application uses a client-side encryption architecture.

1. Users register with an account password.
2. The backend hashes the account password using bcrypt.
3. Users create and enter a separate master password.
4. PBKDF2-SHA-256 derives a 256-bit encryption key from the master password and a unique salt.
5. Vault credentials are encrypted locally using AES-256-GCM.
6. Only encrypted credential data is sent to MongoDB.
7. Credentials are decrypted locally when the user unlocks the vault.

**Important:** The master password is never sent to the backend. If the master password is lost, encrypted vault data cannot be recovered.

---

## 📂 Project Structure

```text
encrypted-password-manager-mern/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Topbar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── lib/
│   │   │   ├── api.js
│   │   │   └── crypto.js
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   └── VaultPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── VaultItem.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── vault.js
│   │   ├── scripts/
│   │   │   └── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/ajinkya029/encrypted-password-manager-mern.git

cd encrypted-password-manager-mern
```

### 2. Backend Setup

```bash
cd server

npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/encrypted_password_manager
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
```

### 3. Seed the Database

Run the following command to create a demo user and sample encrypted credentials:

```bash
npm run seed
```

### 4. Start the Backend Server

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 5. Frontend Setup

Open another terminal:

```bash
cd client

npm install

npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## 👤 Demo Credentials

After running the seed script, use the following credentials:

| Field            | Value            |
| ---------------- | ---------------- |
| Email            | demo@example.com |
| Account Password | Demo@12345       |
| Master Password  | Vault@12345      |

**Note:** These are demonstration credentials. Replace or remove the sample entries before using the application for anything real.

---

## 🔗 API Endpoints

### Authentication

| Method | Endpoint             | Description            |
| ------ | -------------------- | ---------------------- |
| POST   | `/api/auth/register` | Register a new user    |
| POST   | `/api/auth/login`    | Login user             |
| GET    | `/api/auth/me`       | Get authenticated user |

### Password Vault

| Method | Endpoint         | Description                  |
| ------ | ---------------- | ---------------------------- |
| GET    | `/api/vault`     | Get encrypted vault entries  |
| POST   | `/api/vault`     | Save encrypted credentials   |
| PUT    | `/api/vault/:id` | Update encrypted credentials |
| DELETE | `/api/vault/:id` | Delete credentials           |

### Health Check

| Method | Endpoint      | Description      |
| ------ | ------------- | ---------------- |
| GET    | `/api/health` | Check API status |

---

## 🔮 Future Improvements

- Two-factor authentication (2FA).
- Master password recovery mechanism.
- Password strength analysis.
- Password breach detection.
- Import and export functionality.
- Browser extension integration.
- Automatic vault locking.
- Password sharing with end-to-end encryption.

---

## ⚠️ Security Disclaimer

This project is intended for educational and portfolio purposes. Although it implements client-side AES-256-GCM encryption, PBKDF2 key derivation, and JWT authentication, it has not undergone an independent security audit.

Do not store real-world sensitive credentials without additional security hardening and professional review.

---

## 👨‍💻 Author

**Ajinkya Dhatrak**

GitHub: [@ajinkya029](https://github.com/ajinkya029)

---

⭐ If you like this project, consider giving it a star!
