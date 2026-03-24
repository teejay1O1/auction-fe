import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch, RootState } from '../store';
import { fetchLeagues, joinExistingLeague } from '../store/leagueSlice';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import LeagueCard from '../components/league/LeagueCard';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const { leagues, loading } = useSelector((state: RootState) => state.leagues);

    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [joinCode, setJoinCode] = useState('');
    const [isJoining, setIsJoining] = useState(false);

    useEffect(() => {
        dispatch(fetchLeagues());
    }, [dispatch]);

    const handleJoinSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!joinCode.trim()) return;

        setIsJoining(true);
        try {
            await dispatch(joinExistingLeague(joinCode.trim().toUpperCase())).unwrap();
            toast.success('Successfully joined league!');
            setIsJoinModalOpen(false);
            setJoinCode('');
            // The leagues list is updated via redux
        } catch (err: any) {
            toast.error(err || 'Failed to join league');
        } finally {
            setIsJoining(false);
        }
    };

    const activeLeagues = leagues.filter(l => l.status === 'active' || l.status === 'pending');
    const pastLeagues = leagues.filter(l => l.status === 'completed');

    return (
        <div className="page-container flex flex-col min-h-screen animate-fade-in">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 pb-6 border-b border-surface-700/50">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-600 to-accent-600 flex items-center justify-center font-bold text-xl shadow-lg border border-surface-600/30">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-surface-50 to-surface-300 m-0 leading-tight">
                            Welcome, {user?.name?.split(' ')[0]}
                        </h1>
                        <p className="text-surface-400 text-sm">Dashboard</p>
                    </div>
                </div>
                <Button variant="secondary" onClick={logout} className="h-10 px-4">
                    Logout
                </Button>
            </header>

            {/* Main Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                <div className="glass-card-hover p-8 flex flex-col items-center text-center gap-4 cursor-pointer" onClick={() => navigate('/create-league')}>
                    <div className="w-16 h-16 rounded-2xl bg-primary-500/20 text-primary-400 flex items-center justify-center mb-2 border border-primary-500/30">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 5v14"></path>
                            <path d="M5 12h14"></path>
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-surface-50">Create League</h2>
                        <p className="text-surface-400 text-sm mt-1">Host an auction for your friends</p>
                    </div>
                </div>

                <div className="glass-card-hover p-8 flex flex-col items-center text-center gap-4 cursor-pointer" onClick={() => setIsJoinModalOpen(true)}>
                    <div className="w-16 h-16 rounded-2xl bg-accent-500/20 text-accent-400 flex items-center justify-center mb-2 border border-accent-500/30">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                            <polyline points="10 17 15 12 10 7"></polyline>
                            <line x1="15" y1="12" x2="3" y2="12"></line>
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-surface-50">Join League</h2>
                        <p className="text-surface-400 text-sm mt-1">Enter with a 6-character code</p>
                    </div>
                </div>
            </div>

            {/* Leagues Lists */}
            <div className="flex-1">
                <h2 className="flex items-center gap-3 text-2xl mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-500">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                    Active Leagues
                </h2>

                {loading && activeLeagues.length === 0 ? (
                    <div className="flex justify-center p-12">
                        <div className="spinner border-t-primary-500"></div>
                    </div>
                ) : activeLeagues.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                        {activeLeagues.map((league) => (
                            <LeagueCard key={league._id} league={league} currentUserId={user?._id || ''} />
                        ))}
                    </div>
                ) : (
                    <div className="glass-card p-12 text-center text-surface-400 mb-12 border-dashed border-2">
                        <p>You don't have any active leagues yet.</p>
                        <p className="mt-2 text-sm max-w-sm mx-auto">Create a new league or join an existing one using an invite code.</p>
                    </div>
                )}

                {pastLeagues.length > 0 && (
                    <>
                        <h2 className="flex items-center gap-3 text-2xl mb-6 mt-12 text-surface-400">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <polyline points="12 6 12 12 16 14"></polyline>
                            </svg>
                            Past Leagues
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-70 hover:opacity-100 transition-opacity duration-300">
                            {pastLeagues.map((league) => (
                                <LeagueCard key={league._id} league={league} currentUserId={user?._id || ''} />
                            ))}
                        </div>
                    </>
                )}
            </div>

            <Modal
                isOpen={isJoinModalOpen}
                onClose={() => setIsJoinModalOpen(false)}
                title="Join a League"
            >
                <form onSubmit={handleJoinSubmit} className="flex flex-col gap-6">
                    <p className="text-surface-400 text-sm">Enter the 6-character code provided by the league creator to join the auction.</p>

                    <Input
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        placeholder="e.g. A1B2C3"
                        maxLength={6}
                        className="text-center text-2xl font-mono tracking-widest uppercase py-4"
                        autoFocus
                    />

                    <Button
                        type="submit"
                        variant="accent"
                        className="w-full py-4 text-lg mt-2"
                        disabled={joinCode.length < 6 || isJoining}
                        isLoading={isJoining}
                    >
                        Join League
                    </Button>
                </form>
            </Modal>
        </div>
    );
};

export default Dashboard;
