import React, { useState, useEffect } from 'react';
import Button from '../common/Button';

interface BidControlsProps {
    currentBid: number;
    basePrice: number;
    userMaxBid: number;
    currentBidderId: string | null;
    currentUserId: string;
    onPlaceBid: (amount: number) => void;
    disabled: boolean;
}

const BidControls: React.FC<BidControlsProps> = ({
    currentBid,
    basePrice,
    userMaxBid,
    currentBidderId,
    currentUserId,
    onPlaceBid,
    disabled
}) => {
    const minBid = currentBid === 0 ? basePrice : currentBid + 1;
    const [customBid, setCustomBid] = useState<string>(minBid.toString());

    const isHighestBidder = currentBidderId === currentUserId;
    const cannotBid = disabled || isHighestBidder || minBid > userMaxBid;

    // Sync custom bid input with min bid if it falls below
    useEffect(() => {
        if (parseInt(customBid) < minBid || isNaN(parseInt(customBid))) {
            setCustomBid(minBid.toString());
        }
    }, [minBid, customBid]);

    const handleQuickBid = () => {
        if (!cannotBid) {
            onPlaceBid(minBid);
        }
    };

    const handleCustomBid = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = parseInt(customBid, 10);
        if (!isNaN(amount) && amount >= minBid && amount <= userMaxBid) {
            onPlaceBid(amount);
        }
    };

    return (
        <div className="glass-card p-6 flex flex-col gap-6">
            <div className="flex justify-between items-end border-b border-surface-700/50 pb-4">
                <div>
                    <p className="text-surface-400 text-sm uppercase tracking-wider mb-1">Current Bid</p>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-bold font-mono text-primary-400">
                            ₹{currentBid > 0 ? currentBid.toLocaleString() : basePrice.toLocaleString()}
                        </span>
                        {currentBid === 0 && <span className="text-surface-500 mb-1">(Base Price)</span>}
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-surface-400 text-sm uppercase tracking-wider mb-1">Your Max Bid</p>
                    <span className="font-mono text-xl font-semibold text-surface-200">
                        ₹{userMaxBid.toLocaleString()}
                    </span>
                </div>
            </div>

            {isHighestBidder && (
                <div className="bg-success-500/10 border border-success-500/30 text-success-400 p-3 rounded-xl flex items-center justify-center gap-2 font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                    You are the highest bidder
                </div>
            )}

            {!isHighestBidder && minBid > userMaxBid && userMaxBid > 0 && (
                <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 p-3 rounded-xl flex items-center justify-center gap-2 font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    Insufficient budget for next bid
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                    variant="accent"
                    onClick={handleQuickBid}
                    disabled={cannotBid}
                    className="h-14 text-lg w-full flex-col justify-center py-2 relative overflow-hidden group"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        Bid ₹{minBid.toLocaleString()}
                    </span>
                    {/* Shine effect */}
                    <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-[shine_1.5s_ease-in-out]"></div>
                </Button>

                <form onSubmit={handleCustomBid} className="flex gap-2 h-14">
                    <input
                        type="number"
                        value={customBid}
                        onChange={(e) => setCustomBid(e.target.value)}
                        min={minBid}
                        max={userMaxBid}
                        className="input-field h-full text-lg font-mono flex-1 text-center"
                        disabled={cannotBid}
                        placeholder={`Min ₹${minBid}`}
                    />
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={cannotBid || parseInt(customBid) < minBid || parseInt(customBid) > userMaxBid}
                        className="h-full px-6"
                    >
                        Bid
                    </Button>
                </form>
            </div>

            {/* Required style for the shine effect */}
            <style>{`
        @keyframes shine {
          100% { left: 125%; }
        }
      `}</style>
        </div>
    );
};

export default BidControls;
