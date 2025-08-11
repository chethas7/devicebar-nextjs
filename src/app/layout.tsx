// src/app/layout.tsx
'use client';

import './globals.css';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import StoreProvider from './StoreProvider';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoginSignupModal from '../components/LoginSignupModal';
import { ToastContainer } from 'react-toastify'; // Import ToastContainer
import 'react-toastify/dist/ReactToastify.css'; // Import Toastify CSS

const inter = Inter({ subsets: ['latin'] });

// export const metadata = {
//   title: 'DeviceBar - PC Accessories',
//   description: 'Your one-stop shop for high-quality PC components.',
// };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} flex flex-col min-h-screen`}>
        <ThemeProvider attribute="data-theme" defaultTheme="light">
          <StoreProvider>
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
            <LoginSignupModal />
            <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="colored" /> {/* Add ToastContainer here */}
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}