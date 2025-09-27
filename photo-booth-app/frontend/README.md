# PhotoBooth App - Frontend Documentation

## Overview

The PhotoBooth App is a React Native application built using Expo, designed to allow users to capture and view photos. This documentation provides an overview of the frontend structure, setup instructions, and usage guidelines.

## Project Structure

The frontend of the PhotoBooth App is organized as follows:

```
frontend/
├── app.json               # Configuration settings for the Expo application
├── package.json           # Lists dependencies and scripts for the frontend
├── tsconfig.json          # TypeScript configuration for the frontend
├── babel.config.js        # Babel configuration for modern JavaScript features
├── App.tsx                # Main entry point for the React Native application
└── src/                   # Source directory containing application code
    ├── assets/            # Static assets like images and fonts
    ├── components/        # Reusable components
    │   └── index.ts       # Exports all reusable components
    ├── screens/           # Screen components
    │   ├── CameraScreen.tsx # Component for capturing photos
    │   └── GalleryScreen.tsx # Component for displaying captured photos
    ├── navigation/        # Navigation setup
    │   └── index.tsx      # Defines routes between screens
    ├── hooks/             # Custom hooks
    │   └── useCamera.ts    # Hook for managing camera functionality
    ├── services/          # API request functions
    │   └── api.ts         # Functions for making API requests to the backend
    ├── utils/             # Utility functions
    │   └── index.ts       # Exports utility functions
    └── types/             # TypeScript types and interfaces
        └── index.ts       # Defines types used in the frontend
```

## Getting Started

### Prerequisites

- Node.js (version 14 or later)
- Expo CLI (install globally using `npm install -g expo-cli`)

### Installation

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

### Running the Application

To start the development server, run:
```
npm start
```

This will open the Expo developer tools in your browser. You can then run the app on an emulator or a physical device using the Expo Go app.

## Features

- **Camera Functionality**: Capture photos using the device camera.
- **Gallery View**: Display captured photos in a gallery format.
- **Navigation**: Seamless navigation between the camera and gallery screens.

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.