import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './store/AppStore';
import Header from './components/Header';
import Footer from './components/Footer';
import Toast from './components/Toast';
import CompareBar from './components/CompareBar';
import Home from './pages/Home';

const Search = lazy(() => import('./pages/Search'));
const MapPage = lazy(() => import('./pages/MapPage'));
const Property = lazy(() => import('./pages/Property'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Compare = lazy(() => import('./pages/Compare'));
const Login = lazy(() => import('./pages/Login'));
const Profile = lazy(() => import('./pages/Profile'));
const Enquiries = lazy(() => import('./pages/Enquiries'));
const Viewings = lazy(() => import('./pages/Viewings'));
const Budget = lazy(() => import('./pages/Budget'));
const Safety = lazy(() => import('./pages/Safety'));
const Landlord = lazy(() => import('./pages/Landlord'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function Loading() {
  return (
    <div className="shell flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-sm text-body-md text-ink-soft">
        <span className="h-[18px] w-[18px] animate-spin rounded-pill border-2 border-hairline-strong border-t-ink" />
        Loading…
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/property/:id" element={<Property />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/login" element={<Login />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/enquiries" element={<Enquiries />} />
              <Route path="/viewings" element={<Viewings />} />
              <Route path="/budget" element={<Budget />} />
              <Route path="/safety" element={<Safety />} />
              <Route path="/landlord/*" element={<Landlord />} />
              <Route path="/admin/*" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <CompareBar />
        <Footer />
        <Toast />
      </div>
    </AppProvider>
  );
}
