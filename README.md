🌍 CivicQuest – A Voice-First Civic Engagement Platform

Your Voice. Your Community. Your Impact.

📌 About the Project

CivicQuest is a voice-first civic engagement platform designed to encourage citizens to participate in neighbourhood improvement activities through simple and accessible digital interactions.

Traditional digital platforms often depend on typing, reading, and navigating multiple screens. CivicQuest provides a voice-based interface that allows users to express civic-related requests, explore community missions, and track their participation.

The application combines browser-based speech technologies, multilingual interaction, civic mission management, Firebase services, and gamification to create an engaging civic participation experience.

🚨 Problem Statement

Citizens may face several challenges when participating in civic activities:

- Dependence on text-based digital interfaces.
- Language barriers in digital communication.
- Difficulty discovering meaningful neighbourhood activities.
- Limited engagement in community improvement initiatives.
- Lack of motivation to participate consistently.
- Complicated digital experiences for beginners.

💡 Our Solution

CivicQuest introduces a voice-first approach to civic engagement.

Users can speak or type their requests, receive relevant civic mission suggestions, explore neighbourhood activities, submit photo-based evidence, and monitor their achievements.

The platform aims to make community participation simpler, more interactive, and accessible.

✨ Key Features

1. 🎙️ Voice Studio

- Microphone-based voice recording.
- Browser speech recognition.
- Voice transcript display.
- Spoken responses using text-to-speech.
- Text input as an alternative.
- Local keyword-based civic intent recognition.
- Gemini-powered voice and text processing through the backend API.

2. 🌐 Multilingual Interaction

- English language interface and responses.
- Hindi language interface and responses.
- Telugu language interface and responses.
- Language selection for voice interactions.
- Localized mission titles and sample conversations.

3. 🏙️ Civic Mission Board

- Explore neighbourhood civic missions.
- Search missions by name or description.
- Filter missions by category.
- View mission details and completion status.

Available mission categories:

- Waste Management and Recycling.
- Water Conservation.
- Public Space Improvement.
- Energy Conservation.

4. 📸 Photo-Based Evidence Submission

- Upload photographs for civic missions.
- Add descriptions of completed activities.
- Review mission verification criteria.
- Submit activity evidence.
- Receive mission completion feedback and XP rewards.

5. 🏘️ Neighbourhood Hub

- Explore collaborative neighbourhood drives.
- Join or leave community drives.
- Contribute to drive progress.
- View neighbourhood and ward standings.
- Monitor community participation progress.

6. 👤 Citizen Profile Management

- Google sign-in and sign-out.
- Edit citizen display name.
- Select ward or neighbourhood.
- Update city information.
- Choose preferred language.
- View personal civic information.

7. 🏆 Impact Ledger and Achievements

- Track experience points (XP).
- View citizen levels.
- Monitor activity streaks.
- Track completed missions.
- View waste diversion and water conservation metrics.
- Explore achievement badges.
- View seven-day activity history.

8. 🔥 Gamification System

- XP rewards for civic activities.
- Citizen levels and progress.
- Achievement-based badges.
- Daily activity streaks.
- Ward-level rankings.

🔄 How CivicQuest Works

1. Open the CivicQuest application.
2. Select your preferred language.
3. Enter the Voice Studio.
4. Activate the microphone or use text input.
5. Express your civic-related request.
6. Receive a relevant response or mission suggestion.
7. Explore the recommended civic mission.
8. Submit a photograph and description as evidence.
9. Track your XP, achievements, and participation.

🛠️ Technology Stack

Technology| Purpose
React| Frontend development
TypeScript| Type-safe application development
Vite| Frontend development and build tool
Google Gemini API| AI-powered backend processing
Node.js| Backend runtime
Express.js| Backend API development
Firebase Authentication| Google sign-in
Cloud Firestore| Citizen profile and submission data
Web Speech API| Browser-based speech recognition
Speech Synthesis API| Spoken responses
HTML and CSS| Application structure and styling
Lucide React| Interface icons

🧠 AI Integration

CivicQuest includes a Gemini-powered backend integration using Google's Gemini API.

The backend includes:

- Voice conversation processing.
- Text-based conversation processing.
- Citizen profile and mission context.
- AI-generated civic responses.
- Audio response generation.

The application also includes local keyword-based civic intent recognition as a fallback for supported interactions.

Deployment note: The current GitHub Pages deployment uses browser-based voice processing and local fallback logic. The Gemini backend is included in the repository but requires a separately deployed and connected backend to power the live website.

🌱 Social Impact

CivicQuest aims to encourage citizens to take an active role in improving their surroundings.

The platform focuses on:

- Promoting responsible waste management.
- Encouraging water conservation.
- Supporting public-space improvement activities.
- Increasing awareness of civic responsibilities.
- Encouraging neighbourhood collaboration.
- Making digital civic participation more accessible.
- Motivating citizens through achievements and progress tracking.

🔮 Future Enhancements

- Deploying and connecting the Gemini backend to the live application.
- Expanding support for additional regional languages.
- Integration with official municipal complaint systems.
- Real-time civic issue tracking.
- Location-aware mission recommendations.
- Improved offline accessibility.
- Advanced AI-powered evidence verification.
- Real-world community impact reporting.

🎯 Our Vision

Our vision is to make civic participation easier through voice technology and encourage people to contribute towards cleaner, safer, and better neighbourhoods.

We believe that every citizen should have an opportunity to make a difference.

A simple voice can inspire meaningful community action.

🔗 Project Links

- Live Demo: https://nishiundru.github.io/civicquest
- GitHub Repository: https://github.com/nishiundru/civicquest

📂 Project Structure

civicquest/
│
├── src/
│   ├── components/
│   │   ├── VoiceStudio.tsx
│   │   ├── MissionBoard.tsx
│   │   ├── NeighbourhoodHub.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── EvidenceModal.tsx
│   │   └── ImpactAndBadges.tsx
│   │
│   ├── data/
│   │   └── civicData.ts
│   │
│   ├── services/
│   │   └── citizenStore.ts
│   │
│   ├── utils/
│   │   ├── voiceEngine.ts
│   │   └── verificationEngine.ts
│   │
│   ├── App.tsx
│   └── firebase.ts
│
├── server.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── firestore.rules
└── README.md

🏷️ Project Information

- Project Name: CivicQuest
- Domain: Artificial Intelligence
- Focus Area: Voice-First Technology
- Application: Civic Engagement
- AI Integration: Google Gemini
- Frontend: React and TypeScript
- Backend: Node.js and Express
- Database: Firebase Firestore

---

CivicQuest – Your Voice. Your Community. Your Impact. 🌍
