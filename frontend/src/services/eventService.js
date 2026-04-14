import api from './api';

const base = '/events';

export const eventService = {
    getPage: async (page = 0, size = 10, sort = 'date,asc', filters = {}) => {
        const params = { page, size, sort, ...filters };
        const response = await api.get(base, { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`${base}/${id}`);
        return response.data;
    },

    create: async (body) => {
        const response = await api.post(base, body);
        return response.data;
    },

    update: async (id, body) => {
        const response = await api.put(`${base}/${id}`, body);
        return response.data;
    },

    delete: async (id) => {
        await api.delete(`${base}/${id}`);
    },
};
