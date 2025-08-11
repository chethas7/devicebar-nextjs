// src/components/ThemeSwitcher.tsx
'use client';

import { useTheme } from 'next-themes'; // Import useTheme hook
import { useEffect, useState } from 'react'; // Import useState for hydration safety
import { BsFillSunFill, BsFillMoonFill } from 'react-icons/bs';

export default function ThemeSwitcher() {
    const [mounted, setMounted] = useState(false);
    const { theme, setTheme } = useTheme(); // Get theme and setTheme from next-themes

    // useEffect only runs on the client, so now we can safely show the UI
    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null; // Don't render until mounted to prevent hydration errors
    }

    const handleToggle = () => {
        setTheme(theme === 'light' ? 'dark' : 'light'); // Toggle theme using next-themes
    };

    return (
        <button
            onClick={handleToggle}
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 shadow-md transition-colors duration-300 flex items-center justify-center"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? (
                <BsFillSunFill className="h-5 w-5" />
            ) : (
                <BsFillMoonFill className="h-5 w-5" />
            )}
        </button>
    );
}