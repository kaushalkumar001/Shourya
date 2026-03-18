# SHE-SHIELD - AI Media Protection & Rapid Response Platform

## Overview
A secure AI-powered platform for college campuses in India that helps female students detect deepfake/morphed content, report abuse anonymously, and get legal + emotional support.

## Project Structure

```
she-shield/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   └── assets/         # Static assets
│   └── public/
├── server/                 # Node.js Backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # MongoDB models
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utilities
│   │   └── config/         # Configuration
│   └── uploads/            # File uploads
├── ai-service/             # Python AI Microservice
│   ├── src/
│   │   ├── models/         # AI models
│   │   ├── routes/         # API routes
│   │   ├── services/       # AI services
│   │   └── utils/          # Utilities
│   └── tests/
├── extensions/
│   └── chrome-extension/   # Chrome extension
└── docs/                   # Documentation
```

## Tech Stack

- **Frontend**: React.js, Tailwind CSS
- **Backend**: Node.js (Express), REST API
- **AI**: Python (FastAPI), PyTorch, TensorFlow
- **Database**: MongoDB
- **Storage**: AWS S3 (encrypted)
- **Security**: JWT, E2E encryption, SHA-256

## Features

1. Deepfake Detection Engine
2. Secure Reporting Portal
3. Evidence Locker (Legal Ready)
4. Mental Health & Legal Support
5. Digital Fingerprinting
6. Reverse Image Search
7. Chrome Extension
8. Public URL Scan

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB
- AWS Account (for S3)

### Installation

1. Clone the repository
2. Install dependencies for each service
3. Configure environment variables
4. Run services

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh

### Analysis
- POST /api/analysis/upload
- GET /api/analysis/:id
- GET /api/analysis/history

### Cases
- POST /api/cases/create
- GET /api/cases/:id
- GET /api/cases/list
- PUT /api/cases/:id/status

## Security

- All files encrypted before storage
- SHA-256 hash generated for each file
- JWT-based authentication
- Rate limiting enabled
- Input validation & sanitization

## Legal Compliance

- IT Act 2000 compliant
- Only user-triggered scans
- No private data scraping
- Anonymous reporting option

## License

MIT License
