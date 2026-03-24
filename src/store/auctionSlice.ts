import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type {
    AuctionUIState,
    AuctionUpdatePayload,
    NewPlayerPayload,
    BidPlacedPayload,
    PlayerSoldPayload,
    PlayerUnsoldPayload
} from '../types';

const initialState: AuctionUIState = {
    currentPlayer: null,
    currentBid: 0,
    currentBidderId: null,
    timerEnd: 0,
    userMaxBid: 0,
    budget: 0, // Gets initialized from participants logic or API later
    roster: [],
    allPlayers: [],
    participants: [],
    status: 'idle',
    unsoldPlayers: []
};

const auctionSlice = createSlice({
    name: 'auction',
    initialState,
    reducers: {
        setAuctionState: (state, action: PayloadAction<AuctionUpdatePayload | null>) => {
            if (!action.payload) {
                // Return to idle state if no active auction
                return { ...initialState };
            }

            const p = action.payload;
            state.allPlayers = p.players;
            state.currentPlayer = p.players[p.currentPlayerIndex] || null;
            state.currentBid = p.currentBid;
            state.currentBidderId = p.currentBidderId;
            state.timerEnd = p.timerEndTime;
            state.userMaxBid = p.userMaxBid || 0;
            state.unsoldPlayers = p.unsoldPlayers;
            state.status = 'active';
        },

        setParticipantState: (state, action: PayloadAction<{ budget: number; roster: any[]; participants: any[] }>) => {
            state.budget = action.payload.budget;
            state.roster = action.payload.roster;
            state.participants = action.payload.participants;
        },

        newPlayerProvided: (state, action: PayloadAction<NewPlayerPayload>) => {
            const p = action.payload;
            state.currentPlayer = p.player;
            state.currentBid = p.currentBid;
            state.currentBidderId = p.currentBidder;
            state.timerEnd = p.timerEnd;
            state.userMaxBid = p.userMaxBid || 0;
        },

        bidPlaced: (state, action: PayloadAction<BidPlacedPayload>) => {
            state.currentBid = action.payload.bidAmount;
            state.currentBidderId = action.payload.bidderId;
            state.timerEnd = action.payload.newTimerEnd;
        },

        playerSold: (state, action: PayloadAction<PlayerSoldPayload>) => {
            // Handled primarily to stop the timer visually or show a toast
            // We don't reset currentPlayer yet, a new_player event will fire 3s later
            const { winnerId, winningBid, player } = action.payload;

            // Update participants list immediately for visual feedback
            const participantIndex = state.participants.findIndex(p => p.userId === winnerId);
            if (participantIndex !== -1) {
                state.participants[participantIndex].budget -= winningBid;
                state.participants[participantIndex].roster.push(player);
            }
        },

        playerUnsold: (state, action: PayloadAction<PlayerUnsoldPayload>) => {
            state.unsoldPlayers.push(action.payload.player);
        },

        auctionEndedRound1: (state) => {
            state.status = 'round1_ended';
            state.currentPlayer = null;
        },

        auctionEnded: (state) => {
            state.status = 'ended';
            state.currentPlayer = null;
        },

        clearAuctionState: () => initialState,
    },
});

export const {
    setAuctionState,
    setParticipantState,
    newPlayerProvided,
    bidPlaced,
    playerSold,
    playerUnsold,
    auctionEndedRound1,
    auctionEnded,
    clearAuctionState
} = auctionSlice.actions;

export default auctionSlice.reducer;
