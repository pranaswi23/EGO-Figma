import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { AIForecastingService, ForecastResult, PORecommendation } from '../utils/aiForecastingService';

interface ForecastingContextType {
  forecasts: Map<string, ForecastResult>;
  poRecommendations: Map<string, PORecommendation>;
  updateForecast: (sku: string, productName: string, currentStock: number) => ForecastResult;
  getRecommendation: (sku: string, productName: string, currentStock: number) => PORecommendation | null;
  clearForecasts: () => void;
  isLoading: boolean;
  lastUpdated: string | null;
  forecastAccuracy: number;
}

const ForecastingContext = createContext<ForecastingContextType | undefined>(undefined);

export function ForecastingProvider({ children }: { children: React.ReactNode }) {
  const [forecasts, setForecasts] = useState<Map<string, ForecastResult>>(new Map());
  const [poRecommendations, setPORecommendations] = useState<Map<string, PORecommendation>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [forecastAccuracy] = useState(87); // Mock accuracy - would be calculated from historical data

  const updateForecast = useCallback((sku: string, productName: string, currentStock: number): ForecastResult => {
    setIsLoading(true);
    
    // Simulate async AI processing
    const forecast = AIForecastingService.predictDemand(sku, productName, currentStock, [], {
      marketplace: 'Amazon',
      seasonalPattern: 'medium',
      competitorStatus: Math.random() > 0.7 ? 'out-of-stock' : 'in-stock',
      upcomingEvents: Math.random() > 0.8 ? ['Prime Day'] : [],
    });

    setForecasts(prev => {
      const newMap = new Map(prev);
      newMap.set(sku, forecast);
      return newMap;
    });

    setLastUpdated(new Date().toISOString());
    setIsLoading(false);

    return forecast;
  }, []);

  const getRecommendation = useCallback((sku: string, productName: string, currentStock: number): PORecommendation | null => {
    const recommendation = AIForecastingService.shouldTriggerPO(
      sku,
      productName,
      currentStock,
      100, // reorder point
      7,   // lead time
      150  // avg price
    );

    if (recommendation) {
      setPORecommendations(prev => {
        const newMap = new Map(prev);
        newMap.set(sku, recommendation);
        return newMap;
      });
    }

    return recommendation;
  }, []);

  const clearForecasts = useCallback(() => {
    setForecasts(new Map());
    setPORecommendations(new Map());
    setLastUpdated(null);
  }, []);

  const value = useMemo(
    () => ({
      forecasts,
      poRecommendations,
      updateForecast,
      getRecommendation,
      clearForecasts,
      isLoading,
      lastUpdated,
      forecastAccuracy,
    }),
    [forecasts, poRecommendations, updateForecast, getRecommendation, clearForecasts, isLoading, lastUpdated, forecastAccuracy]
  );

  return (
    <ForecastingContext.Provider value={value}>
      {children}
    </ForecastingContext.Provider>
  );
}

export function useForecasting() {
  const context = useContext(ForecastingContext);
  if (context === undefined) {
    throw new Error('useForecasting must be used within a ForecastingProvider');
  }
  return context;
}
