// src/app/admin/layout.tsx
'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { logout } from '@/lib/redux/slices/authSlice';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { IoLogOutOutline } from 'react-icons/io5';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { isLoggedIn, user } = useAppSelector((state) => state.auth);

    useEffect(() => {
        if (!isLoggedIn || !user?.isAdmin) {
            toast.error('You do not have permission to access the admin panel.');
            router.push('/');
        }
    }, [isLoggedIn, user?.isAdmin, router]);

    if (!isLoggedIn || !user?.isAdmin) {
        return null;
    }

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully!');
        router.push('/');
    };

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
            {/* Admin Sidebar */}
            <aside className="w-64 bg-white dark:bg-gray-800 shadow-lg p-6 flex flex-col">
                <div className="flex-grow">
                    <h2 className="text-2xl font-bold mb-6 text-pink-600 dark:text-pink-400">FOREVER.</h2>
                    <div className="text-sm font-semibold mb-6">ADMIN PANEL</div>
                    <nav className="space-y-4">
                        <Link href="/admin/products/create" className="block p-4 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                            <span className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white">Add Items</span>
                        </Link>
                        <Link href="/admin/products/list" className="block p-4 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                            <span className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white">List Items</span>
                        </Link>
                        <Link href="/admin/categories" className="block p-4 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                            <span className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white">Categories</span>
                        </Link>
                        <Link href="/admin/orders" className="block p-4 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                            <span className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white">Orders</span>
                        </Link>
                    </nav>
                </div>
                {/* Logout button */}
                <button
                    onClick={handleLogout}
                    className="mt-8 text-white bg-black dark:bg-pink-600 dark:hover:bg-pink-700 hover:bg-gray-800 py-2 px-4 rounded-lg font-medium transition-colors duration-200"
                >
                    <IoLogOutOutline className="inline-block mr-2" /> Logout
                </button>
            </aside>

            {/* Main Content Area */}
            <div className="flex-grow p-6">
                {children}
            </div>
        </div>
    );
}