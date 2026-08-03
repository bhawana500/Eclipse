import axiosInstance from "@/lib/axios";

import {
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RegisterResponse,
    User,
} from "@/types/auth";
import axios from "axios";


class AuthService {
    async register(data: RegisterRequest) {
        const response =  await axiosInstance.post<RegisterResponse>(
            "/auth/register/",
            data
        );

        return response.data;
    }


    async login(data: LoginRequest) {
        const response = await axiosInstance.post<LoginRequest>(
            "/auth/login/",
            data
        );
        return response.data;
    }


    async logout(refresh: string) {
        const response = await axiosInstance.post(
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
        const response = await axiosInstance.post(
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
        const response = await axiosInstance.post(
            "/auth/change-password/",
            data
        );

        return response.data;
    }


    async forgotPassword(email: string) {
        const response = await axiosInstance.post(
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
        const response = await axiosInstance.post(
            "/auth/reset-password/",
            data
        );

        return response.data;
    }
}

export default new AuthService();