import api from './api';
import type { AuthResponse } from '../types';

export const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/api/auth/login', { email, password });
    return data;
};

export const registerUser = async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/api/auth/register', { name, email, password });
    return data;
};
