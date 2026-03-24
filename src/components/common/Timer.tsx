import React from 'react';

interface TimerProps {
    seconds: number;
    progress: number;
    size?: 'sm' | 'md' | 'lg';
}

const Timer: React.FC<TimerProps> = ({ seconds, progress, size = 'md' }) => {
    // Determine color based on remaining time
    let colorClass = 'text-success-400';
    let barColorClass = 'bg-success-500';
    let shadowClass = 'shadow-[0_0_15px_rgba(74,222,128,0.4)]';

    if (seconds <= 5) {
        colorClass = 'text-danger-400';
        barColorClass = 'bg-danger-500';
        shadowClass = 'shadow-[0_0_15px_rgba(239,68,68,0.6)] animate-pulse';
    } else if (seconds <= 10) {
        colorClass = 'text-warning-400';
        barColorClass = 'bg-warning-500';
        shadowClass = 'shadow-[0_0_15px_rgba(251,191,36,0.4)]';
    }

    const sizeClasses = {
        sm: 'text-2xl w-12 h-12',
        md: 'text-4xl w-24 h-24',
        lg: 'text-6xl w-32 h-32',
    };

    return (
        <div className="flex flex-col items-center justify-center gap-4">
            <div className={`
        relative flex items-center justify-center rounded-full 
        border-4 border-surface-800 bg-surface-900/80 backdrop-blur
        ${sizeClasses[size]} ${shadowClass} transition-shadow duration-300
      `}>
                <span className={`font-mono font-bold ${colorClass}`}>
                    {seconds}
                </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-[200px] h-2 bg-surface-800 rounded-full overflow-hidden">
                <div
                    className={`h-full ${barColorClass} transition-all duration-100 ease-linear rounded-full`}
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
};

export default Timer;
