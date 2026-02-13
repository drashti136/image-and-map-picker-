import { createContext, useContext, useState } from 'react';

type Place = {
  id: string;
  imageUri: string;
  latitude: number;
  longitude: number;
  address: string;
};

type PlaceContextType = {
  places: Place[];
  addPlace: (place: Place) => void;
};

const PlaceContext = createContext<PlaceContextType | null>(null);

export const PlaceProvider = ({ children }: any) => {
  const [places, setPlaces] = useState<Place[]>([]);

  const addPlace = (place: Place) => {
    setPlaces((prev) => [...prev, place]);
  };

  return (
    <PlaceContext.Provider value={{ places, addPlace }}>
      {children}
    </PlaceContext.Provider>
  );
};

export const usePlaces = () => {
  const ctx = useContext(PlaceContext);
  if (!ctx) throw new Error('PlaceContext missing');
  return ctx;
};
