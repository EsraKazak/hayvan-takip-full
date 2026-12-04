import { axiosClient } from "./axiosClient";

export interface AuthResponse {
  token: string | null;
  userId: number;
  fullName: string;
  email: string;
  farmName: string | null;
  role: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  farmName?: string;
}

export const authApi = {
  login: async (data: LoginPayload): Promise<AuthResponse> => {
    const res = await axiosClient.post<AuthResponse>("/auth/login", data);
    return res.data;
  },

  register: async (data: RegisterPayload): Promise<AuthResponse> => {
    const res = await axiosClient.post<AuthResponse>("/auth/register", data);
    return res.data;
  },

  getMe: async (): Promise<AuthResponse> => {
    const res = await axiosClient.get<AuthResponse>("/auth/me");
    return res.data;
  },
};
