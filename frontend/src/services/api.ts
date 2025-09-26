import axios from 'axios';
import { User, Deal, Participant } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const authAPI = {
  login: (email: string, password: string) =>
    api.post<User>('/auth/login', { email, password }),
  
  register: (userData: {
    email: string;
    password: string;
    role: string;
    firstName: string;
    lastName: string;
    company?: string;
  }) => api.post<User>('/auth/register', userData),
  
  logout: () => api.post('/auth/logout'),
};

export const dealAPI = {
  getDeals: () => api.get<Deal[]>('/deals'),
  
  createDeal: (dealData: {
    name: string;
    description: string;
    launchDate: string;
    closeDate: string;
    pricingMechanism: string;
    pricePerShare: number;
    tokenSupplyCap: number;
  }) => api.post<Deal>('/deals', dealData),
  
  updateDealStatus: (id: number, status: string) =>
    api.put<Deal>(`/deals/${id}/status`, { status }),
};

export const participantAPI = {
  joinDeal: (dealId: number, participantData: {
    participantType: string;
    sharesOffered?: number;
    sharesRequested?: number;
  }) => api.post<Participant>(`/participants/${dealId}/join`, participantData),
  
  getDealParticipants: (dealId: number) =>
    api.get<Participant[]>(`/participants/deal/${dealId}`),
  
  getMyParticipations: () =>
    api.get<Participant[]>('/participants/my-participations'),
};
