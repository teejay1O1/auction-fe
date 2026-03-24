import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import leagueReducer from './leagueSlice';
import auctionReducer from './auctionSlice';
import chatReducer from './chatSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        leagues: leagueReducer,
        auction: auctionReducer,
        chat: chatReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
