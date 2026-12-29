import { useCallback, useEffect, useState } from 'react';

const BASE_DELAY_MS = 900;

// Steps through a simulation: step 0 is the starting state, step `total` is the end.
// With autoPlay the animation starts from 0, otherwise the final state is shown.
export function useStepPlayer(total, { autoPlay = false } = {}) {
    const [step, setStep] = useState(autoPlay ? 0 : total);
    const [playing, setPlaying] = useState(autoPlay);
    const [speed, setSpeed] = useState(1);

    const isPlaying = playing && step < total;

    useEffect(() => {
        if (!isPlaying)
            return undefined;
        const timer = setTimeout(() => setStep((s) => Math.min(s + 1, total)), BASE_DELAY_MS / speed);
        return () => clearTimeout(timer);
    }, [isPlaying, step, total, speed]);

    const goTo = useCallback((value) => {
        setPlaying(false);
        setStep(Math.max(0, Math.min(total, value)));
    }, [total]);

    const play = useCallback(() => {
        setStep((s) => (s >= total ? 0 : s));
        setPlaying(true);
    }, [total]);

    const pause = useCallback(() => setPlaying(false), []);

    return {
        step,
        total,
        isPlaying,
        speed,
        setSpeed,
        play,
        pause,
        toggle: () => (isPlaying ? pause() : play()),
        next: () => goTo(step + 1),
        prev: () => goTo(step - 1),
        first: () => goTo(0),
        last: () => goTo(total),
        goTo,
    };
}
