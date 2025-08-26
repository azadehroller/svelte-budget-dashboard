import { writable } from 'svelte/store';
import type { User } from '../types';

export const currentUser = writable<User | null>(null);
export const isAuthenticated = writable<boolean>(false);

// Mock authentication functions
export const authStore = {
  subscribe: currentUser.subscribe,
  login: (email: string, password: string): Promise<User> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user: User = {
          id: '1',
          name: 'John Doe',
          email: email,
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
          createdAt: new Date(),
        };
        currentUser.set(user);
        isAuthenticated.set(true);
        resolve(user);
      }, 1000);
    });
  },
  logout: () => {
    currentUser.set(null);
    isAuthenticated.set(false);
  },
  checkAuth: () => {
    // In a real app, this would check for a valid token
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        currentUser.set(user);
        isAuthenticated.set(true);
      } catch (error) {
        console.error('Failed to parse stored user:', error);
      }
    }
  }
};