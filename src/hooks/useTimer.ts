import { useState, useEffect } from 'react';

export const useTimer = (timerEndTimeMs: number | null) => {
    const [timeLeftMs, setTimeLeftMs] = useState(0);

    useEffect(() => {
        if (!timerEndTimeMs) {
            setTimeLeftMs(0);
            return;
        }

        let animationFrameId: number;

        const updateTimer = () => {
            const now = Date.now();
            const difference = timerEndTimeMs - now;
            if (difference <= 0) {
                setTimeLeftMs(0);
            } else {
                setTimeLeftMs(difference);
                animationFrameId = requestAnimationFrame(updateTimer);
            }
        };

        updateTimer();

        return () => {
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
        };
    }, [timerEndTimeMs]);

    const seconds = Math.max(0, Math.ceil(timeLeftMs / 1000));
    const progress = timerEndTimeMs && timeLeftMs > 0 ? (timeLeftMs / 15000) * 100 : 0;
    // Assuming 15s max timer generally for progress bar (could be 7s, so this is approx)

    return { seconds, milliseconds: timeLeftMs, progress };
};
