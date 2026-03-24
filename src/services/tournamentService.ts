import api from './api';
import type { Tournament } from '../types';

export const getTournaments = async (): Promise<Tournament[]> => {
    const { data } = await api.get<Tournament[]>('/api/tournaments');
    return data;
};
