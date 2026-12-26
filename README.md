# 🚀 CampusConnect by Nitin

### Real-Time Video Conferencing Platform with AI-Powered Meeting Assistance

**CampusConnect by Nitin** is a full-stack real-time video conferencing platform built with the **MERN stack, WebRTC, and Socket.IO**. It enables users to create and join virtual meetings with real-time audio/video communication and an integrated **Aqua AI** meeting assistant for intelligent meeting support.

The project was designed to explore and implement real-time communication, peer-to-peer media streaming, scalable backend architecture, and AI integration in a practical production-oriented application.

---

## 🌐 Overview

CampusConnect by Nitin combines modern web technologies to provide a complete virtual meeting experience.

```text
                    ┌────────────────────────┐
                    │ CampusConnect by Nitin │
                    │     React Frontend     │
                    └───────────┬────────────┘
                               │
                    REST API / Socket.IO
                               │
              ┌────────────────▼────────────────┐
              │       Node.js + Express         │
              │          Backend                │
              └───────────────┬─────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
              ┌───────────┐       ┌─────────────┐
              │ MongoDB   │       │  Socket.IO  │
              │           │       │  Signaling  │
              └───────────┘       └──────┬──────┘
                                         │
                                  SDP / ICE Exchange
                                         │
                              ┌──────────▼─────────┐
                              │       WebRTC       │
                              │ Audio / Video      │
                              │ Peer Communication │
                              └────────────────────┘

                              ┌────────────────────┐
                              │      Aqua AI       │
                              │ Meeting Assistant  │
                              └────────────────────┘
```

---

# ✨ Key Features

## 🎥 Real-Time Video Conferencing

* Create and join meeting rooms
* Real-time audio and video communication
* WebRTC-based peer-to-peer media streaming
* Camera and microphone controls
* Dynamic participant management
* Seamless meeting exit

## ⚡ Real-Time Communication

* Socket.IO-based signaling
* Real-time participant events
* Meeting room synchronization
* Low-latency event communication
* WebRTC signaling through the backend

## 🤖 Aqua AI

**Aqua AI** is the integrated AI-powered meeting assistant designed to enhance productivity during virtual meetings.

It provides an intelligent interface that can be extended for capabilities such as:

* AI-powered meeting assistance
* Natural-language interaction
* Speech-based interaction
* Meeting information assistance
* Automated meeting insights
* Future support for summaries and action items

## 🖥️ Responsive UI

* Modern React-based interface
* Responsive layout
* Meeting-focused controls
* User-friendly interaction
* Desktop and mobile compatibility

---

# 🧠 Technical Highlights

The project demonstrates practical implementation of:

* **WebRTC** for peer-to-peer audio/video communication
* **Socket.IO** for real-time signaling and event communication
* **React.js** for the interactive frontend
* **Node.js + Express.js** for backend services
* **MongoDB + Mongoose** for data persistence
* **RESTful APIs** for client-server communication
* **OpenAI API** for AI-powered functionality
* **Speech Recognition API** for voice-based interaction
* **Git/GitHub** for version control
* Production-oriented deployment architecture

---

# 🛠️ Technology Stack

| Category           | Technologies                     |
| ------------------ | -------------------------------- |
| Frontend           | React.js, JavaScript, HTML5, CSS |
| Backend            | Node.js, Express.js              |
| Real-Time          | WebRTC, Socket.IO                |
| Database           | MongoDB, Mongoose                |
| AI                 | OpenAI API                       |
| Voice              | Speech Recognition API           |
| API Architecture   | RESTful APIs                     |
| Version Control    | Git, GitHub                      |
| Deployment         | Netlify, Render                  |
| Process Management | PM2                              |

---

# 🏗️ System Architecture

CampusConnect by Nitin uses a combination of **REST APIs, Socket.IO, and WebRTC**, where each technology has a specific responsibility.

### 1. Client Application

The React frontend handles:

* User interface
* Meeting controls
* Camera/microphone access
* WebRTC peer connections
* AI interaction
* API communication

### 2. Signaling Layer

Socket.IO is used for real-time signaling between participants.

```text
User A
   │
   │ Offer / ICE Candidate
   ▼
Socket.IO Server
   │
   │ Forward signaling data
   ▼
User B
   │
   │ Answer / ICE Candidate
   ▼
Socket.IO Server
   │
   ▼
User A
```

### 3. WebRTC Layer

After signaling is completed, WebRTC establishes the media connection.

```text
        WebRTC Connection

     ┌───────────┐
     │  User A   │
     └─────┬─────┘
           │
           │ Audio / Video
           │
           ▼
     ┌───────────┐
     │  User B   │
     └───────────┘
```

The media stream is handled directly through WebRTC rather than being continuously routed through the application server.

---

# 📁 Project Structure

```text
CampusConnect/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── assets/
│   │   └── App.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── socket/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

> Folder names may vary depending on the current implementation.

---

# ⚙️ Getting Started

## Prerequisites

Make sure the following are installed:

* Node.js
* npm
* Git
* MongoDB / MongoDB Atlas

---

## 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CampusConnect.git
cd CampusConnect
```

