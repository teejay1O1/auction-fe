import React from 'react';
import type { Player } from '../../types';
import { MAX_ROSTER_SIZE } from '../../utils/constants';

interface RosterListProps {
    roster: Player[];
    budget: number;
}

const RosterList: React.FC<RosterListProps> = ({ roster, budget }) => {
    const emptySlots = Math.max(0, MAX_ROSTER_SIZE - roster.length);

    return (
        <div className="glass-card flex flex-col h-full max-h-[600px]">
            <div className="p-4 border-b border-surface-700/50 flex justify-between items-center bg-surface-800/50 rounded-t-2xl">
                <h3 className="font-bold text-lg flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentcolor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-400">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                    Your Roster
                </h3>
                <span className="badge badge-pending font-mono">
                    {roster.length} / {MAX_ROSTER_SIZE}
                </span>
            </div>

            <div className="p-4 border-b border-surface-700/50 flex justify-between items-center bg-surface-900/50">
                <span className="text-surface-400 text-sm font-medium">Remaining Budget</span>
                <span className="font-mono text-xl font-bold text-success-400">
                    ₹{budget.toLocaleString()}
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
                {roster.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-surface-500 italic text-sm text-center px-4">
                        You haven't bought any players yet. Place winning bids to build your team!
                    </div>
                ) : (
                    roster.map((player) => (
                        <div key={player.playerId} className="flex justify-between items-center p-3 rounded-lg border border-surface-700/50 bg-surface-800/30 hover:bg-surface-800/80 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-surface-700 flex items-center justify-center overflow-hidden">
                                    <img src={`https://i.pravatar.cc/100?u=${player.playerId}`} alt={player.name} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <p className="font-medium text-surface-100 text-sm leading-none mb-1">{player.name}</p>
                                    <p className="text-xs text-surface-500 uppercase">Seed: {player.seed}</p>
                                </div>
                            </div>
                        </div>
                    ))
                )}

                {/* Render empty slots placeholders */}
                {Array.from({ length: emptySlots }).map((_, i) => (
                    <div key={`empty-${i}`} className="flex justify-between items-center p-3 rounded-lg border border-surface-700/30 border-dashed bg-surface-900/20 opacity-50">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-surface-800 border border-surface-700 border-dashed"></div>
                            <p className="font-medium text-surface-500 text-sm italic">Empty Slot</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RosterList;
