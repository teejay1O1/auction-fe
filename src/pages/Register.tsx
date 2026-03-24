import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const Register: React.FC = () => {
    const { register: registerForm, handleSubmit, formState: { errors } } = useForm();
    const { register, isAuthenticated, loading, error, clearError } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        if (error) {
            toast.error(error);
            clearError();
        }
    }, [error, clearError]);

    const onSubmit = async (data: any) => {
        try {
            await register(data).unwrap();
            toast.success('Account created successfully!');
            navigate('/dashboard', { replace: true });
        } catch (err) {
            // Error handled by useEffect and redux
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-surface-950 p-4">
            {/* Background decoration */}
            <div className="absolute top-1/4 -right-64 w-[500px] h-[500px] bg-primary-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
            <div className="absolute bottom-1/4 -left-64 w-[500px] h-[500px] bg-accent-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>

            <div className="w-full max-w-md z-10 animate-slide-up">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-surface-800 border border-surface-700 mb-6 shadow-xl">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="url(#gradient)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <defs>
                                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#8b5cf6" />
                                    <stop offset="100%" stopColor="#d946ef" />
                                </linearGradient>
                            </defs>
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                    </div>
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-surface-50 to-surface-400 mb-2">Create Account</h1>
                    <p className="text-surface-400 text-lg">Join the ultimate cricket auction experience.</p>
                </div>

                <div className="glass-card p-8 md:p-10 border border-surface-700/50 shadow-2xl relative">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-accent-500 to-primary-500 rounded-t-2xl opacity-50"></div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="Jack Doe"
                            {...registerForm('name', { required: 'Name is required' })}
                            error={errors.name?.message as string}
                        />

                        <Input
                            label="Email Address"
                            type="email"
                            placeholder="you@example.com"
                            {...registerForm('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: 'Invalid email address'
                                }
                            })}
                            error={errors.email?.message as string}
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="••••••••"
                            {...registerForm('password', {
                                required: 'Password is required',
                                minLength: {
                                    value: 6,
                                    message: 'Password must be at least 6 characters'
                                }
                            })}
                            error={errors.password?.message as string}
                        />

                        <Button
                            type="submit"
                            variant="accent"
                            className="w-full text-lg py-3 mt-4"
                            isLoading={loading}
                        >
                            Sign Up
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-surface-400 font-medium">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 transition-colors uppercase tracking-wide text-sm ml-1 border-b border-primary-500/30 hover:border-primary-400">
                            Log In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
