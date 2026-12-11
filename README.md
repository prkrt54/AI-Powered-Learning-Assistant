# AI-Powered Learning Assistant (LearnMate)

![React](https://img.shields.io/badge/React-2026-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)
![Express.js](https://img.shields.io/badge/Express.js-Framework-black?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)
![Gemini AI](https://img.shields.io/badge/Gemini-AI-orange?logo=googlegemini)

An AI-powered learning platform that helps users understand and learn from their PDF documents. Upload study materials, interact with AI, generate summaries, explore topics, and create quizzes — all in one place.

## Live Demo

- **Frontend:** https://ai-powered-learning-assistant-opal.vercel.app
- **Backend API:** https://ai-powered-learning-assistant-backend-974a.onrender.com

## Features

- **User Authentication:** Secure signup and login using JWT authentication.
- **PDF Upload:** Upload and store PDF documents.
- **Document Management:** Search, view, and delete uploaded documents.
- **AI Chat:** Ask questions and interact with AI.
- **AI Summarization:** Generate summaries of uploaded documents.
- **Topic Explanation:** Understand topics with AI-generated explanations.
- **Quiz Generation:** Generate quizzes based on uploaded study materials.
- **Quiz Attempts:** Attempt generated quizzes.
- **Profile Management:** Update profile information and change passwords.

## Tech Stack

**Frontend**
- React.js
- Vite
- React Router
- Axios
- CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

**AI & Storage**
- Google Gemini API
- ImageKit
- PDF Text Extraction

## Project Structure

```text
AI-Powered-Learning-Assistant/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── config/
│   └── server.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/prkrt54/AI-Powered-Learning-Assistant.git

cd AI-Powered-Learning-Assistant
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL shown in your terminal to use the application.

## Environment Variables

Never commit your actual API keys, database credentials, or JWT secrets to GitHub.

## Deployment

- Frontend deployed on Vercel.
- Backend deployed on Render.
- Database hosted on MongoDB Atlas.

## Author

**Phool Kumari**

- GitHub: https://github.com/prkrt54
- LinkedIn: https://linkedin.com/in/phool-60b0762bb/
