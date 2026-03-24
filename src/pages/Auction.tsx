import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { useAuth } from '../hooks/useAuth';
import { useAuction } from '../hooks/useAuction';
import { useTimer } from '../hooks/useTimer';
import { fetchLeagueById } from '../store/leagueSlice';

import PlayerCard from '../components/auction/PlayerCard';
import BidControls from '../components/auction/BidControls';
import RosterList from '../components/auction/RosterList';
import ChatBox from '../components/auction/ChatBox';
import AuctionStatus from '../components/auction/AuctionStatus';
import Timer from '../components/common/Timer';
import Button from '../components/common/Button';

const Auction: React.FC = () => {
    const { leagueId } = useParams<{ leagueId: string }>();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const { user } = useAuth();

    // Custom hooks handling socket IO and real-time state
    const { isConnected, auctionState, placeBid, sendChatMessage } = useAuction(leagueId);
    const { seconds, progress } = useTimer(auctionState.timerEnd);
    const { messages } = useSelector((state: RootState) => state.chat);
    const { currentLeague, loading } = useSelector((state: RootState) => state.leagues);

    const [showMobileChat, setShowMobileChat] = useState(false);

    // Fetch static league data if not already loaded
    useEffect(() => {
        if (leagueId && (!currentLeague || currentLeague._id !== leagueId)) {
            dispatch(fetchLeagueById(leagueId));
        }
    }, [dispatch, leagueId, currentLeague]);

    // Handle redirect if auction is over
    useEffect(() => {
        if (auctionState.status === 'ended' && currentLeague) {
            setTimeout(() => navigate(`/league/${currentLeague._id}/results`), 3000);
        }
    }, [auctionState.status, currentLeague, navigate]);

    if (loading || !currentLeague) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="spinner border-t-accent-500 w-16 h-16 border-4"></div>
            </div>
        );
    }

    // Calculate user-specific derived state
    const isMe = (userId: string | null) => userId === user?._id;
    const currentParticipant = auctionState.participants.find(p => p.userId === user?._id) ||
        // Fallback if websocket state not fully initialized yet
        currentLeague.participants.find(p => {
            const id = typeof p.userId === 'object' ? p.userId._id : p.userId;
            return id === user?._id;
        });

    const myBudget = currentParticipant?.budget || 0;
    // Fallback to league data for roster if websocket state roster is empty
    const myRosterIds = currentParticipant?.roster || [];

    // Hydrate roster objects from allPlayers if available or fallback
    const myRoster = auctionState.allPlayers.length > 0
        ? myRosterIds.map(id => typeof id === 'object' ? id : auctionState.allPlayers.find(p => p.playerId === id)).filter(Boolean) as any[]
        : [];

    const handleDisconnect = () => {
        if (window.confirm('Are you sure you want to leave the auction? Your future bids will be ignored.')) {
            navigate('/dashboard');
        }
    };

    const currentBidderName = auctionState.currentBidderId
        ? isMe(auctionState.currentBidderId)
            ? 'You'
            : currentLeague.participants.find(p => {
                const id = typeof p.userId === 'object' ? p.userId._id : p.userId;
                return id === auctionState.currentBidderId;
            })?.teamName || 'Someone'
        : null;

    return (
        <div className="min-h-screen bg-surface-950 flex flex-col pt-4 px-4 md:px-6 pb-6 animate-fade-in relative overflow-hidden">
            {/* Dynamic Background */}
            <div className="absolute top-0 right-1/4 w-[800px] h-[800px] bg-primary-600/5 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-accent-600/5 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Header */}
            <header className="flex justify-between items-center mb-6 z-10">
                <div className="flex items-center gap-4">
                    <Button variant="secondary" onClick={handleDisconnect} className="bg-surface-800/80 p-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                            <polyline points="16 17 21 12 16 7"></polyline>
                            <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                    </Button>
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold text-surface-50 m-0 leading-tight flex items-center gap-3">
                            {typeof currentLeague.tournamentId === 'object' ? currentLeague.tournamentId.name : 'Auction Room'}
                            {!isConnected && (
                                <span className="badge bg-danger-500/10 text-danger-400 border border-danger-500/30">
                                    Reconnecting...
                                </span>
                            )}
                        </h1>
                    </div>
                </div>

                <div className="glass-card px-4 py-2 border-primary-500/30 bg-primary-900/10 hidden md:flex items-center gap-3">
                    <span className="text-sm text-surface-400 uppercase tracking-widest font-semibold flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-success-500 animate-pulse' : 'bg-danger-500'}`}></div>
                        System Status
                    </span>
                    <span className={`font-mono font-bold ${isConnected ? 'text-success-400' : 'text-danger-400'}`}>
                        {isConnected ? 'ONLINE' : 'OFFLINE'}
                    </span>
                </div>

                <button
                    className="md:hidden glass-card p-2 text-surface-300"
                    onClick={() => setShowMobileChat(!showMobileChat)}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="17 8 12 3 7 8"></polyline>
                        <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                </button>
            </header>

            {/* Main Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 z-10 w-full max-w-[1600px] mx-auto">

                {/* Left Sidebar (Roster & Status) */}
                <div className="hidden lg:flex lg:col-span-3 flex-col gap-6 h-[calc(100vh-8rem)]">
                    <div className="flex-1 min-h-0">
                        <RosterList roster={myRoster} budget={myBudget} />
                    </div>
                    <div className="flex-[0.6] min-h-0">
                        <AuctionStatus
                            status={auctionState.status}
                            participants={auctionState.participants}
                            unsoldPlayersCount={auctionState.unsoldPlayers.length}
                            totalPlayers={auctionState.allPlayers.length}
                            currentPlayerIndex={Math.max(0, auctionState.allPlayers.findIndex(p => p.playerId === auctionState.currentPlayer?.playerId))}
                        />
                    </div>
                </div>

                {/* Center Main Area (Player & Bidding) */}
                <div className="lg:col-span-6 flex flex-col gap-6">
                    <PlayerCard player={auctionState.currentPlayer} />

                    <div className="relative mt-2">
                        {/* Countdown Timer overlapping the cards */}
                        {auctionState.currentPlayer && auctionState.status === 'active' && (
                            <div className="absolute left-1/2 -top-12 -translate-x-1/2 z-20">
                                <Timer seconds={seconds} progress={progress} size="lg" />
                            </div>
                        )}

                        {auctionState.currentPlayer && (
                            <div className="pt-20"> {/* Padding to offset the overlapping timer */}

                                {/* Current Bidder info */}
                                <div className="text-center mb-6">
                                    {currentBidderName ? (
                                        <div className="inline-block glass-card px-6 py-2 rounded-full border-primary-500/30 text-surface-200">
                                            Highest Bid by <span className="text-primary-400 font-bold ml-1">{currentBidderName}</span>
                                        </div>
                                    ) : (
                                        <div className="inline-block glass-card px-6 py-2 rounded-full border-dashed text-surface-400 italic">
                                            Waiting for first bid...
                                        </div>
                                    )}
                                </div>

                                <BidControls
                                    currentBid={auctionState.currentBid}
                                    basePrice={auctionState.currentPlayer.basePrice}
                                    userMaxBid={auctionState.userMaxBid}
                                    currentBidderId={auctionState.currentBidderId}
                                    currentUserId={user?._id || ''}
                                    onPlaceBid={(amount) => placeBid(auctionState.currentPlayer!.playerId, amount)}
                                    disabled={!isConnected || auctionState.status !== 'active' || seconds === 0}
                                />
                            </div>
                        )}

                        {auctionState.status === 'round1_ended' && (
                            <div className="glass-card p-12 text-center text-surface-200 h-64 flex flex-col justify-center border-warning-500/30">
                                <h3 className="text-2xl font-bold text-warning-400 mb-2">Round 1 Ended</h3>
                                <p>Waiting for admin to process unsold players or finalize...</p>
                            </div>
                        )}

                        {auctionState.status === 'ended' && (
                            <div className="glass-card p-12 text-center text-surface-200 h-64 flex flex-col justify-center border-success-500/30">
                                <h3 className="text-3xl font-bold text-success-400 mb-2">Auction Finished!</h3>
                                <p>Redirecting to results...</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Sidebar (Chat) */}
                <div className={`
          lg:col-span-3 flex-col h-[calc(100vh-8rem)]
          ${showMobileChat ? 'fixed inset-4 z-50 bg-surface-950 flex' : 'hidden lg:flex'}
        `}>
                    {showMobileChat && (
                        <div className="flex justify-between items-center mb-4 lg:hidden">
                            <h2 className="text-xl font-bold">Auction Chat</h2>
                            <Button variant="secondary" onClick={() => setShowMobileChat(false)}>Close</Button>
                        </div>
                    )}
                    <div className="h-full">
                        <ChatBox
                            messages={messages}
                            currentUserId={user?._id || ''}
                            onSendMessage={sendChatMessage}
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Auction;
