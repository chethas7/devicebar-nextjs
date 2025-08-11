// src/components/Navbar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeSwitcher from './ThemeSwitcher';
import { IoSearchOutline, IoHeartOutline, IoCartOutline, IoPersonOutline, IoLogOutOutline } from 'react-icons/io5';
import { useAppDispatch, useAppSelector } from '../lib/redux/hooks';
import { openModal } from '../lib/redux/slices/modalSlice';
import { logout } from '../lib/redux/slices/authSlice';
import { useState } from 'react';

export default function Navbar() {
    const pathname = usePathname();
    const dispatch = useAppDispatch();

    const isLoggedIn = useAppSelector((state) => state.auth.isLoggedIn);
    const user = useAppSelector((state) => state.auth.user);
    const isAdmin = user?.isAdmin; // Correctly get isAdmin status

    // DEBUG LOGS to check state in Navbar
    console.log('Navbar State: isLoggedIn:', isLoggedIn, 'isAdmin:', isAdmin, 'user:', user);

    const handleLoginClick = () => {
        dispatch(openModal({ type: 'login' }));
    };

    const handleLogout = () => {
        dispatch(logout());
        console.log('Logged out via Redux');
    };

    const baseNavLinks = [
        { name: 'Home', href: '/' },
        { name: 'Contact', href: '/contact' },
        { name: 'About', href: '/about' },
    ];

    const navLinks = isAdmin
        ? [...baseNavLinks, { name: 'Admin', href: '/admin/products/create' }]
        : baseNavLinks;

    const userProfileImage = user?.profileImage || 'https://placehold.co/40x40/cccccc/ffffff?text=User';

    return (
        <nav className="bg-white dark:bg-gray-800 shadow-lg py-4 px-6 flex flex-col md:flex-row justify-between items-center gap-4 transition-colors duration-300">
            {/* Left Group: Logo and Navigation Links */}
            <div className="flex items-center gap-8 flex-grow md:flex-grow-0">
                {/* Logo/Site Title */}
                <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white flex-shrink-0">
                    DeviceBar
                </Link>
                <div className="hidden md:flex items-center gap-x-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`
                                text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200 whitespace-nowrap
                                ${pathname === link.href ? 'border-b-2 border-red-500 text-red-500' : ''}
                            `}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>
            </div>
            <div className="flex items-center gap-6 mt-4 md:mt-0">
                <div className="relative flex-grow">
                    <input
                        type="text"
                        placeholder="What are you looking for?"
                        className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200 min-w-[350px]"
                    />
                    <IoSearchOutline className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400" />
                </div>
                <Link href="/wishlist" className="text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200">
                    <IoHeartOutline className="h-6 w-6" />
                </Link>
                <Link href="/cart" className="text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200 relative">
                    <IoCartOutline className="h-6 w-6" />
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">0</span>
                </Link>
                {isLoggedIn ? (
                    <>
                        <Link href="/profile" className="flex items-center gap-1">
                            <img
                                src={userProfileImage}
                                alt={user?.name || 'User Profile'}
                                className="h-8 w-8 rounded-full object-cover border-2 border-transparent hover:border-blue-500 transition-all duration-200"
                            />
                            <span className="hidden lg:inline text-gray-700 dark:text-gray-300">{user?.firstName || 'Profile'}</span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="text-gray-700 hover:text-red-600 dark:text-gray-300 dark:hover:text-red-400 transition-colors duration-200 p-1 rounded-full flex items-center justify-center"
                            aria-label="Logout"
                        >
                            <IoLogOutOutline className="h-6 w-6" />
                        </button>
                    </>
                ) : (
                    <button onClick={handleLoginClick} className="text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors duration-200">
                        <IoPersonOutline className="h-6 w-6" />
                    </button>
                )}
                <ThemeSwitcher />
            </div>
            <div className="md:hidden flex items-center">
                <Link href="/search" className="text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200 mr-4">
                    <IoSearchOutline className="h-6 w-6" />
                </Link>
                <button className="text-gray-700 dark:text-gray-300">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                    </svg>
                </button>
            </div>
        </nav>
    );
}