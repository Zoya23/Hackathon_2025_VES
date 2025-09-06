// AI Travel Itinerary Generator - Configuration

module.exports = {
    // Server Configuration
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    
    // API Keys (Replace with your actual API keys)
    GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || 'AIzaSyBvOkBw3cJ4XhY7Z8K9L0M1N2O3P4Q5R6S7T8U9V0W1X2Y3Z4A5B6C7D8E9F0',
    OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY || 'YOUR_OPENWEATHER_API_KEY_HERE',
    
    // Feature Flags
    ENABLE_WEATHER_API: process.env.ENABLE_WEATHER_API === 'true' || true,
    ENABLE_MAPS_API: process.env.ENABLE_MAPS_API === 'true' || true,
    ENABLE_AI_ENHANCEMENT: process.env.ENABLE_AI_ENHANCEMENT === 'true' || true,
    
    // API Endpoints
    WEATHER_API_URL: 'https://api.openweathermap.org/data/2.5/weather',
    MAPS_API_URL: 'https://maps.googleapis.com/maps/api',
    
    // AI Configuration
    GENETIC_ALGORITHM: {
        POPULATION_SIZE: 20,
        GENERATIONS: 10,
        MUTATION_RATE: 0.1,
        TOURNAMENT_SIZE: 3
    },
    
    // Pricing Configuration
    PRICING: {
        DESTINATION_MULTIPLIERS: {
            'Paris': 1.3,
            'Tokyo': 1.2,
            'New York': 1.4,
            'London': 1.3,
            'Dubai': 1.1,
            'Bangkok': 0.7,
            'Mumbai': 0.6,
            'Barcelona': 1.0
        }
    }
};
