import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import { ROUTES } from '../utils/constants';
import { eventService } from '../services/eventService';

const EVENT_TYPES = ['MOUNTAIN', 'BEACH', 'CITY_TOUR', 'CAMPING'];

export default function Events() {
    const [events, setEvents] = useState([]);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);
    const [size] = useState(10);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [filterType, setFilterType] = useState('');
    const [filterDestination, setFilterDestination] = useState('');
    const [filterMinPrice, setFilterMinPrice] = useState('');
    const [filterMaxPrice, setFilterMaxPrice] = useState('');
    const [filterFromDate, setFilterFromDate] = useState('');
    const [filterToDate, setFilterToDate] = useState('');

    const buildFilters = () => {
        const filters = {};
        if (filterType) filters.type = filterType;
        if (filterDestination) filters.destination = filterDestination;
        if (filterMinPrice !== '') filters.minPrice = Number(filterMinPrice);
        if (filterMaxPrice !== '') filters.maxPrice = Number(filterMaxPrice);
        if (filterFromDate) filters.fromDate = filterFromDate;
        if (filterToDate) filters.toDate = filterToDate;
        return filters;
    };

    const loadPage = useCallback(
        async (page = 0, filtersOverride = null) => {
            setLoading(true);
            setError(null);
            const filters = filtersOverride !== null ? filtersOverride : buildFilters();
            try {
                const res = await eventService.getPage(page, size, 'date,asc', filters);
                setEvents(res.content || []);
                setTotalElements(res.totalElements ?? 0);
                setTotalPages(res.totalPages ?? 0);
                setCurrentPage(res.number ?? 0);
            } catch (e) {
                setError(e?.message || 'Impossible de charger les événements');
            } finally {
                setLoading(false);
            }
        },
        [filterType, filterDestination, filterMinPrice, filterMaxPrice, filterFromDate, filterToDate, size]
    );

    useEffect(() => {
        loadPage(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- chargement initial uniquement
    }, []);

    const applyFilters = () => loadPage(0);

    const clearFilters = () => {
        setFilterType('');
        setFilterDestination('');
        setFilterMinPrice('');
        setFilterMaxPrice('');
        setFilterFromDate('');
        setFilterToDate('');
        loadPage(0, {});
    };

    const deleteEvent = async (ev) => {
        if (!window.confirm(`Supprimer « ${ev.title} » ?`)) return;
        try {
            await eventService.delete(ev.id);
            loadPage(currentPage);
        } catch (e) {
            setError(e?.message || 'Suppression impossible');
        }
    };

    return (
        <Layout>
            <div className="container mx-auto max-w-5xl px-4 py-8">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <h1 className="text-2xl font-bold text-slate-800">Événements</h1>
                    <Link to={ROUTES.EVENTS_NEW}>
                        <Button>Nouvel événement</Button>
                    </Link>
                </div>

                <div className="mb-6 flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1.5 text-sm"
                    >
                        <option value="">Tous les types</option>
                        {EVENT_TYPES.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                    <input
                        type="text"
                        placeholder="Destination"
                        value={filterDestination}
                        onChange={(e) => setFilterDestination(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1.5 text-sm"
                    />
                    <input
                        type="number"
                        placeholder="Prix min"
                        value={filterMinPrice}
                        onChange={(e) => setFilterMinPrice(e.target.value)}
                        className="w-28 rounded border border-slate-300 px-2 py-1.5 text-sm"
                    />
                    <input
                        type="number"
                        placeholder="Prix max"
                        value={filterMaxPrice}
                        onChange={(e) => setFilterMaxPrice(e.target.value)}
                        className="w-28 rounded border border-slate-300 px-2 py-1.5 text-sm"
                    />
                    <input
                        type="date"
                        value={filterFromDate}
                        onChange={(e) => setFilterFromDate(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1.5 text-sm"
                    />
                    <input
                        type="date"
                        value={filterToDate}
                        onChange={(e) => setFilterToDate(e.target.value)}
                        className="rounded border border-slate-300 px-2 py-1.5 text-sm"
                    />
                    <Button type="button" onClick={applyFilters}>
                        Filtrer
                    </Button>
                    <Button type="button" variant="secondary" onClick={clearFilters}>
                        Réinitialiser
                    </Button>
                </div>

                {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

                {loading ? (
                    <p className="text-slate-600">Chargement…</p>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-100 text-slate-700">
                                    <tr>
                                        <th className="p-3">Titre</th>
                                        <th className="p-3">Type</th>
                                        <th className="p-3">Destination</th>
                                        <th className="p-3">Date</th>
                                        <th className="p-3">Prix</th>
                                        <th className="p-3" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {events.map((e) => (
                                        <tr key={e.id} className="border-t border-slate-100">
                                            <td className="p-3 font-medium">{e.title}</td>
                                            <td className="p-3">{e.type}</td>
                                            <td className="p-3">{e.destination}</td>
                                            <td className="p-3">{e.date}</td>
                                            <td className="p-3">{Number(e.price).toFixed(2)}</td>
                                            <td className="p-3">
                                                <Link
                                                    to={ROUTES.EVENT_EDIT(e.id)}
                                                    className="mr-3 text-primary hover:underline"
                                                >
                                                    Modifier
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="text-red-600 hover:underline"
                                                    onClick={() => deleteEvent(e)}
                                                >
                                                    Supprimer
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {events.length === 0 && (
                            <p className="mt-4 text-slate-600">Aucun événement.</p>
                        )}
                        {totalPages > 1 && (
                            <div className="mt-4 flex items-center gap-4">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    disabled={currentPage === 0}
                                    onClick={() => loadPage(currentPage - 1)}
                                >
                                    Précédent
                                </Button>
                                <span className="text-sm text-slate-600">
                                    Page {currentPage + 1} / {totalPages} ({totalElements} au total)
                                </span>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    disabled={currentPage >= totalPages - 1}
                                    onClick={() => loadPage(currentPage + 1)}
                                >
                                    Suivant
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </Layout>
    );
}
