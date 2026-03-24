import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch } from '../store';
import { getTournaments } from '../services/tournamentService';
import { createNewLeague } from '../store/leagueSlice';
import type { Tournament } from '../types';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

const CreateLeague: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [selectedTournament, setSelectedTournament] = useState<string>('');
    const [auctionDate, setAuctionDate] = useState<string>('');
    const [auctionTime, setAuctionTime] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchTournaments = async () => {
            try {
                const data = await getTournaments();
                setTournaments(data);
                if (data.length > 0) {
                    setSelectedTournament(data[0]._id);
                }
            } catch (err) {
                toast.error('Failed to load tournaments');
            }
        };
        fetchTournaments();

        // Default to tomorrow 6 PM
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setAuctionDate(tomorrow.toISOString().split('T')[0]);
        setAuctionTime('18:00');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTournament || !auctionDate || !auctionTime) {
            toast.error('Please fill in all fields');
            return;
        }

        const dateTime = new Date(`${auctionDate}T${auctionTime}`).toISOString();

        // Prevent past dates
        if (new Date(dateTime) < new Date()) {
            toast.error('Auction time cannot be in the past');
            return;
        }

        setIsLoading(true);
        try {
            const league = await dispatch(createNewLeague({
                tournamentId: selectedTournament,
                auctionDateTime: dateTime
            })).unwrap();

            toast.success('League created successfully!');
            navigate(`/league/${league._id}/lobby`);
        } catch (err: any) {
            toast.error(err || 'Failed to create league');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="page-container max-w-3xl min-h-[calc(100vh-4rem)] flex flex-col justify-center py-10 animate-fade-in relative">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/10 rounded-full blur-[100px] pointer-events-none"></div>

            <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-surface-400 hover:text-surface-100 transition-colors mb-8 self-start group"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transform group-hover:-translate-x-1 transition-transform">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                Back to Dashboard
            </button>

            <div className="mb-10 text-left">
                <h1 className="text-4xl font-bold mb-3">Create New League</h1>
                <p className="text-surface-400 text-lg">Set up an auction room for you and your friends</p>
            </div>

            <div className="glass-card p-8 md:p-10 border border-surface-700/50 shadow-2xl relative">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary-500 to-accent-500 rounded-t-2xl opacity-50"></div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-8">

                    {/* Tournament Selection */}
                    <div className="flex flex-col gap-3 text-left">
                        <label className="text-sm font-semibold uppercase tracking-wider text-surface-300 ml-1">
                            Select Tournament
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {tournaments.map(t => (
                                <div
                                    key={t._id}
                                    onClick={() => setSelectedTournament(t._id)}
                                    className={`
                    p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col gap-2 relative overflow-hidden
                    ${selectedTournament === t._id
                                            ? 'border-primary-500 bg-primary-900/20 shadow-[0_0_20px_rgba(59,130,246,0.1)]'
                                            : 'border-surface-700/50 bg-surface-900/40 hover:border-surface-600'}
                  `}
                                >
                                    {selectedTournament === t._id && (
                                        <div className="absolute top-0 right-0 w-12 h-12 bg-primary-500 flex items-start justify-end p-1.5 rounded-bl-3xl">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="20 6 9 17 4 12"></polyline>
                                            </svg>
                                        </div>
                                    )}
                                    <h3 className="text-xl font-bold text-surface-100">{t.name}</h3>
                                    <div className="flex items-center gap-4 text-sm text-surface-400">
                                        <span className="flex items-center gap-1.5 uppercase tracking-wider text-xs font-semibold">
                                            <div className="w-2 h-2 rounded-full bg-accent-500"></div>
                                            {t.sport}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                                            {t.players?.length || 0} Players
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {tournaments.length === 0 && (
                                <div className="col-span-2 p-8 text-center border-2 border-dashed border-surface-700 rounded-xl text-surface-500">
                                    Loading available tournaments...
                                </div>
                            )}
                        </div>
                    </div>

                    <hr className="border-surface-700/50 my-2" />

                    {/* Date & Time */}
                    <div className="flex flex-col gap-3 text-left">
                        <label className="text-sm font-semibold uppercase tracking-wider text-surface-300 ml-1">
                            Auction Schedule
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input
                                type="date"
                                value={auctionDate}
                                onChange={(e) => setAuctionDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                className="input-field py-4 px-5 text-lg"
                                required
                            />
                            <input
                                type="time"
                                value={auctionTime}
                                onChange={(e) => setAuctionTime(e.target.value)}
                                className="input-field py-4 px-5 text-lg"
                                required
                            />
                        </div>
                        <p className="text-xs text-surface-500 mt-1 ml-1 flex items-center gap-1.5">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="8" x2="12" y2="12"></line>
                                <line x1="12" y1="16" x2="12.01" y2="16"></line>
                            </svg>
                            Participants cannot join after the auction starts.
                        </p>
                    </div>

                    <div className="mt-6">
                        <Button
                            type="submit"
                            variant="primary"
                            className="w-full py-4 text-lg font-bold"
                            isLoading={isLoading}
                            disabled={!selectedTournament}
                        >
                            Confirm & Create League
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateLeague;
