export const APP_NAME = "RideShare";

// Default to Vite proxy so dev works without extra env vars
export const API_URL = import.meta.env.VITE_API_URL || "/api";

export const ROUTES = {
    HOME: "/",
    LOGIN: "/login",
    REGISTER: "/register",
    SEARCH: "/search",
    RIDE_DETAILS_PATH: "/rides/:id",
    RIDE_DETAILS: (id) => `/rides/${id}`,
    CREATE_RIDE: "/create-ride",
    EDIT_RIDE_PATH: "/rides/:id/edit",
    EDIT_RIDE: (id) => `/rides/${id}/edit`,
    MY_RIDES: "/my-rides",
    MY_REQUESTS: "/my-requests",
    RIDE_REQUESTS: "/ride-requests",
    NOTIFICATIONS: "/notifications",
    PROFILE: "/profile",
    PROFILE_PATH: "/profile/:id",
    PROFILE_EDIT: '/settings/profile',
    DASHBOARD: "/dashboard",
    EVENTS: "/events",
    EVENTS_NEW: "/events/new",
    EVENT_EDIT_PATH: "/events/:id/edit",
    EVENT_EDIT: (id) => `/events/${id}/edit`,
};

export const RIDE_STATUS = {
    UPCOMING: "upcoming",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
};

export const REQUEST_STATUS = {
    PENDING: "pending",
    ACCEPTED: "accepted",
    DECLINED: "declined",
};
