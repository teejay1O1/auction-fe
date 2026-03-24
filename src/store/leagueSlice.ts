import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { getUserLeagues, getLeague, createLeague, joinLeague, startAuction } from '../services/leagueService';
import type { League } from '../types';

interface LeagueState {
    leagues: League[];
    currentLeague: League | null;
    loading: boolean;
    error: string | null;
}

const initialState: LeagueState = {
    leagues: [],
    currentLeague: null,
    loading: false,
    error: null,
};

export const fetchLeagues = createAsyncThunk('leagues/fetchAll', async (_, { rejectWithValue }) => {
    try {
        return await getUserLeagues();
    } catch (err: any) {
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch leagues');
    }
});

export const fetchLeagueById = createAsyncThunk('leagues/fetchById', async (id: string, { rejectWithValue }) => {
    try {
        return await getLeague(id);
    } catch (err: any) {
        return rejectWithValue(err.response?.data?.message || 'Failed to fetch league details');
    }
});

export const createNewLeague = createAsyncThunk(
    'leagues/create',
    async ({ tournamentId, auctionDateTime }: Record<string, string>, { rejectWithValue }) => {
        try {
            return await createLeague(tournamentId, auctionDateTime);
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to create league');
        }
    }
);

export const joinExistingLeague = createAsyncThunk(
    'leagues/join',
    async (joinCode: string, { rejectWithValue }) => {
        try {
            return await joinLeague(joinCode);
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to join league');
        }
    }
);

export const startLeagueAuction = createAsyncThunk(
    'leagues/startAuction',
    async (leagueId: string, { rejectWithValue }) => {
        try {
            const data = await startAuction(leagueId);
            return data.league;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Failed to start auction');
        }
    }
);

const leagueSlice = createSlice({
    name: 'leagues',
    initialState,
    reducers: {
        clearCurrentLeague: (state) => {
            state.currentLeague = null;
        },
        clearLeagueError: (state) => {
            state.error = null;
        },
        updateLeagueStatus: (state, action: PayloadAction<{ leagueId: string, status: League['status'] }>) => {
            if (state.currentLeague && state.currentLeague._id === action.payload.leagueId) {
                state.currentLeague.status = action.payload.status;
            }
            const league = state.leagues.find(l => l._id === action.payload.leagueId);
            if (league) {
                league.status = action.payload.status;
            }
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch Leagues
            .addCase(fetchLeagues.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLeagues.fulfilled, (state, action: PayloadAction<League[]>) => {
                state.loading = false;
                state.leagues = action.payload;
            })
            .addCase(fetchLeagues.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Fetch By Id
            .addCase(fetchLeagueById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLeagueById.fulfilled, (state, action: PayloadAction<League>) => {
                state.loading = false;
                state.currentLeague = action.payload;
            })
            .addCase(fetchLeagueById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Create League
            .addCase(createNewLeague.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createNewLeague.fulfilled, (state, action: PayloadAction<League>) => {
                state.loading = false;
                state.leagues.push(action.payload);
                state.currentLeague = action.payload;
            })
            .addCase(createNewLeague.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Join League
            .addCase(joinExistingLeague.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(joinExistingLeague.fulfilled, (state, action: PayloadAction<League>) => {
                state.loading = false;
                state.leagues.push(action.payload);
                state.currentLeague = action.payload;
            })
            .addCase(joinExistingLeague.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Start Auction
            .addCase(startLeagueAuction.fulfilled, (state, action: PayloadAction<League>) => {
                state.currentLeague = action.payload;
                const index = state.leagues.findIndex(l => l._id === action.payload._id);
                if (index !== -1) {
                    state.leagues[index] = action.payload;
                }
            });
    },
});

export const { clearCurrentLeague, clearLeagueError, updateLeagueStatus } = leagueSlice.actions;
export default leagueSlice.reducer;
