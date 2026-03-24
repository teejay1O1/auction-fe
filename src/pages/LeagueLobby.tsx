import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { fetchLeagueById, startLeagueAuction } from '../store/leagueSlice';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { formatDateTime } from '../utils/formatDate';
import ParticipantList from '../components/league/ParticipantList';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

const LeagueLobby: React.FC = () => {
    const { leagueId } = useParams<{ leagueId: string }>();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const { user } = useAuth();

    // Need raw socket connection just to listen for the start event
    // Actual auction logic uses useAuction hook in the Auction page
    const { socket, isConnected } = useSocket();
    const [copied, setCopied] = useState(false);
    const [starting, setStarting] = useState(false);

    const { currentLeague, loading, error } = useSelector((state: RootState) => state.leagues);

    useEffect(() => {
        if (leagueId) {
            dispatch(fetchLeagueById(leagueId));
        }
    }, [dispatch, leagueId]);

    useEffect(() => {
        if (socket && isConnected && leagueId) {
            // Small hack: temporarily join the room to listen for the start event
            // We will actually join it formally in the Auction page
            socket.emit('join_auction', { leagueId });

            const handleAuctionStarted = () => {
                toast.success('The auction has started!');
                navigate(`/league/${leagueId}/auction`);
            };

            socket.on('auction_started', handleAuctionStarted);

            return () => {
                socket.off('auction_started', handleAuctionStarted);
            };
        }
    }, [socket, isConnected, leagueId, navigate]);

    // Handle immediate redirection if already active or completed
    useEffect(() => {
        if (currentLeague) {
            if (currentLeague.status === 'active') {
                navigate(`/league/${currentLeague._id}/auction`, { replace: true });
            } else if (currentLeague.status === 'completed') {
                navigate(`/league/${currentLeague._id}/results`, { replace: true });
            }
        }
    }, [currentLeague, navigate]);

    if (loading && !currentLeague) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="spinner border-t-primary-500 w-16 h-16 border-4"></div>
            </div>
        );
    }

    if (error || !currentLeague) {
        return (
            <div className="page-container flex flex-col items-center justify-center min-h-[60vh]">
                <h2 className="text-2xl text-danger-500 mb-4">Error loading league</h2>
                <p className="text-surface-400 mb-6">{error || 'League not found'}</p>
                <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
            </div>
        );
    }

    const isCreator = typeof currentLeague.createdBy === 'object'
        ? currentLeague.createdBy._id === user?._id
        : currentLeague.createdBy === user?._id;

    const tournamentName = typeof currentLeague.tournamentId === 'object'
        ? currentLeague.tournamentId.name
        : 'Tournament';

    const handleCopyCode = () => {
        navigator.clipboard.writeText(currentLeague.joinCode);
        setCopied(true);
        toast.success('Join code copied to clipboard!');
        setTimeout(() => setCopied(false), 3000);
    };

    const handleStartAuction = async () => {
        if (window.confirm('Are you sure you want to start the auction? No more participants can join once started.')) {
            setStarting(true);
            try {
                await dispatch(startLeagueAuction(currentLeague._id)).unwrap();
                // The socket 'auction_started' listener will trigger the redirect
            } catch (err: any) {
                toast.error(err || 'Failed to start auction');
                setStarting(false);
            }
        }
    };

    return (
        <div className="page-container max-w-5xl animate-fade-in flex flex-col min-h-[calc(100vh-4rem)]">

            <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-surface-400 hover:text-surface-100 transition-colors mb-6 self-start group"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transform group-hover:-translate-x-1 transition-transform">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                Dashboard
            </button>

            {/* Header Banner */}
            <div className="glass-card relative overflow-hidden p-8 md:p-12 mb-8 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left shadow-xl border-surface-700/50">
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-r from-transparent to-primary-900/10 pointer-events-none"></div>
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary-500 to-accent-500"></div>

                <div>
                    <div className="badge badge-pending mb-4 animate-pulse">Waiting Room</div>
                    <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-surface-300 mb-2">
                        {tournamentName}
                    </h1>
                    <p className="text-lg text-surface-400 flex items-center justify-center md:justify-start gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        {formatDateTime(currentLeague.auctionDateTime)}
                    </p>
                </div>

                <div className="flex flex-col items-center p-6 bg-surface-950/60 rounded-2xl border border-surface-700/50 min-w-[280px]">
                    <p className="text-sm font-semibold text-surface-400 uppercase tracking-widest mb-3">Share Join Code</p>
                    <div className="flex items-center gap-3">
                        <span className="font-mono text-4xl font-extrabold tracking-widest text-primary-400">
                            {currentLeague.joinCode}
                        </span>
                        <button
                            onClick={handleCopyCode}
                            className="w-12 h-12 rounded-xl bg-surface-800 flex items-center justify-center hover:bg-surface-700 hover:text-primary-400 transition-colors border border-surface-700"
                            title="Copy Code"
                        >
                            {copied ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-success-500">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                </svg>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">

                {/* Left Column: Participants */}
                <div className="lg:col-span-2 flex flex-col h-full">
                    <div className="flex justify-between items-end mb-6">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent-500">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                            </svg>
                            Participants
                        </h2>
                        <span className="badge font-mono text-sm bg-surface-800 text-surface-200">
                            {currentLeague.participants.length} Active
                        </span>
                    </div>

                    <div className="glass-card p-2 flex-1 min-h-[400px]">
                        <ParticipantList
                            participants={currentLeague.participants}
                            currentUserId={user?._id}
                        />
                    </div>
                </div>

                {/* Right Column: Actions & Info */}
                <div className="flex flex-col gap-6">
                    <div className="glass-card p-6 border-surface-700/50">
                        <h3 className="font-bold text-lg mb-4 text-surface-100 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-warning-400">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="8" x2="12" y2="12"></line>
                                <line x1="12" y1="16" x2="12.01" y2="16"></line>
                            </svg>
                            Auction Rules
                        </h3>
                        <ul className="space-y-3 text-sm text-surface-300">
                            <li className="flex gap-2">
                                <span className="text-primary-500">•</span>
                                Each player gets a starting budget of ₹1,000.
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary-500">•</span>
                                Max squad size is 11 players.
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary-500">•</span>
                                Initial bidding timer is 15 seconds.
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary-500">•</span>
                                Each new bid resets the timer to 7 seconds.
                            </li>
                        </ul>
                    </div>

                    <div className="glass-card p-6 border-surface-700/50 flex-1 flex flex-col justify-end text-center mt-auto">
                        {isCreator ? (
                            <>
                                <div className="mb-6">
                                    <div className="w-16 h-16 mx-auto bg-primary-900/30 rounded-full flex items-center justify-center mb-4 text-primary-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                                        </svg>
                                    </div>
                                    <h3 className="font-bold text-xl mb-2 text-surface-50">You are the Admin</h3>
                                    <p className="text-sm text-surface-400">
                                        Once all your players have joined, click the button below to start the live bidding.
                                    </p>
                                </div>
                                <Button
                                    variant="primary"
                                    className="w-full py-4 text-lg font-bold shadow-lg shadow-primary-500/20"
                                    onClick={handleStartAuction}
                                    isLoading={starting}
                                    disabled={currentLeague.participants.length < 2}
                                >
                                    Start Live Auction
                                </Button>
                                {currentLeague.participants.length < 2 && (
                                    <p className="text-xs text-danger-400 mt-3 font-medium">At least 2 participants required to start.</p>
                                )}
                            </>
                        ) : (
                            <div className="py-8">
                                <div className="spinner border-t-primary-500 w-12 h-12 border-4 mx-auto mb-6"></div>
                                <h3 className="font-bold text-xl mb-2 text-surface-50">Waiting for Admin</h3>
                                <p className="text-sm text-surface-400">
                                    The auction will begin automatically when the admin starts it. Hang tight!
                                </p>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default LeagueLobby;
