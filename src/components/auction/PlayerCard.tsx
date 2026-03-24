import React from 'react';
import type { Player } from '../../types';

interface PlayerCardProps {
    player: Player | null;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ player }) => {
    if (!player) {
        return (
            <div className="glass-card h-[400px] flex items-center justify-center flex-col text-surface-400 border-dashed border-2 p-8">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-50 mb-4">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 8v4l3 3"></path>
                </svg>
                <p className="text-xl font-medium">Waiting for next player...</p>
            </div>
        );
    }

    // Generate a mock image based on player ID for testing
    const mockImageUrl = `https://i.pravatar.cc/300?u=${player.playerId}`;

    return (
        <div className="glass-card relative overflow-hidden group">
            {/* Background decoration */}
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary-500/10 rounded-full blur-[80px]"></div>
            <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-accent-500/10 rounded-full blur-[80px]"></div>

            <div className="flex flex-col h-full bg-gradient-to-b from-transparent to-surface-950/80 p-8">
                <div className="flex justify-between items-start mb-6">
                    <div className="badge badge-pending">Base Price: ₹{player.basePrice}</div>
                    <div className="flex items-center gap-2 text-surface-400 bg-surface-900/50 px-3 py-1 rounded-full text-sm border border-surface-700/50">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z"></path>
                        </svg>
                        Seed: {player.seed}
                    </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center py-6">
                    <div className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-surface-700 p-1 mb-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] bg-surface-800 overflow-hidden relative group-hover:border-primary-500/50 transition-colors duration-500">
                        <img
                            src={mockImageUrl}
                            alt={player.name}
                            className="w-full h-full object-cover rounded-full"
                            onError={(e) => {
                                // Fallback if avatar fails
                                const target = e.target as HTMLImageElement;
                                target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%2364748b" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>';
                                target.className = 'w-full h-full object-contain p-4 opacity-50';
                            }}
                        />
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-white text-center tracking-tight mb-2 drop-shadow-lg">
                        {player.name}
                    </h2>
                    <p className="text-surface-400 text-lg uppercase tracking-widest font-semibold flex items-center gap-2">
                        Player ID: {player.playerId}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PlayerCard;
