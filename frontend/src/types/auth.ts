export interface User {
    id: number;
    email: string;
    username: string;
    first_name: string;
    last_name: string;
}

export interface AuthTokens {
    access: string;
    refresh: string;
}

export interface LoginResponse {
    message: string;
    user: User;
    tokens: AuthTokens;
}

export interface RegisterResponse {
    message: string;
    user: User;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    username: string;
    first_name: string;
    last_name: string;
    password: string;
    confirm_password: string;
}