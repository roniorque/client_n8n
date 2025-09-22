import axios from 'axios';

if (!import.meta.env.VITE_BACKEND_URL) {
    throw new Error("VITE_BACKEND_URL is not defined in your .env file");
}

const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
    withCredentials: true, 
});

export default api;