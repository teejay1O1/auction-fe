import React from 'react';
import type { Participant } from '../../types';

interface ParticipantListProps {
    participants: Participant[];
    currentUserId?: string;
}

const ParticipantList: React.FC<ParticipantListProps> = ({ participants, currentUserId }) => {
    if (!participants || participants.length === 0) {
        return <p className="text-surface-400 italic">No participants yet.</p>;
    }

    return (
        <div className="flex flex-col gap-3">
            {participants.map((p) => {
                const userId = typeof p.userId === 'object' ? p.userId._id : p.userId;
                const userName = typeof p.userId === 'object' ? p.userId.name : 'Unknown User';
                const isCurrentUser = userId === currentUserId;

                return (
                    <div
                        key={userId}
                        className={`flex items-center justify-between p-4 rounded-xl border transition-colors ${isCurrentUser
                            ? 'bg-primary-900/30 border-primary-500/30 shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]'
                            : 'bg-surface-800/30 border-surface-700/50 hover:bg-surface-800/50'
                            }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-surface-600 to-surface-800 flex items-center justify-center font-bold text-lg border border-surface-500/30 shadow-inner">
                                {userName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-semibold text-surface-50">
                                    {p.teamName} {isCurrentUser && <span className="text-xs ml-2 text-primary-400 font-normal">(You)</span>}
                                </p>
                                <p className="text-sm text-surface-400">{userName}</p>
                            </div>
                        </div>

                        <div className="text-right flex items-center gap-6">
                            <div className="hidden sm:block">
                                <p className="text-xs text-surface-400 uppercase tracking-wider mb-1">Roster</p>
                                <p className="font-mono">{p.roster?.length || 0}/11</p>
                            </div>
                            <div>
                                <p className="text-xs text-surface-400 uppercase tracking-wider mb-1">Budget</p>
                                <p className="font-mono text-success-400 font-semibold">₹{p.budget.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ParticipantList;
