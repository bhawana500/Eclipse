import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import { useAuthStore } from "@/store/auth.store";

type RefreshSubscriber = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
};

const SKIP_REFRESH_URLS = ["/auth/token/refresh/", "/auth/login/"];

let isRefreshing = false;

let refreshSubscribers: RefreshSubscriber[] = [];

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const subscribeToTokenRefresh = (
  resolve: (token: string) => void,
  reject: (error: unknown) => void
) => {
  refreshSubscribers.push({resolve, reject});
};

const notifyTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach(
    // {resolve} is destructuring means tae resolve property and give it to me as name of var called resolve its exaclyt this const resolve = subscriber.resolve;
    // means take resolve data and create varibale as well
    ({resolve}) => {
      resolve(token)
    }
  );

  refreshSubscribers=[];
}

const notifyTokenFailed = (error: unknown) => {
  refreshSubscribers.forEach(
    // {resolve} is destructuring means tae resolve property and give it to me as name of var called resolve its exaclyt this const resolve = subscriber.resolve;
    // means take resolve data and create varibale as well
    ({reject}) => {
      reject(error);
    }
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
      // error.config- It contains the configuration of the request that failed.

    // Never try to refresh for the refresh/login calls themselves: a 401 there
    // would queue behind its own in-flight refresh and hang forever.
    const isAuthEndpoint = SKIP_REFRESH_URLS.some(
      (url) => originalRequest?.url?.includes(url)
    );

    if ( !originalRequest || error.response?.status !== 401  || originalRequest._retry || isAuthEndpoint){
      return Promise.reject(error);
    }

    const refreshToken = useAuthStore.getState().refreshToken;

    if (!refreshToken) {
      useAuthStore.getState().clearAuth();

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        subscribeToTokenRefresh(resolve, reject);
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return axiosInstance(originalRequest);
      });
    }

    isRefreshing = true;

    try {
      const { default: authService } = await import("@/services/auth.service")
      const response = await authService.refresh(refreshToken);
      const newAccessToken = response.access;
      // backend rotates refresh tokens and blacklists the old one
      useAuthStore.getState().setTokens(newAccessToken, response.refresh ?? refreshToken);
      notifyTokenRefreshed(newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return axiosInstance(originalRequest);

    } catch (refreshError) {

      notifyTokenFailed(refreshError)
      useAuthStore.getState().clearAuth();

      return Promise.reject(refreshError);

    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;