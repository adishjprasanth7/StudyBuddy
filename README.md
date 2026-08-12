# StudyBuddy 📚✨

StudyBuddy is a comprehensive, AI-powered Student Learning Management System (LMS) designed to supercharge the modern student's workflow. It combines powerful organizational tools with advanced Artificial Intelligence (Google Gemini) to make studying faster, smarter, and highly personalized.

## 🚀 Key Features

*   **Secure Authentication**: Personal, private workspaces for every student using JWT authentication.
*   **Intelligent PDF Viewer**: Upload study materials and read them directly in the app.
*   **AI Document Summarization**: Instantly extract key concepts and summaries from entire PDF documents.
*   **Rich-Text Notebooks**: Write, format, and organize notes hierarchically using Notebooks and Sections.
*   **Interactive AI Quizzes**: Click "Quiz Me!" on any note to instantly generate a graded multiple-choice test based on your content.
*   **3D AI Flashcards**: Instantly convert your notes or PDFs into a deck of flashcards and study them using an animated 3D-flipping UI.
*   **Goal Tracking**: Interactive to-do lists and study objectives.
*   **Pomodoro Timer**: A built-in 25-minute focus timer to help maintain productivity.
*   **Dashboard Analytics**: Visual graphs displaying your study progress and metrics.

## 🛠️ Tech Stack

*   **Frontend**: React.js, TailwindCSS, Framer Motion, TipTap (Rich Text), Recharts, React Router.
*   **Backend**: Node.js, Express.js.
*   **Database**: MongoDB (Mongoose ODM).
*   **AI Integration**: Google Generative AI (Gemini 3.5 Flash).
*   **Authentication**: JSON Web Tokens (JWT), bcryptjs.
*   **File Processing**: Multer, pdf-parse.

## ⚙️ Prerequisites

Before you begin, ensure you have met the following requirements:
*   [Node.js](https://nodejs.org/) (v18 or higher)
*   [MongoDB](https://www.mongodb.com/) (running locally or via MongoDB Atlas)
*   A [Google Gemini API Key](https://aistudio.google.com/app/apikey)

## Demo Video

<video src="https://github.com/adishjprasanth7/StudyBuddy/raw/refs/heads/main/Demo.mp4" controls width="100%">
  Your browser does not support the video tag.
</video>

## 📦 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/studybuddy.git
   cd studybuddy
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory and add the following variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/studybuddy
   JWT_SECRET=your_super_secret_jwt_key
   GEMINI_API_KEY=your_google_gemini_api_key
   ```
   Start the backend server:
   ```bash
   npm run dev
   ```

3. **Frontend Setup:**
   Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
   Start the development server:
   ```bash
   npm run dev
   ```

4. **Access the App:**
   Open your browser and navigate to `http://localhost:5173`. Register a new account to get started!

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
