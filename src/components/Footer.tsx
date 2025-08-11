// src/components/Footer.tsx
'use client';

import Link from 'next/link';
import { IoLogoFacebook, IoLogoTwitter, IoLogoInstagram, IoLogoYoutube } from 'react-icons/io5';

export default function Footer() {
    return (
        // Changed background and text colors to be theme-aware
        <footer className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 py-12 px-6 transition-colors duration-300">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {/* Column 1: Logo & Description */}
                <div>
                    {/* Logo text color also needs to be theme-aware */}
                    <Link href="/" className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4 block">
                        DeviceBar
                    </Link>
                    <p className="text-sm leading-relaxed mb-4">
                        Your ultimate destination for high-performance PC components and accessories.
                        Built with passion, delivered with precision.
                    </p>
                    <div className="flex space-x-4">
                        {/* Social icons' hover colors can remain, but default color needs to be theme-aware */}
                        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                            <IoLogoFacebook className="h-6 w-6 text-gray-700 dark:text-gray-300 hover:text-blue-500 transition-colors duration-200" />
                        </a>
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                            <IoLogoTwitter className="h-6 w-6 text-gray-700 dark:text-gray-300 hover:text-blue-400 transition-colors duration-200" />
                        </a>
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                            <IoLogoInstagram className="h-6 w-6 text-gray-700 dark:text-gray-300 hover:text-pink-500 transition-colors duration-200" />
                        </a>
                        <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                            <IoLogoYoutube className="h-6 w-6 text-gray-700 dark:text-gray-300 hover:text-red-600 transition-colors duration-200" />
                        </a>
                    </div>
                </div>

                {/* Column 2: Support */}
                <div>
                    {/* Heading text color theme-aware */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Support</h3>
                    <ul className="space-y-2">
                        {/* Link text color theme-aware */}
                        <li><Link href="/help" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Help Center</Link></li>
                        <li><Link href="/contact" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Contact Us</Link></li>
                        <li><Link href="/returns" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Returns & Refunds</Link></li>
                        <li><Link href="/shipping" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Shipping Information</Link></li>
                        <li><Link href="/warranty" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Warranty</Link></li>
                    </ul>
                </div>

                {/* Column 3: Quick Links */}
                <div>
                    {/* Heading text color theme-aware */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Links</h3>
                    <ul className="space-y-2">
                        {/* Link text color theme-aware */}
                        <li><Link href="/about" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">About Us</Link></li>
                        <li><Link href="/blog" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Blog</Link></li>
                        <li><Link href="/privacy" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Privacy Policy</Link></li>
                        <li><Link href="/terms" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Terms & Conditions</Link></li>
                        <li><Link href="/sitemap" className="hover:text-gray-900 dark:hover:text-white transition-colors duration-200">Sitemap</Link></li>
                    </ul>
                </div>

                {/* Column 4: Newsletter & App */}
                <div>
                    {/* Heading text color theme-aware */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Newsletter</h3>
                    <p className="text-sm mb-4">Subscribe to our newsletter for exclusive offers and updates.</p>
                    <div className="flex mb-6">
                        <input
                            type="email"
                            placeholder="Your email address"
                            // Input field colors theme-aware
                            className="flex-grow p-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400"
                        />
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-r-md transition-colors duration-200">
                            Subscribe
                        </button>
                    </div>

                    {/* Heading text color theme-aware */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Download Our App</h3>
                    <div className="flex space-x-4">
                        <a href="#" className="inline-block">
                            <img src="https://placehold.co/120x40/000000/FFFFFF?text=App+Store" alt="App Store" className="rounded-md" />
                        </a>
                        <a href="#" className="inline-block">
                            <img src="https://placehold.co/120x40/000000/FFFFFF?text=Google+Play" alt="Google Play" className="rounded-md" />
                        </a>
                    </div>
                </div>
            </div>

            {/* Copyright Section */}
            {/* Border and text colors theme-aware */}
            <div className="border-t border-gray-300 dark:border-gray-600 mt-8 pt-6 text-center text-sm">
                <p>&copy; {new Date().getFullYear()} DeviceBar. All rights reserved.</p>
                <p className="mt-2">Designed and Developed by [Your Name/Company Name]</p>
            </div>
        </footer>
    );
}