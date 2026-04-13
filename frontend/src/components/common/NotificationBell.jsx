import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';

const NotificationBell = () => {
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const { user } = useAuth();

    const isDriver = (() => {
        const roles = user?.roles || [];
        return roles.includes('DRIVER') || roles.includes('ROLE_DRIVER') || roles.includes('RIDER') || roles.includes('ROLE_RIDER');
    })();

    const lastSeenKey = 'driverBookingLastSeen';

    const getLastSeenMs = () => {
        const raw = localStorage.getItem(lastSeenKey);
        const ms = raw ? Number(raw) : 0;
        return Number.isFinite(ms) ? ms : 0;
    };

    const markSeenNow = () => {
        localStorage.setItem(lastSeenKey, String(Date.now()));
        setUnreadCount(0);
    };

    // Notifications = new bookings for the driver (pending OR instant accepted)
    const fetchUnreadCount = async () => {
        try {
            if (!user) {
                setUnreadCount(0);
                return;
            }
            const data = await bookingService.getAllBookings({ as: 'driver' });
            const list = data?.results || data || [];
            const lastSeen = getLastSeenMs();
            const count = Array.isArray(list)
                ? list.filter((b) => {
                    const createdMs = b?.created_at ? Date.parse(b.created_at) : 0;
                    return Number.isFinite(createdMs) && createdMs > lastSeen;
                }).length
                : 0;
            setUnreadCount(count);
        } catch (error) {
            // If backend rejects "as=driver" for non-drivers, just show 0
            const status = error?.response?.status;
            if (status === 401 || status === 403) {
                setUnreadCount(0);
                return;
            }
            console.error('Error fetching unread count:', error);
        }
    };

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 10000);
        return () => clearInterval(interval);
    }, [user?.id, isDriver]);

    const handleToggle = () => {
        const next = !isOpen;
        setIsOpen(next);
        // Refresh when opening so it feels instant
        if (next) {
            fetchUnreadCount();
            // When driver opens the bell, consider them "seen"
            markSeenNow();
        }
    };

    return (
        <div className="relative">
            <button
                onClick={handleToggle}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Notifications"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <NotificationDropdown
                    onClose={() => setIsOpen(false)}
                />
            )}
        </div>
    );
};

export default NotificationBell;
