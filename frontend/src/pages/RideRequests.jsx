import React, { useState, useEffect } from 'react';
import { Check, X, MapPin, Calendar, User, MessageSquare, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import { Card, CardContent } from '../components/common/Card';
import { bookingService } from '../services/bookingService';
import { formatCurrency, formatDate, formatTime } from '../utils/helpers';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../utils/constants';

const RideRequests = () => {
    const [requests, setRequests] = useState([]);
    const [allRequests, setAllRequests] = useState([]);
    const [passengerAccepted, setPassengerAccepted] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [processingId, setProcessingId] = useState(null);
    const [activeTab, setActiveTab] = useState('pending'); // pending | all
    const { addToast } = useToast();
    const { user } = useAuth();

    const isDriver = (() => {
        const roles = user?.roles || [];
        return roles.includes('DRIVER') || roles.includes('ROLE_DRIVER') || roles.includes('RIDER') || roles.includes('ROLE_RIDER');
    })();

    useEffect(() => {
        fetchRideRequests();
    }, []);

    const fetchRideRequests = async () => {
        try {
            setLoading(true);
            setError(null);

            if (isDriver) {
                // Driver view: bookings for their rides
                const data = await bookingService.getAllBookings({ as: 'driver' });
                const list = data.results || data;
                const safeList = Array.isArray(list) ? list : [];
                setAllRequests(safeList);
                setRequests(safeList.filter((b) => String(b.status || '').toLowerCase() === 'pending'));
            } else {
                // Passenger view: rides where passenger was accepted
                const data = await bookingService.getMyRequests();
                const list = data?.results || data || [];
                const safeList = Array.isArray(list) ? list : [];
                setPassengerAccepted(safeList.filter((b) => String(b.status || '').toLowerCase() === 'accepted'));
            }
        } catch (err) {
            console.error('Error fetching ride requests:', err);
            const status = err?.response?.status;
            const message =
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message ||
                'Failed to load ride requests.';
            setError(status ? `${message} (HTTP ${status})` : message);
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (bookingId) => {
        if (!window.confirm('Accept this ride request?')) {
            return;
        }

        try {
            setProcessingId(bookingId);
            await bookingService.accept(bookingId);
            addToast('Ride request accepted successfully!', 'success');

            // Refresh list
            fetchRideRequests();
        } catch (err) {
            console.error('Error accepting request:', err);
            addToast(
                err.response?.data?.error || 'Failed to accept request. Please try again.',
                'error'
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleDecline = async (bookingId) => {
        if (!window.confirm('Decline this ride request?')) {
            return;
        }

        try {
            setProcessingId(bookingId);
            await bookingService.decline(bookingId);
            addToast('Ride request declined.', 'info');

            // Refresh list
            fetchRideRequests();
        } catch (err) {
            console.error('Error declining request:', err);
            addToast(
                err.response?.data?.error || 'Failed to decline request. Please try again.',
                'error'
            );
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center min-h-screen">
                    <div className="text-xl text-slate-600">Loading ride requests...</div>
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <div className="flex justify-center items-center min-h-screen">
                    <div className="text-center">
                        <p className="text-red-600 text-xl mb-4">{error}</p>
                        <Button onClick={fetchRideRequests}>Try Again</Button>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="bg-slate-50 min-h-screen py-8">
                <div className="container mx-auto px-4">
                    {!isDriver ? (
                        <>
                            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900">My Accepted Rides</h1>
                                    <p className="text-slate-600 mt-1">
                                        Rides where a driver accepted your request
                                    </p>
                                </div>
                                <div className="px-4 py-2 bg-primary/10 rounded-lg">
                                    <span className="text-sm font-medium text-primary">
                                        {passengerAccepted.length} Accepted
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {passengerAccepted.length === 0 ? (
                                    <Card>
                                        <CardContent className="p-12 text-center">
                                            <MessageSquare size={48} className="mx-auto mb-4 text-slate-300" />
                                            <p className="text-slate-500 text-lg mb-2">
                                                No accepted rides yet
                                            </p>
                                            <p className="text-slate-400 text-sm">
                                                Send a request from ride details, then wait for the driver to accept.
                                            </p>
                                            <div className="mt-6">
                                                <Link to={ROUTES.MY_REQUESTS}>
                                                    <Button variant="outline">View all my requests</Button>
                                                </Link>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    passengerAccepted.map((b) => (
                                        <Card key={b.id} className="hover:shadow-md transition-shadow">
                                            <CardContent className="p-6">
                                                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                                        <div className="flex-1">
                                                            <div className="font-semibold text-slate-900 text-lg mb-1">
                                                                {b.ride?.origin} → {b.ride?.destination}
                                                            </div>
                                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                                <Calendar size={14} className="text-slate-400" />
                                                                <span>
                                                                    {formatDate(b.ride?.departure_time)},{' '}
                                                                    {formatTime(b.ride?.departure_time)}
                                                                </span>
                                                            </div>
                                                            <div className="mt-2 text-sm text-slate-600">
                                                                Seats: {b.seats}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-3 w-full md:w-auto">
                                                        <Link to={ROUTES.RIDE_DETAILS(b.ride?.id)} className="w-full md:w-auto">
                                                            <Button className="w-full">View details</Button>
                                                        </Link>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900">Ride Requests</h1>
                                    <p className="text-slate-600 mt-1">
                                        Manage booking requests for your rides
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="px-4 py-2 bg-primary/10 rounded-lg">
                                        <span className="text-sm font-medium text-primary">
                                            {requests.length} Pending
                                        </span>
                                    </div>
                                    <div className="px-4 py-2 bg-slate-200/60 rounded-lg">
                                        <span className="text-sm font-medium text-slate-700">
                                            {allRequests.length} Total
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 mb-4">
                                <button
                                    className={`px-4 py-2 rounded-lg text-sm font-medium border ${activeTab === 'pending'
                                        ? 'bg-white border-slate-200 text-slate-900 shadow-sm'
                                        : 'bg-transparent border-transparent text-slate-600 hover:bg-white/60'
                                        }`}
                                    onClick={() => setActiveTab('pending')}
                                >
                                    Pending
                                </button>
                                <button
                                    className={`px-4 py-2 rounded-lg text-sm font-medium border ${activeTab === 'all'
                                        ? 'bg-white border-slate-200 text-slate-900 shadow-sm'
                                        : 'bg-transparent border-transparent text-slate-600 hover:bg-white/60'
                                        }`}
                                    onClick={() => setActiveTab('all')}
                                >
                                    All
                                </button>
                            </div>

                            <div className="space-y-4">
                                {(activeTab === 'pending' ? requests : allRequests).length === 0 ? (
                                    <Card>
                                        <CardContent className="p-12 text-center">
                                            <MessageSquare size={48} className="mx-auto mb-4 text-slate-300" />
                                            <p className="text-slate-500 text-lg mb-2">
                                                {activeTab === 'pending' ? 'No pending ride requests' : 'No ride requests'}
                                            </p>
                                            <p className="text-slate-400 text-sm">
                                                {activeTab === 'pending'
                                                    ? "If a ride uses instant booking, requests may be auto-accepted and appear in the 'All' tab."
                                                    : "When passengers request to join your rides, they'll appear here."}
                                            </p>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    (activeTab === 'pending' ? requests : allRequests).map((booking) => (
                                        <Card key={booking.id} className="hover:shadow-md transition-shadow">
                                            <CardContent className="p-6">
                                                <div className="flex flex-col lg:flex-row gap-6">
                                                    {/* Passenger Info */}
                                                    <div className="flex items-start gap-4 flex-1">
                                                        <Avatar
                                                            src={booking.passenger.avatar}
                                                            alt={booking.passenger.full_name}
                                                            size="lg"
                                                        />
                                                        <div className="flex-1">
                                                            <h3 className="font-semibold text-slate-900 text-lg mb-1">
                                                                {booking.passenger.full_name}
                                                            </h3>
                                                            <div className="flex items-center gap-4 text-sm text-slate-600 mb-3">
                                                                <div className="flex items-center gap-1">
                                                                    <User size={14} />
                                                                    <span>{booking.passenger.rides_taken} rides taken</span>
                                                                </div>
                                                                {booking.passenger.rating > 0 && (
                                                                    <div className="flex items-center gap-1">
                                                                        <span className="text-yellow-500">★</span>
                                                                        <span>{booking.passenger.rating.toFixed(1)}</span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Ride Details */}
                                                            <div className="space-y-2 mb-3">
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <MapPin size={14} className="text-slate-400" />
                                                                    <span className="text-slate-700">
                                                                        {booking.ride.origin} → {booking.ride.destination}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <Calendar size={14} className="text-slate-400" />
                                                                    <span className="text-slate-700">
                                                                        {formatDate(booking.ride.departure_time)},{' '}
                                                                        {formatTime(booking.ride.departure_time)}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <Users size={14} className="text-slate-400" />
                                                                    <span className="text-slate-700">
                                                                        Requesting {booking.seats} seat{booking.seats > 1 ? 's' : ''}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* Passenger Message */}
                                                            {booking.message && (
                                                                <div className="bg-slate-50 rounded-lg p-3 mt-3">
                                                                    <p className="text-xs text-slate-500 mb-1 font-medium">
                                                                        Message from passenger:
                                                                    </p>
                                                                    <p className="text-sm text-slate-700">
                                                                        {booking.message}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex lg:flex-col gap-3 justify-end">
                                                        {String(booking.status || '').toLowerCase() === 'pending' ? (
                                                            <>
                                                                <Button
                                                                    onClick={() => handleAccept(booking.id)}
                                                                    disabled={processingId === booking.id}
                                                                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-6"
                                                                >
                                                                    <Check size={18} />
                                                                    Accept
                                                                </Button>
                                                                <Button
                                                                    variant="outline"
                                                                    onClick={() => handleDecline(booking.id)}
                                                                    disabled={processingId === booking.id}
                                                                    className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50 px-6"
                                                                >
                                                                    <X size={18} />
                                                                    Decline
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <div className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium text-center">
                                                                Status: {String(booking.status || '').toUpperCase()}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default RideRequests;
