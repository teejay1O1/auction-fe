import React from 'react';
import type { ParticipantAuctionState } from '../../types';

interface AuctionStatusProps {
    status: 'idle' | 'active' | 'round1_ended' | 'ended';
    participants: ParticipantAuctionState[];
    unsoldPlayersCount: number;
    totalPlayers: number;
    currentPlayerIndex: number;
}

const AuctionStatus: React.FC<AuctionStatusProps> = ({
    status,
    participants,
    unsoldPlayersCount,
    totalPlayers,
    currentPlayerIndex
}) => {
    const isComplete = status === 'ended';
    const isRound1End = status === 'round1_ended';

    // Calculate top spenders
    const sortedParticipants = [...participants].sort((a, b) => b.roster.length - a.roster.length || a.budget - b.budget).slice(0, 3);

    return (
        <div className="glass-card flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-surface-700/50 bg-surface-800/50 flex justify-between items-center">
                <h3 className="font-bold flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-400">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                    </svg>
                    Auction Status
                </h3>

                {status === 'active' && (
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse"></span>
                        <span className="text-xs font-semibold text-success-400 uppercase tracking-widest">Live</span>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">

                {/* Progress */}
                <div>
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-surface-400">Progress</span>
                        <span className="font-mono text-surface-200">{isComplete ? totalPlayers : currentPlayerIndex + 1} / {totalPlayers} Players</span>
                    </div>
                    <div className="w-full h-2 bg-surface-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary-500 transition-all duration-500 rounded-full"
                            style={{ width: `${Math.min(100, ((isComplete ? totalPlayers : currentPlayerIndex + 1) / totalPlayers) * 100)}%` }}
                        ></div>
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-surface-500 uppercase tracking-wider">
                        <span>Sold: {Math.max(0, (isComplete ? totalPlayers : currentPlayerIndex) - unsoldPlayersCount)}</span>
                        <span>Unsold: {unsoldPlayersCount}</span>
                    </div>
                </div>

                {/* Global state messages */}
                {isRound1End && (
                    <div className="bg-warning-500/10 border border-warning-500/30 p-4 rounded-xl text-warning-400 text-sm">
                        <h4 className="font-bold mb-1">Round 1 Complete!</h4>
                        <p className="opacity-80 leading-snug">All players have been presented once. Waiting for the league admin to proceed with unsold players or finalize the auction.</p>
                    </div>
                )}

                {isComplete && (
                    <div className="bg-success-500/10 border border-success-500/30 p-4 rounded-xl text-success-400 text-sm">
                        <h4 className="font-bold mb-1">Auction Completed</h4>
                        <p className="opacity-80 leading-snug">The auction is now fully complete. Head to the results page to see the final rosters and stats.</p>
                    </div>
                )}

                {/* Leaderboard snippet */}
                <div className="mt-auto pt-4 border-t border-surface-700/50">
                    <h4 className="text-xs uppercase tracking-widest text-surface-500 font-semibold mb-3">Top Teams (Roster Size)</h4>
                    <div className="flex flex-col gap-2">
                        {sortedParticipants.map((p, i) => (
                            <div key={p.userId} className="flex items-center justify-between text-sm p-2 rounded-lg bg-surface-800/30">
                                <div className="flex items-center gap-2">
                                    <span className={`font-bold font-mono w-4 text-center ${i === 0 ? 'text-warning-400' : 'text-surface-500'}`}>{i + 1}</span>
                                    <span className="text-surface-200 truncate max-w-[120px]" title={p.teamName}>{p.teamName}</span>
                                </div>
                                <div className="flex items-center gap-3 font-mono text-xs">
                                    <span className="text-primary-400">{p.roster.length}/11</span>
                                    {/* <span className="text-success-400 w-16 text-right">₹{p.budget}</span> */}
                                </div>
                            </div>
                        ))}
                        {participants.length === 0 && <span className="text-surface-500 italic text-sm">Waiting for data...</span>}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AuctionStatus;
