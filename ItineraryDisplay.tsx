
import React from 'react';
import { Itinerary, TripParams } from '../types';
import { PlaneIcon, CalendarIcon, UsersIcon, DollarIcon, ShieldIcon, StarIcon } from './icons/InfoIcons';
import { FoodIcon, CultureIcon, AdventureIcon, ShoppingIcon, RelaxationIcon, NightlifeIcon, DefaultActivityIcon } from './icons/ActivityIcons';

interface ItineraryDisplayProps {
  itinerary: Itinerary | null;
  isLoading: boolean;
  error: string | null;
  tripParams: TripParams | null;
}

const LoadingSkeleton: React.FC = () => (
  <div className="animate-pulse space-y-6">
    <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded-md w-3/4"></div>
    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded-md w-1/2"></div>
    <div className="h-20 bg-gray-300 dark:bg-gray-700 rounded-lg w-full mt-6"></div>
    <div className="space-y-4 pt-4">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-md w-1/3"></div>
        <div className="h-20 bg-gray-300 dark:bg-gray-700 rounded-lg w-full"></div>
        <div className="h-20 bg-gray-300 dark:bg-gray-700 rounded-lg w-full"></div>
    </div>
  </div>
);

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  const fullStars = Math.round(rating);
  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, index) => (
        <StarIcon
          key={index}
          className={`h-5 w-5 ${
            index < fullStars
              ? 'text-yellow-400 fill-current'
              : 'text-gray-300 dark:text-gray-600 fill-current'
          }`}
        />
      ))}
      <span className="ml-2 text-sm font-medium text-gray-600 dark:text-gray-400">{rating.toFixed(1)} / 5</span>
    </div>
  );
};

const getActivityIcon = (description: string): React.FC<React.SVGProps<SVGSVGElement>> => {
    const lowerDesc = description.toLowerCase();

    if (/\b(eat|lunch|dinner|breakfast|restaurant|cafe|food|cuisine|dish|taste|brunch|snack)\b/.test(lowerDesc)) {
        return FoodIcon;
    }
    if (/\b(museum|gallery|art|history|historic|temple|cathedral|palace|monument|heritage|church|castle)\b/.test(lowerDesc)) {
        return CultureIcon;
    }
    if (/\b(hike|trek|adventure|explore|beach|park|nature|kayak|boat|safari|climb|outdoor|viewpoint|cruise)\b/.test(lowerDesc)) {
        return AdventureIcon;
    }
    if (/\b(shop|market|boutique|souvenir|mall|bazaar)\b/.test(lowerDesc)) {
        return ShoppingIcon;
    }
    if (/\b(relax|leisure|stroll|garden|spa|view|walk|lounge|sunset)\b/.test(lowerDesc)) {
        return RelaxationIcon;
    }
     if (/\b(nightlife|bar|club|pub|evening|music|show|concert)\b/.test(lowerDesc)) {
        return NightlifeIcon;
    }
    return DefaultActivityIcon;
};


const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, isLoading, error, tripParams }) => {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 min-h-[400px]">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-6 rounded-xl shadow-lg border border-red-200 dark:border-red-600 min-h-[400px] flex flex-col justify-center items-center text-center">
        <h3 className="text-xl font-semibold mb-2">Oops! Something went wrong.</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 min-h-[400px] flex flex-col justify-center items-center text-center">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white">Your Personalized Itinerary</h3>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Fill out the form to generate your dream trip plan!</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">{itinerary.tripTitle}</h2>
      <p className="text-lg text-indigo-600 dark:text-indigo-400 font-medium mb-6">{tripParams?.from} to {tripParams?.to}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 text-sm">
        <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300"><CalendarIcon className="h-5 w-5" /><span>{tripParams?.departureDate} to {tripParams?.returnDate}</span></div>
        <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300"><UsersIcon className="h-5 w-5" /><span>{tripParams?.travelers} Travelers</span></div>
        <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300"><PlaneIcon className="h-5 w-5" /><span>{tripParams?.transportMode} ({tripParams?.travelClass})</span></div>
        <div className="flex items-center space-x-2 text-green-600 dark:text-green-400"><DollarIcon className="h-5 w-5" /><span>Est. Cost: ₹{itinerary.totalEstimatedCost}</span></div>
      </div>
      
      <div className="bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-500 p-4 rounded-r-lg mb-8">
        <div className="flex">
          <div className="flex-shrink-0 pt-0.5"><ShieldIcon className="h-5 w-5 text-blue-500" /></div>
          <div className="ml-3 flex-1">
            <div className="flex justify-between items-center">
                <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">Safety Information</p>
                <StarRating rating={itinerary.destinationSafetyRating} />
            </div>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">{itinerary.destinationSafetyNote}</p>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {itinerary.days.map((day, index) => (
          <div key={index}>
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-shrink-0 bg-indigo-600 text-white rounded-full h-10 w-10 flex items-center justify-center font-bold text-lg">{day.day}</div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">{day.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{day.date}</p>
              </div>
            </div>
            <div className="border-l-2 border-indigo-200 dark:border-indigo-800 ml-5 pl-9 space-y-4">
              {day.activities.map((activity, actIndex) => {
                const Icon = getActivityIcon(activity.description);
                return (
                    <div key={actIndex} className="relative bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
                       <div className="absolute -left-[45px] top-6 h-2 w-2 bg-indigo-600 rounded-full"></div>
                        <div className="flex items-start space-x-3">
                            <Icon className="h-5 w-5 mt-0.5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" aria-hidden="true" />
                            <div>
                               <p className="font-semibold text-gray-700 dark:text-gray-200">{activity.time}: {activity.description}</p>
                               <p className="text-sm text-gray-500 dark:text-gray-400">Est. Cost: ₹{activity.estimatedCost}</p>
                            </div>
                        </div>
                    </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
        <div className="mt-10 text-center">
            <button
                onClick={() => alert('Booking functionality is a simulation. Your trip is confirmed!')}
                className="w-full md:w-auto inline-flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
                Book This Itinerary Now
            </button>
        </div>
    </div>
  );
};

export default ItineraryDisplay;
