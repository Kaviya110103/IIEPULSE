import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "https://backend.wingrootechnologies.com/api/";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});
console.log("API BASE URL:", API_BASE_URL);
console.log("AXIOS BASE URL:", api.defaults.baseURL);

api.interceptors.request.use(
  async (config) => {
    const isLoginRequest = config.url?.includes("auth/login/");
    const isRefreshRequest = config.url?.includes("auth/refresh/");

    if (!isLoginRequest && !isRefreshRequest) {
      const token = await AsyncStorage.getItem("access");

      if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes("auth/login/") &&
      !originalRequest?.url?.includes("auth/refresh/")
    ) {
      originalRequest._retry = true;

      try {
        const refresh = await AsyncStorage.getItem("refresh");

        if (!refresh) {
          await AsyncStorage.multiRemove(["access", "refresh", "user"]);
          return Promise.reject(error);
        }

        const response = await axios.post(
          `${API_BASE_URL}auth/refresh/`,
          { refresh },
          {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          }
        );

        const newAccess = response.data.access;

        await AsyncStorage.setItem("access", newAccess);

        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;

        return api(originalRequest);
      } catch (refreshError) {
        await AsyncStorage.multiRemove(["access", "refresh", "user"]);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const loginUser = async ({ username, password, user_type }) => {
  try {
    console.log("LOGIN URL:", `${API_BASE_URL}auth/login/`);
    console.log("LOGIN PAYLOAD:", {
      username,
      user_type,
      passwordLength: password?.length,
    });

    const response = await api.post("auth/login/", {
      username,
      password,
      user_type,
    });

    const data = response.data;

    await AsyncStorage.setItem("access", data.access);
    await AsyncStorage.setItem("refresh", data.refresh);
    await AsyncStorage.setItem("user", JSON.stringify(data));

    return {
      success: true,
      data,
    };
  } catch (err) {
    console.log("LOGIN STATUS:", err.response?.status);
    console.log("LOGIN DATA:", err.response?.data);
    console.log("LOGIN MESSAGE:", err.message);

    return {
      success: false,
      error: err.response?.data?.error || "Login failed",
      status: err.response?.status || null,
      data: err.response?.data || null,
    };
  }
};

export const logoutUser = async () => {
  await AsyncStorage.multiRemove(["access", "refresh", "user"]);
};

export default api;
