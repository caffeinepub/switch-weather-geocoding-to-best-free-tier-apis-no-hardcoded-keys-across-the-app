import { RouterProvider, createRouter, createRootRoute, createRoute } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LiveAlertsPage from './pages/LiveAlertsPage';
import WeatherForecastPage from './pages/WeatherForecastPage';
import HistoricalRecordsPage from './pages/HistoricalRecordsPage';
import LiveMonitoringPage from './pages/LiveMonitoringPage';
import VisualizationPage from './pages/VisualizationPage';
import CityComparisonPage from './pages/CityComparisonPage';

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const liveAlertsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/alerts',
  component: LiveAlertsPage,
});

const weatherRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/weather',
  component: WeatherForecastPage,
});

const historicalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/historical',
  component: HistoricalRecordsPage,
});

const mapRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/map',
  component: LiveMonitoringPage,
});

const monitoringRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/monitoring',
  component: LiveMonitoringPage,
});

const visualizationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/visualization',
  component: VisualizationPage,
});

const comparisonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/comparison',
  component: CityComparisonPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  liveAlertsRoute,
  weatherRoute,
  historicalRoute,
  mapRoute,
  monitoringRoute,
  visualizationRoute,
  comparisonRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
