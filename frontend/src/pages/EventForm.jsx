import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { ROUTES } from '../utils/constants';
import { eventService } from '../services/eventService';

const EVENT_TYPES = ['MOUNTAIN', 'BEACH', 'CITY_TOUR', 'CAMPING'];

export default function EventForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [form, setForm] = useState({
        title: '',
        description: '',
        destination: '',
        date: '',
        price: 0,
        type: '',
        organizerId: '',
    });

    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        (async () => {
            setLoading(true);
            setError(null);
            try {
                const e = await eventService.getById(Number(id));
                if (cancelled) return;
                const d = e.date ? String(e.date).slice(0, 10) : '';
                setForm({
                    title: e.title || '',
                    description: e.description ?? '',
                    destination: e.destination || '',
                    date: d,
                    price: e.price ?? 0,
                    type: e.type || '',
                    organizerId: e.organizerId != null ? String(e.organizerId) : '',
                });
            } catch (err) {
                if (!cancelled) setError(err?.message || 'Chargement impossible');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [id]);

    const onChange = (field) => (e) => {
        const v = e.target.value;
        setForm((prev) => ({ ...prev, [field]: field === 'price' ? Number(v) : v }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!form.type || !form.title.trim() || !form.destination.trim() || !form.date) {
            setError('Remplissez les champs obligatoires.');
            return;
        }
        setError(null);
        setLoading(true);
        const body = {
            title: form.title.trim(),
            description: form.description || '',
            destination: form.destination.trim(),
            date: form.date,
            price: Number(form.price),
            type: form.type,
        };
        if (form.organizerId !== '') {
            const oid = Number(form.organizerId);
            if (!Number.isNaN(oid)) body.organizerId = oid;
        }
        try {
            if (isEdit) {
                await eventService.update(Number(id), body);
            } else {
                await eventService.create(body);
            }
            navigate(ROUTES.EVENTS);
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || 'Enregistrement impossible');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <div className="container mx-auto max-w-lg px-4 py-8">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-slate-800">
                        {isEdit ? 'Modifier l’événement' : 'Nouvel événement'}
                    </h1>
                    <Link to={ROUTES.EVENTS} className="text-sm text-primary hover:underline">
                        Retour à la liste
                    </Link>
                </div>
                {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
                <form onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Titre *</label>
                        <Input value={form.title} onChange={onChange('title')} maxLength={255} required />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                        <textarea
                            value={form.description}
                            onChange={onChange('description')}
                            maxLength={2000}
                            rows={4}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Destination *</label>
                        <Input value={form.destination} onChange={onChange('destination')} maxLength={255} required />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Date *</label>
                        <Input type="date" value={form.date} onChange={onChange('date')} required />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Prix *</label>
                        <Input
                            type="number"
                            min={0}
                            max={999999}
                            step="0.01"
                            value={form.price}
                            onChange={onChange('price')}
                            required
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Type *</label>
                        <select
                            value={form.type}
                            onChange={onChange('type')}
                            required
                            className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                        >
                            <option value="">—</option>
                            {EVENT_TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Organizer ID (optionnel)</label>
                        <Input type="number" value={form.organizerId} onChange={onChange('organizerId')} />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button type="submit" isLoading={loading}>
                            Enregistrer
                        </Button>
                        <Link to={ROUTES.EVENTS}>
                            <Button type="button" variant="outline">
                                Annuler
                            </Button>
                        </Link>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
