# Sokoon - A Space for Music

Sokoon is a full-stack music streaming web application built around Indian music. Listeners can browse and play published songs, while artists can register, create a profile, upload tracks and control when they are published. "Sokoon" means peace and calm, and the interface is designed around that idea: warm editorial typography, generous whitespace and a light and a dark theme.

> **Status:** In development. The core listener and artist features work; items listed under [Roadmap](#roadmap) are planned and not built yet.

<!-- Add 2-3 screenshots here, for example:
![Home page](./screenshots/home.png)
![Artist upload](./screenshots/upload.png)
-->

## Features

**Authentication and security**

- Separate registration flows for listeners and artists
- JWT authentication delivered through HTTP-only cookies
- Passwords hashed with bcrypt
- Role-based access control, so artists can only manage their own music
- Rate limiting on authentication routes, centralized error handling and environment variable validation

**For artists**

- Create and update an artist profile (name, bio, profile image, cover image)
- Upload audio files with metadata such as title and genre
- Publish and unpublish tracks, and delete their own uploads

**For listeners**

- Browse the public catalogue of published songs
- Search by song title, artist or genre
- Music player with play/pause, previous/next, seek, volume, mute, shuffle and repeat
- Playback queue
- Curated collections on the home page (for example Retro Classics, Chill Hindi, Late Night)
- Daylight and After Hours themes

## Tech Stack

| Layer         | Technologies                                                                       |
| ------------- | ---------------------------------------------------------------------------------- |
| Frontend      | React.js, Vite, Tailwind CSS, Framer Motion, React Router DOM, Axios, Lucide React |
| Backend       | Node.js, Express.js, JWT, bcryptjs, Multer                                         |
| Database      | MongoDB (MongoDB Atlas) with Mongoose                                              |
| Media storage | ImageKit (audio files and images)                                                  |
| Tools         | Git, GitHub, Postman, VS Code                                                      |

## Architecture

Sokoon follows a client-server architecture with four layers:

1. **Presentation layer:** React frontend with the UI, routing and music player
2. **Application layer:** Express REST API with authentication, authorization and business logic
3. **Data layer:** MongoDB with Mongoose models for users, artist profiles and music
4. **Media layer:** ImageKit stores audio and images; the database keeps their URLs and file IDs

**Request flow:** React sends a request through Axios, Express applies middleware and authentication, the controller runs the logic, Mongoose reads or writes MongoDB, ImageKit handles uploads when needed, and the JSON response updates the UI.

**Data models**

- **User:** name, email, password hash, role
- **ArtistProfile:** user reference, artist name, bio, images, genres, verification status
- **Music:** title, artist reference, audio URL, cover image, duration, genre, publication status, ImageKit file ID

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- A MongoDB database (local or MongoDB Atlas)
- An ImageKit account

### 1. Clone the repository

```bash
git clone https://github.com/amaan051003/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Set up the backend

```bash
cd backend        # use your actual backend folder name
npm install
```

Create a `.env` file in the backend folder. Rename the variables to match your code:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
```

Start the server:

```bash
npm run dev       # or: npm start, depending on your package.json
```

### 3. Set up the frontend

```bash
cd frontend       # use your actual frontend folder name
npm install
npm run dev
```

The app runs at the local URL that Vite prints in the terminal (usually `http://localhost:5173`).

> Never commit your `.env` file. Add it to `.gitignore`.

## Usage

**As a listener:** register, log in, then browse, search and play songs from the home page.

**As an artist:** register through the artist flow, complete your profile, upload a track with its details, then publish it so it appears in the public catalogue.

## Roadmap

- [ ] Global player that keeps playing while navigating between pages
- [ ] Playlist management (create, edit, delete)
- [ ] Liked songs and listening history saved in the backend
- [ ] Artist dashboard with analytics and profile editing
- [ ] Public artist profile pages
- [ ] Search for artists, albums and playlists
- [ ] Recommendations by genre, mood and listening history
- [ ] Pagination, caching and code splitting for performance
- [ ] Production deployment

## Author

**Mohd Amaan Khan**
B.Tech Information Technology, Chameli Devi Group of Institutions, Indore

- GitHub: [github.com/amaan051003](https://github.com/amaan051003)
- LinkedIn: [linkedin.com/in/amaan051003](https://linkedin.com/in/amaan051003)
- Email: amaankhan06043@gmail.com
