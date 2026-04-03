# Shourya: AI Media Protection Platform

---

## What Website Had

1. Deepfake Detection Engine
2. Digital Fingerprint Registry
3. Secure Reporting Portal
5. Safety Hub
6. Legal Chatbot
7. Browser Extension

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion |
| Backend | Node.js + Express |
| AI Service | Python + FastAPI |
| Database | MongoDB |
| Auth | JWT |
| PDF Generation | pdfkit |

---

## Features

### Deepfake Detection
- AI-powered image/video analysis for deepfake detection
- Authenticity scoring with confidence percentages
- URL-based image scanning
- Real-time processing with results display

### Digital Fingerprint Registry
- User registration with photos
- Fingerprint generation for registered images
- Reverse image search against registered fingerprints
- Similarity scoring for matches
- Proactive protection alerts

### Secure Reporting Portal
- File upload with analysis
- Anonymous and confidential reporting modes
- Case history tracking

### Evidence Locker
- SHA-256 hashing for all uploaded files
- Chain of custody documentation
- PDF evidence reports with timestamps
- Secure file storage
- Evidence preservation guide

### Safety Hub
- Trusted contacts management
- Emergency alerts functionality
- Safety score calculator
- Location-based NGO finder
- Nearby police station locator
- Support resources with helplines (1091, 1930, 112, 181, 100)
- Legal rights information
- Mental health contacts and counseling directory

### Legal Chatbot
- AI-powered chatbot trained on BNS 2023 & IT Act 2000
- Step-by-step legal guidance
- Complaint generator for cybercrime
- Platform-specific complaint generator:
- YouTube complaint generator (for deepfake videos, harassment)
- Instagram complaint generator (for morphed content, unauthorized sharing)
- Facebook complaint generator (for fake profiles, deepfake posts)
- Takedown request generator
- Legal aid directory
- Timeline generator for case progression
- Rights awareness under POSH Act


## Step by Step Process

### Detection Pipeline:
1. User uploads image/video or provides URL
2. File validation & SHA-256 hash generation
3. Send to AI service for analysis
4. Receive authenticity score & confidence level
5. Display results with option to save evidence or report

### Reporting Flow:
1. User fills submission form (image upload, description, category)
2. System generates unique Case ID
3. Records SHA-256 hash of files
4. Creates audit log & stores in evidence database
5. User receives Case ID, emergency contacts & support resources

### Fingerprint Registration:
1. User registers & uploads photos
2. System generates digital fingerprint
3. Stores in MongoDB (searchable) + original photos in filesystem
4. For matching: extracts fingerprint → compares with registered fingerprints → returns similarity scores

### Legal Assistance Flow:
1. User explains situation to chatbot
2. Chatbot identifies relevant laws (BNS 2023, IT Act)
3. Generates step-by-step guidance
4. Creates ready-to-submit complaint document
5. Provides takedown request template if needed

### Location-Based Help Flow:
1. User shares location or enters area
2. System shows nearby NGOs, police stations, counseling centers
3. Displays contact details and directions
4. One-click call functionality
