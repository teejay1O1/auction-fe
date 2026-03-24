import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { fetchLeagueById } from '../store/leagueSlice';
import Button from '../components/common/Button';
import { INITIAL_BUDGET, MAX_ROSTER_SIZE } from '../utils/constants';

const Results: React.FC = () => {
    const { leagueId } = useParams<{ leagueId: string }>();
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const { currentLeague, loading } = useSelector((state: RootState) => state.leagues);

    useEffect(() => {
        if (leagueId) {
            dispatch(fetchLeagueById(leagueId));
        }
    }, [dispatch, leagueId]);

    if (loading || !currentLeague) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="spinner border-t-primary-500 w-16 h-16 border-4"></div>
            </div>
        );
    }

    const { participants, tournamentId } = currentLeague;
    const tournamentName = typeof tournamentId === 'object' ? tournamentId.name : 'Tournament';
    const allPlayers = typeof tournamentId === 'object' ? tournamentId.players : [];

    // Sort participants by roster size (descending) and then budget spent (ascending)
    const sortedParticipants = [...participants].sort((a, b) => {
        if (b.roster.length !== a.roster.length) {
            return b.roster.length - a.roster.length;
        }
        return b.budget - a.budget; // Higher remaining budget means less spent, so better rank
    });

    return (
        <div className="page-container max-w-6xl animate-fade-in py-10">

            <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 pb-8 border-b border-surface-700/50">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="badge badge-completed">Auction Completed</span>
                        <Button variant="secondary" onClick={() => navigate('/dashboard')} className="h-8 py-0 px-3 text-xs">
                            Go to Dashboard
                        </Button>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-surface-50 to-surface-300">
                        {tournamentName} Results
                    </h1>
                </div>

                <div className="glass-card px-6 py-4 flex gap-8 border-primary-500/20">
                    <div className="text-center">
                        <p className="text-surface-400 text-xs uppercase tracking-widest mb-1">Teams</p>
                        <p className="font-mono text-2xl font-bold">{participants.length}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-surface-400 text-xs uppercase tracking-widest mb-1">Players Sold</p>
                        <p className="font-mono text-2xl font-bold text-success-400">
                            {participants.reduce((sum, p) => sum + p.roster.length, 0)}
                        </p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 gap-8">
                {sortedParticipants.map((participant, index) => {
                    const userId = typeof participant.userId === 'object' ? participant.userId._id : participant.userId;
                    const userName = typeof participant.userId === 'object' ? participant.userId.name : 'Unknown User';

                    // Hydrate roster
                    const hydratedRoster = participant.roster.map(playerId =>
                        allPlayers.find(p => p.playerId === (typeof playerId === 'object' ? (playerId as any)._id : playerId))
                    ).filter(Boolean);

                    const spentAmount = INITIAL_BUDGET - participant.budget;

                    return (
                        <div key={userId} className="glass-card overflow-hidden border-surface-700/50 shadow-xl relative">

                            {/* Leader Ribbon */}
                            {index === 0 && (
                                <div className="absolute top-0 right-0 w-32 h-32 overflow-hidden pointer-events-none z-10">
                                    <div className="absolute top-6 -right-8 w-40 bg-warning-500 text-warning-950 font-bold text-xs uppercase tracking-widest py-1.5 text-center transform rotate-45 shadow-lg">
                                        Winner
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5">

                                {/* Team Info Side */}
                                <div className="bg-surface-900/60 p-6 md:col-span-1 lg:col-span-1 border-b md:border-b-0 md:border-r border-surface-700/50 flex flex-col justify-center items-center md:items-start text-center md:text-left">
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-surface-700 to-surface-800 flex items-center justify-center text-2xl font-bold mb-4 border border-surface-600 shadow-inner shadow-surface-950/50">
                                        {userName.charAt(0).toUpperCase()}
                                    </div>
                                    <h2 className="text-2xl font-bold text-surface-50 mb-1">{participant.teamName}</h2>
                                    <p className="text-surface-400 mb-6">{userName}</p>

                                    <div className="w-full flex-1 flex flex-col justify-end gap-3 mt-auto">
                                        <div className="bg-surface-800/50 p-3 rounded-lg flex justify-between items-center text-sm">
                                            <span className="text-surface-400 uppercase tracking-wider text-xs font-semibold">Spent</span>
                                            <span className="font-mono font-bold text-warning-400">₹{spentAmount.toLocaleString()}</span>
                                        </div>
                                        <div className="bg-surface-800/50 p-3 rounded-lg flex justify-between items-center text-sm">
                                            <span className="text-surface-400 uppercase tracking-wider text-xs font-semibold">Remaining</span>
                                            <span className="font-mono font-bold text-success-400">₹{participant.budget.toLocaleString()}</span>
                                        </div>
                                        <div className="bg-surface-800/50 p-3 rounded-lg flex justify-between items-center text-sm">
                                            <span className="text-surface-400 uppercase tracking-wider text-xs font-semibold">Squad</span>
                                            <span className="font-mono font-bold">{participant.roster.length} / {MAX_ROSTER_SIZE}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Roster Display Side */}
                                <div className="p-6 md:col-span-3 lg:col-span-4 bg-surface-950/20">
                                    <h3 className="text-sm font-semibold uppercase tracking-widest text-surface-400 mb-4 pb-2 border-b border-surface-800">
                                        Final Roster
                                    </h3>

                                    {hydratedRoster.length === 0 ? (
                                        <div className="h-40 flex items-center justify-center text-surface-500 italic border-2 border-dashed border-surface-800 rounded-xl">
                                            No players acquired during the auction.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                            {hydratedRoster.map((player: any) => (
                                                <div key={player.playerId} className="bg-surface-800/50 p-3 rounded-xl border border-surface-700/50 flex items-center gap-3 hover:bg-surface-800 transition-colors">
                                                    <img
                                                        src={`https://i.pravatar.cc/100?u=${player.playerId}`}
                                                        alt={player.name}
                                                        className="w-10 h-10 rounded-full object-cover border border-surface-600 bg-surface-900"
                                                    />
                                                    <div className="overflow-hidden">
                                                        <p className="font-semibold text-surface-100 text-sm truncate">{player.name}</p>
                                                        <p className="text-xs text-surface-400">Seed: {player.seed}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Results;