---

## 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

---

## 3. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

---

# 🔐 Environment Configuration

Create a `.env` file inside the backend directory.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

OPENAI_API_KEY=your_openai_api_key

CLIENT_URL=http://localhost:5173
```

> Environment variables may vary depending on the current implementation.

### Important

Never commit your `.env` file.

Add the following to `.gitignore`:

```text
.env
node_modules/
dist/
```

---

# ▶️ Run Locally

## Start Backend

```bash
cd backend
npm run dev
```

Backend:

```text
http://localhost:5000
```

## Start Frontend

```bash
cd frontend
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

# 🔌 API Architecture

CampusConnect by Nitin follows a RESTful backend architecture.

Example API organization:

```text
/api
│
├── /users
│
├── /meetings
│
├── /rooms
│
└── /ai
```

The exact routes depend on the current backend implementation.

---

# 🤖 Aqua AI Architecture

Aqua AI communicates through the backend so that sensitive API credentials are not exposed directly to the client.

```text
┌─────────────┐
│    User     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   React UI  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Node.js API │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   AI API    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ AI Response │
└─────────────┘
```

This architecture helps keep API credentials on the server side rather than exposing them in frontend code.

---

# 📸 Screenshots

Add your actual screenshots here:

```markdown
## 📸 Screenshots

### Landing Page
![CampusConnect by Nitin Landing Page](./screenshots/home.png)

### Meeting Room
![CampusConnect by Nitin Meeting Room](./screenshots/meeting-room.png)

### Aqua AI
![Aqua AI](./screenshots/aqua-ai.png)
```

Recommended screenshots:

* Landing page
* Create/join meeting
* Active video meeting
* Aqua AI
* Mobile responsive interface

---

# 🌍 Deployment

Recommended deployment architecture:

```text
                    GitHub
                       │
              ┌────────┴────────┐
              │                 │
              ▼                 ▼
          Netlify             Render
              │                 │
              ▼                 ▼
        React Frontend     Node.js Backend
                                │
                                ▼
                         MongoDB Atlas
```

### Frontend

Deploy the React application using:

* Netlify

### Backend

Deploy the Node.js/Express server using:

* Render

### Database

Use:

* MongoDB Atlas

---

# 🔒 Security

The application follows basic security practices including:

* Environment-based secret management
* Backend-side API key handling
* CORS configuration
* Request validation
* Secure database configuration
* `.env` exclusion from version control
* Separation of frontend and backend responsibilities

---

# 🚀 Future Enhancements

The following features can be added to further extend CampusConnect by Nitin:

* [ ] Screen sharing
* [ ] Meeting recording
* [ ] Real-time meeting transcription
* [ ] Automatic meeting summaries
* [ ] AI-generated action items
* [ ] AI meeting insights
* [ ] File sharing
* [ ] Meeting scheduling
* [ ] Calendar integration
* [ ] Improved authentication
* [ ] TURN server support
* [ ] Large-room optimization
* [ ] Push notifications
* [ ] Dedicated mobile application

---

# 📊 Performance & Scalability Considerations

For larger-scale deployments, the architecture can be extended with:

* TURN servers for reliable WebRTC connectivity
* Redis for distributed Socket.IO scaling
* Load balancing
* Connection management
* Rate limiting
* API caching
* Database indexing
* Horizontal backend scaling

---

# 🧪 Testing Checklist

Before production deployment, verify:

* Camera permissions
* Microphone permissions
* Meeting creation
* Meeting joining
* Multiple participants
* WebRTC connections
* Socket.IO events
* Connection/disconnection handling
* AI requests
* API failures
* Database operations
* Responsive UI
* Network interruptions

---

# 🎯 Project Objectives

CampusConnect by Nitin was developed to gain practical experience in:

1. Building real-time web applications
2. Implementing WebRTC-based communication
3. Designing Socket.IO signaling systems
4. Developing MERN-stack applications
5. Integrating AI into real-world applications
6. Designing RESTful APIs
7. Working with MongoDB and Mongoose
8. Deploying full-stack applications
9. Understanding production-oriented architecture

---

# 💡 Key Learning Outcomes

Through CampusConnect by Nitin, the project demonstrates hands-on experience with:

* Full-stack web development
* Real-time communication
* WebRTC peer-to-peer networking
* WebSocket-based signaling
* REST API development
* Database integration
* AI API integration
* Voice interaction
* Authentication and security concepts
* Cloud deployment
* Production architecture

---

# 🗺️ Roadmap

```text
[x] MERN application
[x] Video conferencing
[x] WebRTC integration
[x] Socket.IO integration
[x] Meeting rooms
[x] Aqua AI integration
[x] MongoDB integration
[x] Deployment architecture

[ ] Screen sharing
[ ] Meeting recording
[ ] Transcription
[ ] AI meeting summaries
[ ] AI action items
[ ] Advanced scalability
```

---

# 👨‍💻 Author

## Nitin


---

# ⭐ Support

If you found **CampusConnect by Nitin** interesting, consider giving the repository a ⭐.

---

## 📄 License

This project is developed for educational, learning, and portfolio purposes.
