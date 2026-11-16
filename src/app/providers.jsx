import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { queryClient } from '@/services/queryClient';

const toastOptions = {
    duration: 4000,
    style: {
        fontFamily: 'inherit',
        fontSize: '0.875rem',
        color: '#11152d',
        border: '1px solid #e8eaf2',
        borderRadius: '0.75rem',
        boxShadow: '0 8px 24px rgba(17, 21, 45, 0.06), 0 2px 6px rgba(17, 21, 45, 0.04)',
    },
    success: { iconTheme: { primary: '#067647', secondary: '#ffffff' } },
    error: { iconTheme: { primary: '#ba1a1a', secondary: '#ffffff' } },
};

export default function AppProviders({ children }) {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                {children}
                <Toaster position="top-right" toastOptions={toastOptions} />
            </AuthProvider>
            {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />}
        </QueryClientProvider>
    );
}