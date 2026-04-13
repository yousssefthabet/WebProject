import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import { rideService } from '../services/rideService';
import { ROUTES } from '../utils/constants';

const EditRide = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const ride = await rideService.getById(id);
        setValue('origin', ride.origin || '');
        setValue('destination', ride.destination || '');
        const dt = ride.departure_time ? new Date(ride.departure_time) : null;
        if (dt && !Number.isNaN(dt.getTime())) {
          const yyyy = dt.getFullYear();
          const mm = String(dt.getMonth() + 1).padStart(2, '0');
          const dd = String(dt.getDate()).padStart(2, '0');
          const hh = String(dt.getHours()).padStart(2, '0');
          const min = String(dt.getMinutes()).padStart(2, '0');
          setValue('date', `${yyyy}-${mm}-${dd}`);
          setValue('time', `${hh}:${min}`);
        }
        setValue('price', ride.price ?? '');
        setValue('seats', ride.total_seats ?? ride.seats_available ?? '');
        setValue('description', ride.description ?? '');
        setValue('instantBooking', Boolean(ride.instant_booking));
        setValue('smoking', Boolean(ride.preferences?.smoking_allowed));
        setValue('pets', Boolean(ride.preferences?.pets_allowed));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, setValue]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = {
        origin: data.origin,
        origin_address: data.origin,
        destination: data.destination,
        destination_address: data.destination,
        departure_time: `${data.date}T${data.time}:00`,
        price: data.price === '' ? null : Number(data.price),
        seats_available: Number(data.seats),
        total_seats: Number(data.seats),
        description: data.description || '',
        instant_booking: Boolean(data.instantBooking),
        preferences: {
          smoking_allowed: Boolean(data.smoking),
          pets_allowed: Boolean(data.pets),
          music_allowed: true,
          chat_allowed: true,
        },
      };

      await rideService.update(id, payload);
      navigate(ROUTES.MY_RIDES);
    } catch (e) {
      // eslint-disable-next-line no-alert
      alert(e?.response?.data?.message || 'Failed to update ride.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">Loading…</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white rounded-2xl shadow p-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Edit Ride</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">From</label>
                <input
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg"
                  {...register('origin', { required: 'Origin is required' })}
                />
                {errors.origin && <p className="text-xs text-red-600 mt-1">{errors.origin.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">To</label>
                <input
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg"
                  {...register('destination', { required: 'Destination is required' })}
                />
                {errors.destination && <p className="text-xs text-red-600 mt-1">{errors.destination.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg"
                    {...register('date', { required: 'Date is required' })}
                  />
                  {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg"
                    {...register('time', { required: 'Time is required' })}
                  />
                  {errors.time && <p className="text-xs text-red-600 mt-1">{errors.time.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Seats</label>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg"
                    {...register('seats', { required: 'Seats is required' })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg"
                    {...register('price', { required: 'Price is required' })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg h-24"
                  {...register('description')}
                />
              </div>

              <div className="flex items-center gap-3">
                <input type="checkbox" {...register('instantBooking')} />
                <span className="text-sm text-slate-700">Instant booking</span>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => navigate(ROUTES.MY_RIDES)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={saving}>
                  Save changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default EditRide;

