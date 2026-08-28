import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import { useAuthStore } from "@/store/auth.store";
import authService from "@/services/auth.service";
import { responseCookiesToRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = 
    useAuthStore.getState().accessToken;

    if(accessToken) {
      config.headers.Authorization = 
        `Bearer ${accessToken}`;
    }

    return config;
  }
);

let isRefreshing = false;

let refreshSubscribers: Array<(token: string)=>void> = [];

const subscribeToTokenRefresh = (callback:(token: string) => void) => {
  refreshSubscribers.push(callback);
};

const notifyTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach(
    (callback) => callback(token)
  );

  refreshSubscribers=[];
}

axiosInstance.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = 
      error.config as (InternalAxiosRequestConfig & { _retry?: boolean}) | undefined;

    if ( !originalRequest || error.response?.status !== 401  || originalRequest._retry){
      return Promise.reject(error);
    }

    const refreshToken = useAuthStore.getState().refreshToken;

    if (!refreshToken) {
      useAuthStore.getState().clearAuth();

      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve) => {
        subscribeToTokenRefresh(
          (token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;

            resolve( axiosInstance(originalRequest) );
          }
        );
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await authService.refresh(refreshToken);
      const newAccessToken = response.access;
      useAuthStore.getState().setAccessToken(newAccessToken);
      notifyTokenRefreshed(newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return axiosInstance(originalRequest);

    } catch (refreshError) {

      useAuthStore.getState().clearAuth();
      refreshSubscribers = [];

      return Promise.reject(refreshError);

    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;