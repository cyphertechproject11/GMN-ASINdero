import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, Timer } from 'lucide-react';

export const SaltIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L5 8V16L12 22L19 16V8L12 2Z" />
    <path d="M12 22V12" />
    <path d="M5 8L12 12L19 8" />
  </svg>
);

export const Badge: React.FC<{ children: React.ReactNode, color: string }> = ({ children, color }) => {
    const colorClasses: {[key: string]: string} = {
        green: 'bg-green-100 text-green-700',
        yellow: 'bg-yellow-100 text-yellow-700',
        red: 'bg-red-100 text-red-700',
        blue: 'bg-blue-100 text-blue-700',
        teal: 'bg-teal-100 text-teal-700',
        gray: 'bg-gray-100 text-gray-700',
        indigo: 'bg-indigo-100 text-indigo-700',
        purple: 'bg-purple-100 text-purple-700',
        orange: 'bg-orange-100 text-orange-700',
    };
    return (
        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${colorClasses[color] || colorClasses.gray}`}>
            {children}
        </span>
    );
};

export const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
    const calculateTimeLeft = () => {
        const difference = +new Date(targetDate) - +new Date();
        if (difference > 0) {
            return {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60)
            };
        }
        return null;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    if (!timeLeft) {
        return <span className="text-green-600 font-bold text-xs flex items-center gap-1"><CheckCircle size={12}/> Ready to Release</span>;
    }

    return (
        <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded border border-orange-200">
            {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
        </span>
    );
};

export const CountdownDisplay: React.FC<{ targetDate: string, onExpire?: () => void }> = ({ targetDate, onExpire }) => {
    const calculateTimeLeft = () => {
        const target = new Date(targetDate).getTime();
        const now = new Date().getTime();
        const difference = target - now;

        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                d: Math.floor(difference / (1000 * 60 * 60 * 24)),
                h: Math.floor((difference / (1000 * 60 * 60)) % 24),
                m: Math.floor((difference / 1000 / 60) % 60),
                s: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState<any>(calculateTimeLeft());
    const [isExpired, setIsExpired] = useState(false);
    
    // Use a ref so the effect doesn't re-trigger infinitely if passed as an inline arrow function
    const onExpireRef = useRef(onExpire);
    useEffect(() => {
        onExpireRef.current = onExpire;
    }, [onExpire]);

    useEffect(() => {
        setTimeLeft(calculateTimeLeft());
        const timer = setInterval(() => {
            const newTime = calculateTimeLeft();
            setTimeLeft(newTime);
            if (Object.keys(newTime).length === 0) {
                setIsExpired(true);
                if (onExpireRef.current) onExpireRef.current();
                clearInterval(timer);
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    const formatTime = (t: any) => {
        if (isExpired || Object.keys(t).length === 0) return <span className="text-green-600 font-bold text-[10px]">READY</span>;
        return `${t.d}d ${t.h}h ${t.m}m ${t.s}s`;
    };

    return (
        <span className="text-[10px] font-mono font-bold text-orange-600 bg-orange-100 px-2 py-1 rounded flex items-center gap-1 ml-auto">
            <Timer size={10} /> {formatTime(timeLeft)}
        </span>
    );
};