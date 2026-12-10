import axios from 'axios';

// Backend address: set REACT_APP_API_URL at build time (e.g. on Vercel); defaults to the local server.
export const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:8000').replace(/\/$/, '');

axios.defaults.baseURL = API_URL;
