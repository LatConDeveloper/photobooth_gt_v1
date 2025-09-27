// This file defines TypeScript types and interfaces used in the frontend application.

export interface Photo {
    id: string;
    uri: string;
    createdAt: Date;
}

export interface User {
    id: string;
    name: string;
    email: string;
}

export interface ApiResponse<T> {
    data: T;
    message: string;
    success: boolean;
}