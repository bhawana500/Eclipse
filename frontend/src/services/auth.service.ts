import axiosInstance from "@/lib/axios";

import {
    LoginRequest,
    LoginResponse,
    MessageResponse,
    RefreshResponse,
    RegisterRequest,
    RegisterResponse,
    User,
} from "@/types/auth";


class AuthService {
    async register(data: RegisterRequest) {
        const response =  await axiosInstance.post<RegisterResponse>(
            "/auth/register/",
            data
        );

        return response.data;
    }


    async login(data: LoginRequest) {
        const response = await axiosInstance.post<LoginResponse>(
            "/auth/login/",
            data
        );
        return response.data;
    }


    async logout(refresh: string) {
        const response = await axiosInstance.post<MessageResponse>(
            "/auth/logout/",
            {
                refresh,
            }
        );

        return response.data
    }


    async me() {
        const response = await axiosInstance.get<User>(
            "/auth/me/"
        );
        
        return response.data;
    }


    async refresh(refresh: string) {
        const response = await axiosInstance.post<RefreshResponse>(
            "/auth/token/refresh/",
            {
                refresh,
            }
        );

        return response.data;
    }


    async changePassword(data: {
        current_password: string;
        new_password: string;
        confirm_password: string;
    }) {
        const response = await axiosInstance.post<MessageResponse>(
            "/auth/change-password/",
            data
        );

        return response.data;
    }


    async forgotPassword(email: string) {
        const response = await axiosInstance.post<MessageResponse>(
            "/auth/forgot-password/",
            {
                email,
            }
        );

        return response.data;
    }


    async resetPassword(data: {
        uid: string;
        token: string;
        new_password: string;
        confirm_password: string;
    }) {
        const response = await axiosInstance.post<MessageResponse>(
            "/auth/reset-password/",
            data
        );

        return response.data;
    }
}

const authService = new AuthService();
export default authService;