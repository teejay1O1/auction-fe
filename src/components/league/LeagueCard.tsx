import React from 'react';
import type { League } from '../../types';
import { formatDateTime } from '../../utils/formatDate';
import Button from '../common/Button';
import { useNavigate } from 'react-router-dom';

interface LeagueCardProps {
    league: League;
    currentUserId: string;
}

const LeagueCard: React.FC<LeagueCardProps> = ({ league, currentUserId }) => {
    const navigate = useNavigate();

    const isCreator = typeof league.createdBy === 'object'
        ? league.createdBy._id === currentUserId
        : league.createdBy === currentUserId;

    const tournamentName = typeof league.tournamentId === 'object'
        ? league.tournamentId.name
        : 'Tournament';

    const participantCount = league.participants?.length || 0;

    const getStatusBadge = () => {
        switch (league.status) {
            case 'active':
                return <span className="badge badge-active animate-pulse">Live Now</span>;
            case 'completed':
                return <span className="badge badge-completed">Completed</span>;
            default:
                return <span className="badge badge-pending">Upcoming</span>;
        }
    };

    const handleAction = () => {
        if (league.status === 'completed') {
            navigate(`/league/${league._id}/results`);
        } else if (league.status === 'active') {
            navigate(`/league/${league._id}/auction`);
        } else {
            navigate(`/league/${league._id}/lobby`);
        }
    };

    return (
        <div className="glass-card-hover p-6 flex flex-col gap-4 text-left">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-xl font-bold text-surface-50 mb-1">{tournamentName}</h3>
                    <p className="text-sm text-surface-400">
                        {formatDateTime(league.auctionDateTime)}
                    </p>
                </div>
                {getStatusBadge()}
            </div>

            <div className="grid grid-cols-2 gap-4 my-2">
                <div className="bg-surface-800/50 p-3 rounded-lg border border-surface-700/50">
                    <p className="text-xs text-surface-400 uppercase tracking-wider mb-1">Participants</p>
                    <p className="font-semibold text-lg">{participantCount}</p>
                </div>
                <div className="bg-surface-800/50 p-3 rounded-lg border border-surface-700/50">
                    <p className="text-xs text-surface-400 uppercase tracking-wider mb-1">Role</p>
                    <p className="font-semibold text-lg">{isCreator ? 'Admin' : 'Player'}</p>
                </div>
            </div>

            <div className="mt-auto pt-4 flex gap-3 border-t border-surface-700/50">
                <Button
                    variant={league.status === 'active' ? 'accent' : 'primary'}
                    className="w-full"
                    onClick={handleAction}
                >
                    {league.status === 'active'
                        ? 'Enter Auction'
                        : league.status === 'completed'
                            ? 'View Results'
                            : 'Go to Lobby'}
                </Button>
            </div>
        </div>
    );
};

export default LeagueCard;
