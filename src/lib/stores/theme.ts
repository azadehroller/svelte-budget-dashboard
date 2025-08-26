import { writable } from 'svelte/store';
import { browser } from '$app/environment';
import type { Theme } from '../types';

// Initialize theme from localStorage or default to 'light'
const defaultTheme: Theme = 'light';
const initialTheme = browser 
  ? (localStorage.getItem('theme') as Theme) || defaultTheme
  : defaultTheme;

export const theme = writable<Theme>(initialTheme);

export const themeStore = {
  subscribe: theme.subscribe,
  toggle: () => {
    theme.update(currentTheme => {
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      
      if (browser) {
        localStorage.setItem('theme', newTheme);
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
      }
      
      return newTheme;
    });
  },
  set: (newTheme: Theme) => {
    theme.set(newTheme);
    
    if (browser) {
      localStorage.setItem('theme', newTheme);
      document.documentElement.classList.toggle('dark', newTheme === 'dark');
    }
  },
  init: () => {
    if (browser) {
      const storedTheme = localStorage.getItem('theme') as Theme;
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = storedTheme || (prefersDark ? 'dark' : 'light');
      
      theme.set(initialTheme);
      document.documentElement.classList.toggle('dark', initialTheme === 'dark');
    }
  }
};