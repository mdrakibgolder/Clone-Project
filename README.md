# Netflix x Instagram Clone (Next.js + Firebase + TMDB)

A responsive streaming-social clone built with:

- Next.js (App Router, TypeScript)
- Tailwind CSS
- Firebase (Google OAuth + Firestore)
- TMDB API (browse + search)

## Features

- Google OAuth sign-in via Firebase Auth
- Browse trending TMDB movies and TV shows
- Search TMDB content
- Watch button (opens TMDB detail page)
- Like and Save actions persisted in Firestore
- Liked and Saved tabs
- Infinite scroll feed
- Responsive layout for mobile and desktop

## 1) Install

```bash
npm install
```

## 2) Environment Variables

Copy `.env.example` to `.env.local` and fill values.

```bash
cp .env.example .env.local
```

Required values:

- `TMDB_API_KEY` or `TMDB_API_READ_ACCESS_TOKEN`
- Firebase web app variables (`NEXT_PUBLIC_FIREBASE_*`)

## 3) Firebase Setup

1. Create Firebase project
2. Enable Authentication > Google provider
3. Create Firestore Database
4. Add your app's localhost domain in Firebase Auth authorized domains

Suggested Firestore rules for user media actions:

```txt
rules_version = '2';
service cloud.firestore {
	match /databases/{database}/documents {
		match /users/{userId}/mediaActions/{docId} {
			allow read, write: if request.auth != null && request.auth.uid == userId;
		}
	}
}
```

## 4) Run

```bash
npm run dev
```

Then open http://localhost:3000

## Scripts

- `npm run dev`
- `npm run lint`
- `npm run build`
- `npm run start`
