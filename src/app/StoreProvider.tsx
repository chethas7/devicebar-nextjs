// src/app/StoreProvider.tsx
'use client';

import { useRef, useEffect } from 'react'; // Import useEffect
import { Provider } from 'react-redux';
import { makeStore, AppStore } from '../lib/redux/store';
import { useAppDispatch } from '../lib/redux/hooks'; // Import useAppDispatch
import { initializeAuth } from '../lib/redux/slices/authSlice'; // Import initializeAuth

// Create a component to handle the initialization dispatch
function AuthInitializer() {
    const dispatch = useAppDispatch();
    const initialized = useRef(false); // Use ref to ensure it runs only once

    useEffect(() => {
        // Dispatch only once on client mount
        if (!initialized.current) {
            dispatch(initializeAuth());
            initialized.current = true;
        }
    }, [dispatch]);

    return null; // This component doesn't render anything
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
    const storeRef = useRef<AppStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = makeStore();
    }

    return (
        <Provider store={storeRef.current}>
            <AuthInitializer /> {/* Render the initializer component here */}
            {children}
        </Provider>
    );
}