import { createContext, useContext, useEffect, useMemo, useReducer, useCallback } from 'react';
import { PROPERTIES } from '../data/properties';

const KEY = 'kampus.v1';

const seedNotifications = [
  {
    id: 'n1',
    icon: 'calendar',
    title: 'Your viewing request was accepted',
    body: 'Chinelo Okafor confirmed Saturday, 6 Sep at 11:00am.',
    at: '2026-09-01T09:12:00Z',
    read: false,
    to: '/viewings',
  },
  {
    id: 'n2',
    icon: 'spark',
    title: 'New match for your saved search',
    body: 'A self-contained under ₦500k just listed 1.1 km from OAU.',
    at: '2026-08-31T16:40:00Z',
    read: false,
    to: '/search',
  },
  {
    id: 'n3',
    icon: 'tag',
    title: 'Price drop on a saved property',
    body: 'Rent fell from ₦520,000 to ₦465,000.',
    at: '2026-08-29T11:05:00Z',
    read: true,
    to: '/favorites',
  },
];

const initial = {
  user: null, // { name, email, role: 'student'|'landlord'|'admin' }
  favorites: [],
  compare: [],
  enquiries: [],
  viewings: [],
  notifications: seedNotifications,
  reports: [],
  properties: PROPERTIES,
  savedSearches: [],
  recentlyViewed: [],
  toast: null,
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const saved = JSON.parse(raw);
    // properties always come from source, never from storage
    return { ...initial, ...saved, properties: PROPERTIES, toast: null };
  } catch {
    return initial;
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'login':
      return { ...state, user: action.user };
    case 'logout':
      return { ...state, user: null };
    case 'updateProfile':
      return { ...state, user: { ...state.user, ...action.patch } };

    case 'toggleFavorite': {
      const has = state.favorites.includes(action.id);
      return {
        ...state,
        favorites: has
          ? state.favorites.filter((i) => i !== action.id)
          : [action.id, ...state.favorites],
        toast: { msg: has ? 'Removed from saved' : 'Saved to your list', at: Date.now() },
      };
    }

    case 'toggleCompare': {
      const has = state.compare.includes(action.id);
      if (!has && state.compare.length >= 4)
        return { ...state, toast: { msg: 'You can compare up to 4 properties', at: Date.now() } };
      return {
        ...state,
        compare: has ? state.compare.filter((i) => i !== action.id) : [...state.compare, action.id],
        toast: {
          msg: has ? 'Removed from compare' : `Added to compare (${state.compare.length + 1})`,
          at: Date.now(),
        },
      };
    }
    case 'clearCompare':
      return { ...state, compare: [] };

    case 'addEnquiry':
      return {
        ...state,
        enquiries: [action.enquiry, ...state.enquiries],
        toast: { msg: 'Enquiry sent to the agent', at: Date.now() },
      };

    case 'addViewing':
      return {
        ...state,
        viewings: [action.viewing, ...state.viewings],
        notifications: [
          {
            id: 'n' + Date.now(),
            icon: 'calendar',
            title: 'Viewing request sent',
            body: `${action.viewing.propertyTitle} — ${action.viewing.date} at ${action.viewing.time}.`,
            at: new Date().toISOString(),
            read: false,
            to: '/viewings',
          },
          ...state.notifications,
        ],
        toast: { msg: 'Viewing request sent', at: Date.now() },
      };

    case 'setViewingStatus':
      return {
        ...state,
        viewings: state.viewings.map((v) =>
          v.id === action.id ? { ...v, status: action.status } : v
        ),
      };

    case 'addReport':
      return {
        ...state,
        reports: [action.report, ...state.reports],
        toast: { msg: 'Report submitted — admin will review it', at: Date.now() },
      };

    case 'readNotification':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.id ? { ...n, read: true } : n
        ),
      };
    case 'readAllNotifications':
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };

    case 'saveSearch':
      return {
        ...state,
        savedSearches: [action.search, ...state.savedSearches].slice(0, 8),
        toast: { msg: 'Search saved — we will alert you on new matches', at: Date.now() },
      };
    case 'removeSavedSearch':
      return { ...state, savedSearches: state.savedSearches.filter((s) => s.id !== action.id) };

    case 'viewed': {
      const next = [action.id, ...state.recentlyViewed.filter((i) => i !== action.id)].slice(0, 8);
      return { ...state, recentlyViewed: next };
    }

    // landlord / admin mutations
    case 'addProperty':
      return {
        ...state,
        properties: [action.property, ...state.properties],
        toast: { msg: 'Listing submitted for review', at: Date.now() },
      };
    case 'patchProperty':
      return {
        ...state,
        properties: state.properties.map((p) =>
          p.id === action.id ? { ...p, ...action.patch } : p
        ),
        toast: action.toast ? { msg: action.toast, at: Date.now() } : state.toast,
      };
    case 'removeProperty':
      return {
        ...state,
        properties: state.properties.filter((p) => p.id !== action.id),
        toast: { msg: 'Listing removed', at: Date.now() },
      };

    case 'toast':
      return { ...state, toast: { msg: action.msg, at: Date.now() } };
    case 'clearToast':
      return { ...state, toast: null };
    default:
      return state;
  }
}

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    const { properties, toast, ...persist } = state;
    try {
      localStorage.setItem(KEY, JSON.stringify(persist));
    } catch {
      /* quota — ignore */
    }
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function useActions() {
  const { dispatch } = useApp();
  return useMemo(
    () => ({
      login: (user) => dispatch({ type: 'login', user }),
      logout: () => dispatch({ type: 'logout' }),
      updateProfile: (patch) => dispatch({ type: 'updateProfile', patch }),
      toggleFavorite: (id) => dispatch({ type: 'toggleFavorite', id }),
      toggleCompare: (id) => dispatch({ type: 'toggleCompare', id }),
      clearCompare: () => dispatch({ type: 'clearCompare' }),
      addEnquiry: (enquiry) => dispatch({ type: 'addEnquiry', enquiry }),
      addViewing: (viewing) => dispatch({ type: 'addViewing', viewing }),
      setViewingStatus: (id, status) => dispatch({ type: 'setViewingStatus', id, status }),
      addReport: (report) => dispatch({ type: 'addReport', report }),
      readNotification: (id) => dispatch({ type: 'readNotification', id }),
      readAllNotifications: () => dispatch({ type: 'readAllNotifications' }),
      saveSearch: (search) => dispatch({ type: 'saveSearch', search }),
      removeSavedSearch: (id) => dispatch({ type: 'removeSavedSearch', id }),
      viewed: (id) => dispatch({ type: 'viewed', id }),
      addProperty: (property) => dispatch({ type: 'addProperty', property }),
      patchProperty: (id, patch, toast) => dispatch({ type: 'patchProperty', id, patch, toast }),
      removeProperty: (id) => dispatch({ type: 'removeProperty', id }),
      toast: (msg) => dispatch({ type: 'toast', msg }),
      clearToast: () => dispatch({ type: 'clearToast' }),
    }),
    [dispatch]
  );
}
