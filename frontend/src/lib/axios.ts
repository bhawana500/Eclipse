import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import { useAuthStore } from "@/store/auth.store";

type RetryableRequestConfig = InternalAxiosRequestConfig & {_retry?: boolean};

let isRefreshing = false;
let refreshSubscribers: Array<(token: string)=>void> = [];

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const subscribeToTokenRefresh = (callback:(token: string) => void) => {
  refreshSubscribers.push(callback);
};

const notifyTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach(
    (callback) => callback(token)
  );

  refreshSubscribers=[];
}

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
      return new Promise((resolve, reject) => {
        subscribeToTokenRefresh(
          (token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;

            resolve( axiosInstance(originalRequest) );
          });
        void reject;
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const { default: authService } = await import("@/services/auth.service")
      const response = await authService.refresh(refreshToken);
      const newAccessToken = response.access;
      useAuthStore.getState().setAccessToken(newAccessToken);
      notifyTokenRefreshed(newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return axiosInstance(originalRequest);

    } catch (refreshError) {

      refreshSubscribers = [];
      useAuthStore.getState().clearAuth();

      return Promise.reject(refreshError);

    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;