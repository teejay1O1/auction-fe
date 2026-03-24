import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const Login: React.FC = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const { login, isAuthenticated, loading, error, clearError } = useAuth();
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
            await login(data).unwrap();
            toast.success('Successfully logged in!');
            navigate('/dashboard', { replace: true });
        } catch (err) {
            // Error handled by useEffect and redux
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-surface-950 p-4">
            {/* Background decoration */}
            <div className="absolute top-1/4 -left-64 w-[500px] h-[500px] bg-primary-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
            <div className="absolute bottom-1/4 -right-64 w-[500px] h-[500px] bg-accent-600/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>

            <div className="w-full max-w-md z-10 animate-slide-up">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-600 to-accent-600 mb-6 shadow-[0_0_40px_rgba(59,130,246,0.3)]">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                            <polyline points="2 17 12 22 22 17"></polyline>
                            <polyline points="2 12 12 17 22 12"></polyline>
                        </svg>
                    </div>
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-surface-50 to-surface-400 mb-2">Welcome Back</h1>
                    <p className="text-surface-400 text-lg">Enter your details to access your dashboard.</p>
                </div>

                <div className="glass-card p-8 md:p-10 border border-surface-700/50 shadow-2xl relative">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary-500 to-accent-500 rounded-t-2xl opacity-50"></div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <Input
                            label="Email Address"
                            type="email"
                            placeholder="you@example.com"
                            {...register('email', {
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
                            {...register('password', {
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
                            variant="primary"
                            className="w-full text-lg py-3 mt-4"
                            isLoading={loading}
                        >
                            Log In
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-surface-400 font-medium">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary-400 hover:text-primary-300 transition-colors uppercase tracking-wide text-sm ml-1 border-b border-primary-500/30 hover:border-primary-400">
                            Create Account
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
