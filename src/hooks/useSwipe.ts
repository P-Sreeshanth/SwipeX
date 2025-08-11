import { useState, useRef, useEffect } from 'react';

export const useSwipe = (onSwipe: (direction: 'left' | 'right') => void) => {
    const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
    const [isSwiping, setIsSwiping] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        let startX = 0;
        let currentX = 0;
        let isDragging = false;

        const handleStart = (clientX: number) => {
            startX = clientX;
            currentX = clientX;
            isDragging = true;
            setIsSwiping(true);
        };

        const handleMove = (clientX: number) => {
            if (!isDragging) return;
            currentX = clientX;
            const diffX = currentX - startX;
            
            if (Math.abs(diffX) > 10) {
                setSwipeDirection(diffX > 0 ? 'right' : 'left');
            }
        };

        const handleEnd = () => {
            if (!isDragging) return;
            const diffX = currentX - startX;
            const threshold = 100;
            
            if (Math.abs(diffX) > threshold) {
                const direction = diffX > 0 ? 'right' : 'left';
                onSwipe(direction);
            }
            
            isDragging = false;
            setIsSwiping(false);
            setSwipeDirection(null);
        };

        // Touch events
        const handleTouchStart = (e: TouchEvent) => {
            handleStart(e.touches[0].clientX);
        };

        const handleTouchMove = (e: TouchEvent) => {
            handleMove(e.touches[0].clientX);
        };

        const handleTouchEnd = () => {
            handleEnd();
        };

        // Mouse events
        const handleMouseDown = (e: MouseEvent) => {
            handleStart(e.clientX);
            e.preventDefault();
        };

        const handleMouseMove = (e: MouseEvent) => {
            handleMove(e.clientX);
        };

        const handleMouseUp = () => {
            handleEnd();
        };

        // Add event listeners
        element.addEventListener('touchstart', handleTouchStart);
        element.addEventListener('touchmove', handleTouchMove);
        element.addEventListener('touchend', handleTouchEnd);
        element.addEventListener('mousedown', handleMouseDown);
        
        const handleGlobalMouseMove = (e: MouseEvent) => {
            if (isDragging) handleMouseMove(e);
        };
        
        const handleGlobalMouseUp = () => {
            if (isDragging) handleMouseUp();
        };

        document.addEventListener('mousemove', handleGlobalMouseMove);
        document.addEventListener('mouseup', handleGlobalMouseUp);

        return () => {
            element.removeEventListener('touchstart', handleTouchStart);
            element.removeEventListener('touchmove', handleTouchMove);
            element.removeEventListener('touchend', handleTouchEnd);
            element.removeEventListener('mousedown', handleMouseDown);
            document.removeEventListener('mousemove', handleGlobalMouseMove);
            document.removeEventListener('mouseup', handleGlobalMouseUp);
        };
    }, [onSwipe]);

    return { ref, swipeDirection, isSwiping };
};