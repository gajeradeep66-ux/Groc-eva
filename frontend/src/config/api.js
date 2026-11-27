const envApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const isRenderHost =
    typeof window !== 'undefined' && window.location.hostname.toLowerCase().endsWith('.onrender.com');

export const API_BASE_URL = envApiUrl || (isRenderHost ? 'https://groc-eva-backend.onrender.com' : '');

export const getApiUrl = (endpoint = '') => {
    if (!endpoint) return API_BASE_URL;
    if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
        return endpoint;
    }
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${API_BASE_URL}${cleanEndpoint}`;
};

export const getImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
        return url;
    }
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    return `${API_BASE_URL}${cleanUrl}`;
};

export const apiFetch = (endpoint, options = {}) => {
    return fetch(getApiUrl(endpoint), options);
};

export default getApiUrl;
