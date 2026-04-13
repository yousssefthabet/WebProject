import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Clock, X } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { bookingService } from '../../services/bookingService';

const NotificationDropdown = ({ onClose }) => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchRequests();

        // Close on click outside
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const data = await bookingService.getAllBookings({ as: 'driver' });
            const list = data?.results || data || [];
            setRequests(Array.isArray(list) ? list.slice(0, 5) : []);
        } catch (error) {
            console.error('Error fetching ride requests:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            ref={dropdownRef}
            className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-slate-200 z-50"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
                <h3 className="font-semibold text-slate-900">Recent Bookings</h3>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
                {loading ? (
                    <div className="p-8 text-center text-slate-500">
                        Loading ride requests...
                    </div>
                ) : requests.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        <Bell size={48} className="mx-auto mb-3 text-slate-300" />
                        <p>No bookings yet</p>
                    </div>
                ) : (
                    requests.map((booking) => (
                        <div
                            key={booking.id}
                            className="p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors"
                        >
                            <div className="flex gap-3">
                                <div className="flex-shrink-0">
                                    <Clock className="text-blue-500" size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-900 mb-1">
                                        New request from {booking.passenger?.full_name || booking.passenger?.username || 'Passenger'}
                                    </p>
                                    <p className="text-xs text-slate-600 line-clamp-2 mb-2">
                                        {booking.ride?.origin} → {booking.ride?.destination} • {booking.seats} seat{booking.seats > 1 ? 's' : ''}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-slate-400">
                                            {(booking.status || 'pending').toString().toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer */}
            {requests.length > 0 && (
                <div className="p-3 border-t border-slate-200 text-center">
                    <Link
                        to={ROUTES.RIDE_REQUESTS}
                        className="text-sm text-primary hover:text-primary-dark transition-colors font-medium"
                        onClick={onClose}
                    >
                        Open ride requests
                    </Link>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
