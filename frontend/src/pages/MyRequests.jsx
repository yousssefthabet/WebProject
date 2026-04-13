import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, Calendar, MapPin } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import { Card, CardContent } from '../components/common/Card';
import { ROUTES } from '../utils/constants';
import { formatCurrency, formatDate, formatTime } from '../utils/helpers';
import { bookingService } from '../services/bookingService';
import { useToast } from '../context/ToastContext';

const MyRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [processingId, setProcessingId] = useState(null);
    const { addToast } = useToast();

    const fetchMyRequests = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await bookingService.getMyRequests();
            const list = data?.results || data || [];
            setRequests(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error('Error fetching my requests:', err);
            const status = err?.response?.status;
            const message =
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message ||
                'Failed to load your requests.';
            setError(status ? `${message} (HTTP ${status})` : message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyRequests();
    }, []);

    const getStatusConfig = (status) => {
        switch (status) {
            case 'pending':
                return { icon: Clock, color: 'text-warning', bg: 'bg-yellow-50', label: 'Pending' };
            case 'accepted':
                return { icon: CheckCircle, color: 'text-success', bg: 'bg-green-50', label: 'Accepted' };
            case 'declined':
                return { icon: XCircle, color: 'text-error', bg: 'bg-red-50', label: 'Declined' };
            case 'cancelled':
                return { icon: XCircle, color: 'text-slate-500', bg: 'bg-slate-100', label: 'Cancelled' };
            default:
                return { icon: Clock, color: 'text-slate-500', bg: 'bg-slate-100', label: status };
        }
    };

    const handleCancel = async (bookingId) => {
        if (!window.confirm('Cancel this request?')) return;
        try {
            setProcessingId(bookingId);
            await bookingService.cancel(bookingId);
            addToast('Request cancelled.', 'info');
            fetchMyRequests();
        } catch (err) {
            console.error('Error cancelling request:', err);
            addToast(err?.response?.data?.message || 'Failed to cancel request.', 'error');
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <Layout>
            <div className="bg-slate-50 min-h-screen py-8">
                <div className="container mx-auto px-4">
                    <h1 className="text-2xl font-bold text-slate-900 mb-8">My Requests</h1>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="text-center py-12">
                                <p className="text-slate-500">Loading your requests...</p>
                            </div>
                        ) : error ? (
                            <div className="text-center py-12">
                                <p className="text-red-600 mb-4">{error}</p>
                                <Button onClick={fetchMyRequests}>Try Again</Button>
                            </div>
                        ) : (
                            requests.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-slate-500 mb-4">You haven't made any ride requests yet.</p>
                                    <Link to={ROUTES.SEARCH}>
                                        <Button>Find a Ride</Button>
                                    </Link>
                                </div>
                            ) : (
                                requests.map((req) => {
                                    const ride = req.ride;
                                    const statusConfig = getStatusConfig(req.status);
                                    const StatusIcon = statusConfig.icon;

                                    if (!ride) return null;

                                    return (
                                        <Card key={req.id}>
                                            <CardContent className="p-6">
                                                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                                        <Avatar src={null} size="lg" />
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="font-semibold text-slate-900">Ride request</span>
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                                                                    <StatusIcon size={12} className="mr-1" />
                                                                    {statusConfig.label}
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm text-slate-500">
                                                                <div className="flex items-center gap-1">
                                                                    <MapPin size={14} />
                                                                    <span>{ride.origin} → {ride.destination}</span>
                                                                </div>
                                                                <div className="hidden sm:block">•</div>
                                                                <div className="flex items-center gap-1">
                                                                    <Calendar size={14} />
                                                                    <span>{formatDate(ride.departure_time || ride.departureTime)}, {formatTime(ride.departure_time || ride.departureTime)}</span>
                                                                </div>
                                                            </div>
                                                            <p className="text-sm text-slate-500 mt-1">
                                                                Requested {req.seats} seat{req.seats > 1 ? 's' : ''}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-3 w-full md:w-auto">
                                                        {req.status === 'pending' && (
                                                            <Button
                                                                variant="outline"
                                                                className="w-full md:w-auto text-error hover:bg-red-50 hover:text-error border-error/20"
                                                                onClick={() => handleCancel(req.id)}
                                                                disabled={processingId === req.id}
                                                            >
                                                                Cancel Request
                                                            </Button>
                                                        )}
                                                        {req.status === 'accepted' && (
                                                            <Link to={ROUTES.RIDE_DETAILS(ride.id)} className="w-full md:w-auto">
                                                                <Button variant="outline" className="w-full">View Ride</Button>
                                                            </Link>
                                                        )}
                                                        {req.status === 'declined' && (
                                                            <Link to={ROUTES.SEARCH} className="w-full md:w-auto">
                                                                <Button variant="outline" className="w-full">Find Another Ride</Button>
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })
                            )
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default MyRequests;
