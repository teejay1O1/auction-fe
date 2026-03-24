import api from './api';
import type { League } from '../types';

export const createLeague = async (tournamentId: string, auctionDateTime: string): Promise<League> => {
    const { data } = await api.post<League>('/api/leagues', { tournamentId, auctionDateTime });
    return data;
};

export const joinLeague = async (joinCode: string): Promise<League> => {
    const { data } = await api.post<League>('/api/leagues/join', { joinCode });
    return data;
};

export const getLeague = async (leagueId: string): Promise<League> => {
    const { data } = await api.get<League>(`/api/leagues/${leagueId}`);
    return data;
};

export const getUserLeagues = async (): Promise<League[]> => {
    const { data } = await api.get<League[]>('/api/leagues');
    return data;
};

export const startAuction = async (leagueId: string): Promise<{ message: string; league: League }> => {
    const { data } = await api.put<{ message: string; league: League }>(`/api/leagues/${leagueId}/start`);
    return data;
};

export const getAuctionState = async (leagueId: string) => {
    const { data } = await api.get(`/api/leagues/${leagueId}/auction/state`);
    return data;
};
