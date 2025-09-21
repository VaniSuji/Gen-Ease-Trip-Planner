
import React, { useState } from 'react';
import { TripParams, TransportMode, TravelClass, Interest } from '../types';
import { INTEREST_OPTIONS } from '../constants';
import { validateInterest } from '../services/geminiService';

interface TripFormProps {
  onSubmit: (params: TripParams) => void;
  isLoading: boolean;
}

const TripForm: React.FC<TripFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<TripParams>({
    from: 'New York',
    to: 'Paris',
    departureDate: new Date().toISOString().split('T')[0],
    returnDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0],
    transportMode: TransportMode.Flight,
    travelers: 2,
    travelClass: TravelClass.Economy,
    budget: 150000,
    interests: [Interest.Culture, Interest.Foodie],
  });

  const [customInterest, setCustomInterest] = useState('');
  const [isVerifyingInterest, setIsVerifyingInterest] = useState(false);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'travelers' || name === 'budget') ? Number(value) : value,
    }));
  };
  
  const handleAddInterest = (interest: string) => {
    // For pre-defined, already-filtered interests, or validated custom interests.
     setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, interest]
    }));
  };

  const handleRemoveInterest = (interestToRemove: string) => {
    setFormData(prev => ({
        ...prev,
        interests: prev.interests.filter(i => i !== interestToRemove)
    }));
  };

  const handleAddCustomInterest = async () => {
    const trimmedInterest = customInterest.trim();

    // 1. Emptiness check
    if (!trimmedInterest) {
      alert("Please enter a valid interest. It cannot be empty.");
      setCustomInterest('');
      return;
    }

    // 2. Length checks
    if (trimmedInterest.length < 3) {
      alert("An interest must be at least 3 characters long.");
      setCustomInterest('');
      return;
    }
    if (trimmedInterest.length > 50) {
      alert("An interest cannot be more than 50 characters long.");
      return;
    }

    // 3. Content check
    if (!/[a-zA-Z]/.test(trimmedInterest)) {
      alert("An interest must contain letters, and cannot be only numbers or symbols.");
      setCustomInterest('');
      return;
    }

    // 4. Duplicate check (case-insensitive)
    if (formData.interests.some(i => i.toLowerCase() === trimmedInterest.toLowerCase())) {
      alert(`The interest "${trimmedInterest}" has already been added.`);
      setCustomInterest('');
      return;
    }
    
    // 5. AI-based validation
    setIsVerifyingInterest(true);
    try {
        const isMeaningful = await validateInterest(trimmedInterest);
        if (!isMeaningful) {
            alert(`"${trimmedInterest}" doesn't seem to be a valid or correctly spelled interest. Please check it and try again.`);
            return; // Keep text in input for user to edit
        }
    } catch (error) {
        console.error("Interest validation failed:", error);
        // Fail open: let the user add the interest if the validation service fails.
    } finally {
        setIsVerifyingInterest(false);
    }

    handleAddInterest(trimmedInterest);
    setCustomInterest('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.interests.length === 0) {
        alert("Please select or add at least one interest.");
        return;
    }
    onSubmit(formData);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Plan Your Perfect Trip</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="from" className="block text-sm font-medium text-gray-700 dark:text-gray-300">From</label>
            <input type="text" name="from" id="from" value={formData.from} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="to" className="block text-sm font-medium text-gray-700 dark:text-gray-300">To</label>
            <input type="text" name="to" id="to" value={formData.to} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="departureDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Departure</label>
            <input type="date" name="departureDate" id="departureDate" value={formData.departureDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="returnDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Return</label>
            <input type="date" name="returnDate" id="returnDate" value={formData.returnDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
          </div>
        </div>
        
         <div>
          <label htmlFor="budget" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Budget (INR for activities)</label>
          <input type="number" name="budget" id="budget" value={formData.budget} onChange={handleChange} required min="0" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
        </div>

        <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Interests</h3>
            <div className="mt-2 flex flex-wrap gap-2 p-2 rounded-md bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 min-h-[3rem]">
                {formData.interests.length > 0 ? (
                    formData.interests.map(interest => (
                        <span key={interest} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-100">
                            {interest}
                            <button
                                type="button"
                                onClick={() => handleRemoveInterest(interest)}
                                className="ml-1.5 -mr-1 flex-shrink-0 h-4 w-4 rounded-full inline-flex items-center justify-center text-indigo-500 dark:text-indigo-200 hover:bg-indigo-200 dark:hover:bg-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-100"
                                aria-label={`Remove ${interest}`}
                            >
                                <svg className="h-2 w-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
                                    <path strokeLinecap="round" strokeWidth="1.5" d="M1 1l6 6m0-6L1 7" />
                                </svg>
                            </button>
                        </span>
                    ))
                ) : (
                    <span className="text-sm text-gray-400 dark:text-gray-500 italic px-2 py-1">No interests selected.</span>
                )}
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {INTEREST_OPTIONS.filter(option => !formData.interests.some(i => i.toLowerCase() === option.toLowerCase())).map(interest => (
                    <button type="button" key={interest} onClick={() => handleAddInterest(interest)} className="px-3 py-2 text-sm rounded-full transition-colors bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600">
                        + {interest}
                    </button>
                ))}
            </div>

            <div className="mt-4">
                <label htmlFor="customInterest" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Or add your own
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                    <input
                        type="text"
                        name="customInterest"
                        id="customInterest"
                        className="flex-1 block w-full rounded-none rounded-l-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="e.g., Pet friendly area"
                        value={customInterest}
                        onChange={(e) => setCustomInterest(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomInterest(); } }}
                    />
                    <button
                        type="button"
                        onClick={handleAddCustomInterest}
                        disabled={isVerifyingInterest}
                        className="inline-flex items-center px-4 py-2 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-md bg-gray-50 dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:z-10 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:cursor-wait"
                    >
                        {isVerifyingInterest ? 'Checking...' : 'Add'}
                    </button>
                </div>
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="travelers" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Travelers</label>
                <input type="number" name="travelers" id="travelers" value={formData.travelers} onChange={handleChange} required min="1" className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
            </div>
            <div>
                <label htmlFor="transportMode" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Transport</label>
                <select name="transportMode" id="transportMode" value={formData.transportMode} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm">
                    {Object.values(TransportMode).map(mode => <option key={mode} value={mode}>{mode}</option>)}
                </select>
            </div>
        </div>

        <button type="submit" disabled={isLoading} className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed">
            {isLoading ? (
                <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                </>
            ) : 'Generate Itinerary'}
        </button>
      </form>
    </div>
  );
};

export default TripForm;
