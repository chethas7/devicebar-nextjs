// src/components/LoginSignupModal.tsx
'use client';

import { useState, FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../lib/redux/hooks';
import { closeModal, setModalType, ModalType, setModalData } from '../lib/redux/slices/modalSlice';
import { loginSuccess, loginFailure, setAuthLoading } from '../lib/redux/slices/authSlice';
import { IoCloseOutline, IoLogoGoogle } from 'react-icons/io5';
import { toast } from 'react-toastify';

export default function LoginSignupModal() {
    const dispatch = useAppDispatch();
    const { isOpen, type: currentModalType, data: modalData } = useAppSelector((state) => state.modal);
    const { isLoading, error: authError } = useAppSelector((state) => state.auth);

    const [email, setEmail] = useState(modalData?.email || '');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [formError, setFormError] = useState<string | null>(null);

    useState(() => {
        setEmail(modalData?.email || '');
        setPassword('');
        setFirstName('');
        setLastName('');
        setConfirmPassword('');
        setOtp('');
        setFormError(null);
    }, [currentModalType, modalData]);


    if (!isOpen) return null;

    const handleLoginSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        dispatch(setAuthLoading(true));

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const result = await response.json();

            if (response.ok) {
                dispatch(loginSuccess({ user: result.user, token: result.token }));
                dispatch(closeModal());
                toast.success(result.message || 'Login successful!');
            } else {
                setFormError(result.message || 'Login failed.');
                toast.error(result.message || 'Login failed.');
                dispatch(loginFailure(result.message || 'Login failed.'));
            }
        } catch (err: any) {
            console.error('Login fetch error:', err);
            setFormError('Network error. Please try again.');
            toast.error('Network error. Please try again.');
            dispatch(loginFailure('Network error.'));
        } finally {
            dispatch(setAuthLoading(false));
        }
    };

    const handleSignupSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        dispatch(setAuthLoading(true));

        if (password !== confirmPassword) {
            setFormError('Passwords do not match.');
            toast.error('Passwords do not match.');
            dispatch(setAuthLoading(false));
            return;
        }

        try {
            const response = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firstName, lastName, email, password }),
            });

            const result = await response.json();

            if (response.ok) {
                toast.success(result.message || 'OTP sent successfully!');
                dispatch(setModalData({ email }));
                dispatch(setModalType('otp-verification'));
            } else {
                setFormError(result.message || 'Failed to send OTP.');
                toast.error(result.message || 'Failed to send OTP.');
                dispatch(loginFailure(result.message || 'Failed to send OTP.'));
            }
        } catch (err: any) {
            console.error('Send OTP fetch error:', err);
            setFormError('Network error. Please try again.');
            toast.error('Network error. Please try again.');
            dispatch(loginFailure('Network error.'));
        } finally {
            dispatch(setAuthLoading(false));
        }
    };

    const handleOtpSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        dispatch(setAuthLoading(true));

        try {
            const response = await fetch('/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: modalData?.email || email, otp }),
            });

            const result = await response.json();

            if (response.ok) {
                dispatch(loginSuccess({ user: result.user, token: result.token }));
                dispatch(closeModal());
                toast.success(result.message || 'Registration successful!');
            } else {
                setFormError(result.message || 'OTP verification failed.');
                toast.error(result.message || 'OTP verification failed.');
                dispatch(loginFailure(result.message || 'OTP verification failed.'));
            }
        } catch (err: any) {
            console.error('Verify OTP fetch error:', err);
            setFormError('Network error. Please try again.');
            toast.error('Network error. Please try again.');
            dispatch(loginFailure('Network error.'));
        } finally {
            dispatch(setAuthLoading(false));
        }
    };

    const handleGoogleSignIn = async () => {
        setFormError(null);
        dispatch(setAuthLoading(true));
        toast.info('Initiating Google Sign-In...');

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            const googleUser = { id: 'googleUser1', name: 'Google User', email: 'google@example.com', profileImage: 'https://placehold.co/40x40/FF5733/ffffff?text=G' };
            const googleToken = 'fake-google-jwt-token';
            dispatch(loginSuccess({ user: googleUser, token: googleToken }));
            dispatch(closeModal());
            toast.success('Signed in with Google successfully!');
        } catch (err: any) {
            console.error('Google Sign-In simulation failed:', err);
            setFormError('Google Sign-In failed.');
            toast.error('Google Sign-In failed.');
            dispatch(loginFailure('Google Sign-In failed.'));
        } finally {
            dispatch(setAuthLoading(false));
        }
    };

    const renderLoginForm = () => (
        <form onSubmit={handleLoginSubmit} className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">Login</h2>
            {(formError || authError) && <p className="text-red-500 text-sm text-center">{formError || authError}</p>}
            {isLoading && <p className="text-blue-500 text-sm text-center">Logging in...</p>}
            <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input
                    type="email"
                    id="login-email"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                />
            </div>
            <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                <input
                    type="password"
                    id="login-password"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                />
            </div>
            <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                disabled={isLoading}
            >
                {isLoading ? 'Logging In...' : 'Login'}
            </button>
            <div className="relative flex items-center justify-center py-4">
                <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
                <div className="absolute bg-white dark:bg-gray-800 px-3 text-sm text-gray-500 dark:text-gray-400">
                    Or
                </div>
            </div>
            <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                disabled={isLoading}
            >
                <IoLogoGoogle className="h-5 w-5 mr-2" /> Sign in with Google
            </button>
            <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
                Don't have an account?{' '}
                <button
                    type="button"
                    onClick={() => { dispatch(setModalType('signup')); setFormError(null); }}
                    className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                    disabled={isLoading}
                >
                    Sign Up
                </button>
            </p>
        </form>
    );

    const renderSignupForm = () => (
        <form onSubmit={handleSignupSubmit} className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">Sign Up</h2>
            {(formError || authError) && <p className="text-red-500 text-sm text-center">{formError || authError}</p>}
            {isLoading && <p className="text-blue-500 text-sm text-center">Sending OTP...</p>}
            <div>
                <label htmlFor="first-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
                <input
                    type="text"
                    id="first-name"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    disabled={isLoading}
                />
            </div>
            <div>
                <label htmlFor="last-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
                <input
                    type="text"
                    id="last-name"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    disabled={isLoading}
                />
            </div>
            <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input
                    type="email"
                    id="signup-email"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                />
            </div>
            <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                <input
                    type="password"
                    id="signup-password"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                />
            </div>
            <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Password</label>
                <input
                    type="password"
                    id="confirm-password"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={isLoading}
                />
            </div>
            <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                disabled={isLoading}
            >
                {isLoading ? 'Sending OTP...' : 'Sign Up'}
            </button>
            <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
                Already have an account?{' '}
                <button
                    type="button"
                    onClick={() => { dispatch(setModalType('login')); setFormError(null); }}
                    className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                    disabled={isLoading}
                >
                    Login
                </button>
            </p>
        </form>
    );

    const renderOtpVerificationForm = () => (
        <form onSubmit={handleOtpSubmit} className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">Verify Your Email</h2>
            {(formError || authError) && <p className="text-red-500 text-sm text-center">{formError || authError}</p>}
            {isLoading && <p className="text-blue-500 text-sm text-center">Verifying...</p>}
            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                An OTP has been sent to your email: <span className="font-semibold">{modalData?.email || email}</span>
            </p>
            <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 dark:text-gray-300">OTP</label>
                <input
                    type="text"
                    id="otp"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    maxLength={6}
                    disabled={isLoading}
                />
            </div>
            <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                disabled={isLoading}
            >
                {isLoading ? 'Verifying...' : 'Verify'}
            </button>
            <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
                Didn't receive OTP?{' '}
                <button
                    type="button"
                    onClick={() => { console.log('Resend OTP for:', modalData?.email || email); /* TODO: Implement resend OTP API call */ }}
                    className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                    disabled={isLoading}
                >
                    Resend
                </button>
            </p>
        </form>
    );

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* CHANGED BACKGROUND HERE */}
            <div className="relative bg-gray-100 dark:bg-gray-700 rounded-lg shadow-xl transform transition-all sm:max-w-lg sm:w-full p-6">
                <button
                    type="button"
                    className="absolute top-3 right-3 text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                    onClick={() => { dispatch(closeModal()); setFormError(null); }}
                    aria-label="Close modal"
                >
                    <IoCloseOutline className="h-6 w-6" />
                </button>

                <div className="mt-4">
                    {currentModalType === 'login' && renderLoginForm()}
                    {currentModalType === 'signup' && renderSignupForm()}
                    {currentModalType === 'otp-verification' && renderOtpVerificationForm()}
                </div>
            </div>
        </div>
    );
}