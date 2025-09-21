
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import TripForm from './components/TripForm';
import ItineraryDisplay from './components/ItineraryDisplay';
import Footer from './components/Footer';
import { TripParams, Itinerary, Theme } from './types';
import { generateItinerary } from './services/geminiService';

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('light');
  const [tripParams, setTripParams] = useState<TripParams | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleFormSubmit = useCallback(async (params: TripParams) => {
    setIsLoading(true);
    setError(null);
    setItinerary(null);
    setTripParams(params);

    try {
      const result = await generateItinerary(params);
      setItinerary(result);
    } catch (err) {
      console.error(err);
      setError('Failed to generate itinerary. Please check your inputs or API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800 dark:text-gray-200">
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main className="container mx-auto p-4 md:p-8 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <TripForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>
          <div className="lg:col-span-8">
            <ItineraryDisplay 
              itinerary={itinerary} 
              isLoading={isLoading} 
              error={error}
              tripParams={tripParams}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;