# PhotoBooth App

## Overview
The PhotoBooth App is a mobile application built with React Native using Expo for the frontend and Hono for the backend. This application allows users to capture photos and view them in a gallery format. The project is structured to separate concerns between the frontend and backend, with shared types and configurations.

## Project Structure
```
photo-booth-app
├── frontend          # React Native frontend application
│   ├── app.json     # Expo configuration
│   ├── package.json  # Frontend dependencies and scripts
│   ├── tsconfig.json # TypeScript configuration for frontend
│   ├── babel.config.js # Babel configuration for frontend
│   ├── App.tsx      # Main entry point for the frontend application
│   ├── src          # Source code for the frontend
│   │   ├── assets   # Static assets (images, fonts)
│   │   ├── components # Reusable components
│   │   ├── screens   # Screen components (Camera and Gallery)
│   │   ├── navigation # Navigation setup
│   │   ├── hooks     # Custom hooks
│   │   ├── services  # API services
│   │   ├── utils     # Utility functions
│   │   └── types     # TypeScript types
│   └── README.md    # Documentation for the frontend
├── backend           # Hono backend application
│   ├── package.json  # Backend dependencies and scripts
│   ├── tsconfig.json # TypeScript configuration for backend
│   ├── src          # Source code for the backend
│   │   ├── index.ts  # Entry point for the backend
│   │   ├── app.ts    # Middleware and routes setup
│   │   ├── routes    # Photo handling routes
│   │   ├── controllers # Photo request handlers
│   │   ├── middleware # Authentication middleware
│   │   ├── services   # Photo storage services
│   │   └── types      # TypeScript types
│   └── README.md     # Documentation for the backend
├── shared            # Shared code between frontend and backend
│   ├── package.json  # Shared dependencies
│   ├── tsconfig.json # TypeScript configuration for shared code
│   └── src          # Shared source code
│       └── types     # Shared TypeScript types
├── docker            # Docker configurations
│   ├── docker-compose.yml # Docker Compose file
│   ├── backend.Dockerfile # Dockerfile for backend
│   └── frontend.Dockerfile # Dockerfile for frontend
├── .gitignore        # Git ignore file
└── README.md         # Overall documentation for the project
```

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- Expo CLI
- Docker (for containerized development)

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd photo-booth-app
   ```

2. Install frontend dependencies:
   ```
   cd frontend
   npm install
   ```

3. Install backend dependencies:
   ```
   cd backend
   npm install
   ```

4. (Optional) Install shared dependencies:
   ```
   cd shared
   npm install
   ```

### Running the Application

#### Frontend
To start the frontend application, navigate to the `frontend` directory and run:
```
npm start
```
This will launch the Expo development server.

#### Backend
To start the backend application, navigate to the `backend` directory and run:
```
npm start
```

#### Docker
To run the application using Docker, navigate to the `docker` directory and run:
```
docker-compose up
```

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.