import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSocket } from './useSocket';
import type { RootState } from '../store';
import toast from 'react-hot-toast';
import {
    setAuctionState,
    newPlayerProvided,
    bidPlaced,
    playerSold,
    playerUnsold,
    auctionEndedRound1,
    auctionEnded
} from '../store/auctionSlice';
import { addMessage } from '../store/chatSlice';

export const useAuction = (leagueId: string | undefined) => {
    const { socket, isConnected } = useSocket();
    const dispatch = useDispatch();
    const auctionState = useSelector((state: RootState) => state.auction);

    useEffect(() => {
        if (!socket || !isConnected || !leagueId) return;

        // Join room
        socket.emit('join_auction', { leagueId });

        // Listeners
        socket.on('auction_update', (data) => {
            dispatch(setAuctionState(data));
        });

        socket.on('new_player', (data) => {
            dispatch(newPlayerProvided(data));
            toast.success(`New player on the block: ${data.player.name}`);
        });

        socket.on('bid_placed', (data) => {
            dispatch(bidPlaced(data));
        });

        socket.on('player_sold', (data) => {
            dispatch(playerSold(data));
            toast.success(`${data.player.name} sold!`);
        });

        socket.on('player_unsold', (data) => {
            dispatch(playerUnsold(data));
            toast.error(`${data.player.name} went unsold.`);
        });

        socket.on('auction_ended_round1', (data) => {
            dispatch(auctionEndedRound1());
            toast(data.message, { icon: 'ℹ️' });
        });

        socket.on('auction_ended', (data) => {
            dispatch(auctionEnded());
            toast.success(data.message);
        });

        socket.on('chat_message', (data) => {
            dispatch(addMessage(data));
        });

        socket.on('bid_error', (data) => {
            toast.error(data.message);
        });

        return () => {
            socket.off('auction_update');
            socket.off('new_player');
            socket.off('bid_placed');
            socket.off('player_sold');
            socket.off('player_unsold');
            socket.off('auction_ended_round1');
            socket.off('auction_ended');
            socket.off('chat_message');
            socket.off('bid_error');
        };
    }, [socket, isConnected, leagueId, dispatch]);

    // Actions
    const placeBid = useCallback((playerId: string, bidAmount: number) => {
        if (socket && isConnected) {
            socket.emit('place_bid', { leagueId, playerId, bidAmount });
        }
    }, [socket, isConnected, leagueId]);

    const sendChatMessage = useCallback((message: string) => {
        if (socket && isConnected) {
            socket.emit('chat_message', { leagueId, message });
        }
    }, [socket, isConnected, leagueId]);

    return {
        isConnected,
        auctionState,
        placeBid,
        sendChatMessage,
    };
};
