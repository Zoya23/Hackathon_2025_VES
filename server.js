const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// AI-powered itinerary generation
class AIItineraryGenerator {
    constructor() {
        this.activityDatabase = this.initializeActivityDatabase();
        this.weatherAPI = 'https://api.openweathermap.org/data/2.5/weather';
        this.mapsAPI = 'https://maps.googleapis.com/maps/api';
    }

    initializeActivityDatabase() {
        return {
            culture: [
                { name: 'Visit Historical Museum', duration: '2-3 hours', cost: 15, category: 'indoor' },
                { name: 'Explore Ancient Ruins', duration: '3-4 hours', cost: 20, category: 'outdoor' },
                { name: 'Art Gallery Tour', duration: '1-2 hours', cost: 12, category: 'indoor' },
                { name: 'Cultural Heritage Walk', duration: '2-3 hours', cost: 18, category: 'outdoor' },
                { name: 'Local Theater Show', duration: '2-3 hours', cost: 25, category: 'indoor' }
            ],
            nature: [
                { name: 'National Park Hiking', duration: '4-6 hours', cost: 25, category: 'outdoor' },
                { name: 'Beach Relaxation', duration: '3-4 hours', cost: 10, category: 'outdoor' },
                { name: 'Mountain Viewpoint', duration: '2-3 hours', cost: 15, category: 'outdoor' },
                { name: 'Botanical Garden', duration: '2-3 hours', cost: 12, category: 'outdoor' },
                { name: 'Wildlife Safari', duration: '3-4 hours', cost: 40, category: 'outdoor' }
            ],
            food: [
                { name: 'Local Food Tour', duration: '3-4 hours', cost: 45, category: 'indoor' },
                { name: 'Cooking Class', duration: '2-3 hours', cost: 35, category: 'indoor' },
                { name: 'Fine Dining Experience', duration: '2-3 hours', cost: 60, category: 'indoor' },
                { name: 'Street Food Adventure', duration: '2-3 hours', cost: 25, category: 'outdoor' },
                { name: 'Wine Tasting', duration: '2-3 hours', cost: 30, category: 'indoor' }
            ],
            adventure: [
                { name: 'Rock Climbing', duration: '3-4 hours', cost: 50, category: 'outdoor' },
                { name: 'Water Sports', duration: '2-3 hours', cost: 40, category: 'outdoor' },
                { name: 'Zip-lining', duration: '1-2 hours', cost: 35, category: 'outdoor' },
                { name: 'Bungee Jumping', duration: '1 hour', cost: 60, category: 'outdoor' },
                { name: 'Scuba Diving', duration: '3-4 hours', cost: 80, category: 'outdoor' }
            ],
            nightlife: [
                { name: 'Rooftop Bar', duration: '2-3 hours', cost: 30, category: 'indoor' },
                { name: 'Live Music Venue', duration: '3-4 hours', cost: 25, category: 'indoor' },
                { name: 'Night Market', duration: '2-3 hours', cost: 20, category: 'outdoor' },
                { name: 'Club Experience', duration: '4-5 hours', cost: 40, category: 'indoor' },
                { name: 'Pub Crawl', duration: '3-4 hours', cost: 35, category: 'indoor' }
            ],
            shopping: [
                { name: 'Local Market', duration: '2-3 hours', cost: 20, category: 'outdoor' },
                { name: 'Shopping Mall', duration: '3-4 hours', cost: 30, category: 'indoor' },
                { name: 'Artisan Workshop', duration: '1-2 hours', cost: 25, category: 'indoor' },
                { name: 'Antique Shopping', duration: '2-3 hours', cost: 35, category: 'indoor' },
                { name: 'Flea Market', duration: '2-3 hours', cost: 15, category: 'outdoor' }
            ],
            relaxation: [
                { name: 'Spa Treatment', duration: '2-3 hours', cost: 80, category: 'indoor' },
                { name: 'Yoga Session', duration: '1-2 hours', cost: 20, category: 'indoor' },
                { name: 'Meditation Retreat', duration: '2-3 hours', cost: 30, category: 'indoor' },
                { name: 'Beach Day', duration: '4-6 hours', cost: 15, category: 'outdoor' },
                { name: 'Hot Springs', duration: '2-3 hours', cost: 25, category: 'outdoor' }
            ],
            photography: [
                { name: 'Sunrise Photography', duration: '2-3 hours', cost: 10, category: 'outdoor' },
                { name: 'City Photo Walk', duration: '3-4 hours', cost: 20, category: 'outdoor' },
                { name: 'Landscape Photography', duration: '4-5 hours', cost: 25, category: 'outdoor' },
                { name: 'Portrait Session', duration: '1-2 hours', cost: 40, category: 'outdoor' },
                { name: 'Architecture Tour', duration: '2-3 hours', cost: 15, category: 'outdoor' }
            ]
        };
    }

    async generateItinerary(data) {
        try {
            const { destination, duration, budget, groupSize, interests, accommodation } = data;
            
            // Get weather data for destination
            const weather = await this.getWeatherData(destination);
            
            // Calculate optimized budget allocation
            const budgetBreakdown = await this.calculateBudgetAllocation(budget, accommodation, groupSize, destination);
            
            // Generate day-by-day itinerary
            const itineraryResult = await this.generateDayByDayItinerary(
                destination, duration, interests, budgetBreakdown, weather
            );
            
            // Optimize routes
            const optimizedItinerary = this.optimizeRoutes(itineraryResult.itinerary, destination);
            
            // Generate YouTube recommendations
            const youtubeRecommendations = this.generateYouTubeRecommendations(destination, interests, budget);
            
            return {
                destination,
                duration,
                budget,
                groupSize,
                interests,
                accommodation,
                budgetBreakdown,
                itinerary: optimizedItinerary,
                weather,
                generatedAt: new Date().toISOString(),
                aiOptimized: true,
                hasDuplicates: itineraryResult.hasDuplicates,
                duplicateWarnings: itineraryResult.duplicateWarnings,
                totalUniqueActivities: itineraryResult.totalUniqueActivities,
                budgetRecommendation: itineraryResult.budgetRecommendation,
                realTimeData: budgetBreakdown.pricingData?.realTimeData || null,
                budgetExhausted: itineraryResult.budgetExhausted,
                budgetExhaustedDay: itineraryResult.budgetExhaustedDay,
                totalSpent: itineraryResult.totalSpent,
                remainingBudget: itineraryResult.remainingBudget,
                youtubeRecommendations: youtubeRecommendations
            };
            
        } catch (error) {
            console.error('Error generating itinerary:', error);
            throw new Error('Failed to generate itinerary');
        }
    }

    async calculateBudgetAllocation(totalBudget, accommodation, groupSize, destination) {
        const baseMultiplier = Math.max(1, groupSize / 2);
        
        // Get real-time pricing data
        const pricingData = await this.getRealTimePricing(destination, accommodation);
        
        // Dynamic allocation based on accommodation preference and real pricing
        let allocation = {
            accommodation: 0.4,
            transportation: 0.25,
            activities: 0.2,
            food: 0.15
        };

        // Adjust based on accommodation preference
        switch (accommodation) {
            case 'luxury':
                allocation.accommodation = 0.5;
                allocation.activities = 0.25;
                allocation.food = 0.15;
                allocation.transportation = 0.1;
                break;
            case 'budget':
                allocation.accommodation = 0.3;
                allocation.activities = 0.3;
                allocation.food = 0.25;
                allocation.transportation = 0.15;
                break;
            case 'unique':
                allocation.accommodation = 0.35;
                allocation.activities = 0.3;
                allocation.food = 0.2;
                allocation.transportation = 0.15;
                break;
        }

        // Apply real-time pricing adjustments
        const adjustedAllocation = {
            accommodation: Math.round(totalBudget * allocation.accommodation * (pricingData.accommodationMultiplier || 1)),
            transportation: Math.round(totalBudget * allocation.transportation * (pricingData.transportationMultiplier || 1)),
            activities: Math.round(totalBudget * allocation.activities * (pricingData.activitiesMultiplier || 1)),
            food: Math.round(totalBudget * allocation.food * (pricingData.foodMultiplier || 1)),
            total: totalBudget,
            pricingData: pricingData
        };

        return adjustedAllocation;
    }

    async getRealTimePricing(destination, accommodation) {
        try {
            // Try to get real-time data from APIs
            const [accommodationData, activityData, restaurantData] = await Promise.allSettled([
                this.getAccommodationData(destination, accommodation),
                this.getActivityData(destination),
                this.getRestaurantData(destination)
            ]);

            const pricingData = {
                destination: destination,
                lastUpdated: new Date().toISOString(),
                accommodationMultiplier: this.getAccommodationMultiplier(accommodation, destination),
                transportationMultiplier: this.getTransportationMultiplier(destination),
                activitiesMultiplier: this.getActivitiesMultiplier(destination),
                foodMultiplier: this.getFoodMultiplier(destination),
                currency: 'USD',
                exchangeRate: 1.0,
                realTimeData: {
                    accommodations: accommodationData.status === 'fulfilled' ? accommodationData.value : null,
                    activities: activityData.status === 'fulfilled' ? activityData.value : null,
                    restaurants: restaurantData.status === 'fulfilled' ? restaurantData.value : null
                }
            };

            return pricingData;
        } catch (error) {
            console.error('Pricing API error:', error);
            return {
                accommodationMultiplier: 1,
                transportationMultiplier: 1,
                activitiesMultiplier: 1,
                foodMultiplier: 1,
                realTimeData: {
                    accommodations: null,
                    activities: null,
                    restaurants: null
                }
            };
        }
    }

    async getAccommodationData(destination, accommodation) {
        try {
            // In a real implementation, you would call:
            // - Booking.com API
            // - Hotels.com API
            // - Airbnb API
            // - Expedia API
            
            // For now, simulate API call with realistic data
            const mockAccommodations = await this.simulateBookingAPI(destination, accommodation);
            return mockAccommodations;
        } catch (error) {
            console.error('Accommodation API error:', error);
            return null;
        }
    }

    async getActivityData(destination) {
        try {
            // In a real implementation, you would call:
            // - TripAdvisor API
            // - GetYourGuide API
            // - Viator API
            // - Local tourism board APIs
            
            const mockActivities = await this.simulateActivityAPI(destination);
            return mockActivities;
        } catch (error) {
            console.error('Activity API error:', error);
            return null;
        }
    }

    async getRestaurantData(destination) {
        try {
            // In a real implementation, you would call:
            // - TripAdvisor API
            // - Yelp API
            // - Zomato API
            // - Google Places API
            
            const mockRestaurants = await this.simulateRestaurantAPI(destination);
            return mockRestaurants;
        } catch (error) {
            console.error('Restaurant API error:', error);
            return null;
        }
    }

    getAccommodationMultiplier(accommodation, destination) {
        // Simulate destination-based pricing
        const destinationMultipliers = {
            'Paris': 1.3,
            'Tokyo': 1.2,
            'New York': 1.4,
            'London': 1.3,
            'Dubai': 1.1,
            'Bangkok': 0.7,
            'Mumbai': 0.6,
            'Barcelona': 1.0
        };

        const baseMultiplier = destinationMultipliers[destination] || 1.0;
        
        switch (accommodation) {
            case 'luxury': return baseMultiplier * 2.5;
            case 'mid-range': return baseMultiplier * 1.5;
            case 'budget': return baseMultiplier * 0.8;
            case 'unique': return baseMultiplier * 1.8;
            default: return baseMultiplier;
        }
    }

    getTransportationMultiplier(destination) {
        const multipliers = {
            'Paris': 1.2,
            'Tokyo': 1.1,
            'New York': 1.3,
            'London': 1.2,
            'Dubai': 1.0,
            'Bangkok': 0.8,
            'Mumbai': 0.7,
            'Barcelona': 1.0
        };
        return multipliers[destination] || 1.0;
    }

    getActivitiesMultiplier(destination) {
        const multipliers = {
            'Paris': 1.3,
            'Tokyo': 1.2,
            'New York': 1.4,
            'London': 1.3,
            'Dubai': 1.1,
            'Bangkok': 0.8,
            'Mumbai': 0.7,
            'Barcelona': 1.1
        };
        return multipliers[destination] || 1.0;
    }

    getFoodMultiplier(destination) {
        const multipliers = {
            'Paris': 1.4,
            'Tokyo': 1.3,
            'New York': 1.5,
            'London': 1.4,
            'Dubai': 1.2,
            'Bangkok': 0.6,
            'Mumbai': 0.5,
            'Barcelona': 1.0
        };
        return multipliers[destination] || 1.0;
    }

    generateBudgetRecommendation(budgetBreakdown, uniqueActivityCount) {
        const currentActivityBudget = budgetBreakdown.activities;
        const recommendedIncrease = Math.round(currentActivityBudget * 0.3); // 30% increase
        
        return {
            currentBudget: currentActivityBudget,
            recommendedBudget: currentActivityBudget + recommendedIncrease,
            increaseAmount: recommendedIncrease,
            uniqueActivities: uniqueActivityCount,
            message: `To avoid activity repetition, consider increasing your activities budget by $${recommendedIncrease} (total: $${currentActivityBudget + recommendedIncrease}). This would allow for ${uniqueActivityCount + 3} unique activities instead of ${uniqueActivityCount}.`
        };
    }

    async simulateBookingAPI(destination, accommodation) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const accommodations = {
            'budget': [
                {
                    name: `${destination} Budget Inn`,
                    price: 45,
                    rating: 4.2,
                    features: ['Free WiFi', 'Central Location', '24/7 Reception'],
                    availability: 'Available',
                    source: 'Booking.com'
                },
                {
                    name: `${destination} Hostel Central`,
                    price: 35,
                    rating: 4.0,
                    features: ['Social Areas', 'Free WiFi', 'Laundry'],
                    availability: 'Available',
                    source: 'Hostelworld'
                }
            ],
            'mid-range': [
                {
                    name: `${destination} Business Hotel`,
                    price: 120,
                    rating: 4.5,
                    features: ['Free WiFi', 'Fitness Center', 'Restaurant'],
                    availability: 'Available',
                    source: 'Hotels.com'
                },
                {
                    name: `${destination} Boutique Hotel`,
                    price: 140,
                    rating: 4.7,
                    features: ['Unique Design', 'Personal Service', 'Local Cuisine'],
                    availability: 'Available',
                    source: 'Expedia'
                }
            ],
            'luxury': [
                {
                    name: `${destination} Grand Hotel`,
                    price: 300,
                    rating: 4.8,
                    features: ['Spa & Wellness', 'Fine Dining', 'Concierge'],
                    availability: 'Available',
                    source: 'Luxury Collection'
                },
                {
                    name: `${destination} Resort & Spa`,
                    price: 450,
                    rating: 4.9,
                    features: ['Private Beach', 'Golf Course', 'Multiple Restaurants'],
                    availability: 'Available',
                    source: 'Resort Collection'
                }
            ]
        };
        
        return accommodations[accommodation] || accommodations['mid-range'];
    }

    async simulateActivityAPI(destination) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        return [
            {
                name: `${destination} City Tour`,
                price: 25,
                rating: 4.5,
                duration: '3 hours',
                category: 'culture',
                availability: 'Available',
                source: 'GetYourGuide'
            },
            {
                name: `${destination} Food Walking Tour`,
                price: 45,
                rating: 4.7,
                duration: '2.5 hours',
                category: 'food',
                availability: 'Available',
                source: 'Viator'
            },
            {
                name: `${destination} Museum Pass`,
                price: 35,
                rating: 4.3,
                duration: 'Full day',
                category: 'culture',
                availability: 'Available',
                source: 'TripAdvisor'
            }
        ];
    }

    async simulateRestaurantAPI(destination) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 200));
        
        return [
            {
                name: `${destination} Local Bistro`,
                avgPrice: 25,
                rating: 4.4,
                cuisine: 'Local',
                features: ['Local Cuisine', 'Traditional Recipes'],
                availability: 'Open',
                source: 'TripAdvisor'
            },
            {
                name: `${destination} Street Food Market`,
                avgPrice: 12,
                rating: 4.6,
                cuisine: 'Street Food',
                features: ['Street Food', 'Local Specialties'],
                availability: 'Open',
                source: 'Yelp'
            },
            {
                name: `${destination} Fine Dining`,
                avgPrice: 80,
                rating: 4.8,
                cuisine: 'Modern',
                features: ['Fine Dining', 'Wine Selection'],
                availability: 'Open',
                source: 'Michelin Guide'
            }
        ];
    }

    async generateDayByDayItinerary(destination, duration, interests, budgetBreakdown, weather) {
        const itinerary = [];
        const availableActivities = this.getActivitiesByInterest(interests);
        const usedActivities = [];
        let hasAnyDuplicates = false;
        let duplicateWarnings = [];
        let remainingBudget = budgetBreakdown.activities;
        let budgetExhaustedDay = null;
        let totalSpent = 0;
        
        for (let day = 1; day <= duration; day++) {
            const dailyBudget = Math.min(remainingBudget, budgetBreakdown.activities / duration);
            
            // Check if budget is exhausted
            if (remainingBudget <= 0 && budgetExhaustedDay === null) {
                budgetExhaustedDay = day;
            }
            
            let dayResult;
            let dayActivities = [];
            let dayCost = 0;
            
            if (remainingBudget > 0) {
                dayResult = this.selectOptimalActivities(
                    availableActivities, 
                    dailyBudget,
                    weather,
                    day,
                    duration,
                    usedActivities
                );
                
                dayActivities = dayResult.activities;
                dayCost = dayActivities.reduce((sum, activity) => sum + activity.cost, 0);
                
                // Update remaining budget
                remainingBudget -= dayCost;
                totalSpent += dayCost;
                
                // Track used activities
                dayResult.activities.forEach(activity => {
                    if (!usedActivities.some(used => used.name === activity.name)) {
                        usedActivities.push(activity);
                    }
                });
                
                // Track duplicates
                if (dayResult.hasDuplicates) {
                    hasAnyDuplicates = true;
                    duplicateWarnings.push(`Day ${day}: ${dayResult.duplicateWarning}`);
                }
            } else {
                // Budget exhausted - create free/low-cost day
                dayActivities = this.generateBudgetExhaustedDay(destination, day, duration, interests);
                dayCost = dayActivities.reduce((sum, activity) => sum + activity.cost, 0);
            }
            
            itinerary.push({
                day: day,
                title: `Day ${day} in ${destination}`,
                description: this.generateDayDescription(day, duration, interests, weather, remainingBudget <= 0),
                activities: dayActivities,
                estimatedCost: dayCost,
                weatherRecommendation: this.getWeatherRecommendation(weather, day),
                hasDuplicates: dayResult?.hasDuplicates || false,
                budgetExhausted: remainingBudget <= 0,
                remainingBudget: Math.max(0, remainingBudget)
            });
        }
        
        return {
            itinerary: itinerary,
            hasDuplicates: hasAnyDuplicates,
            duplicateWarnings: duplicateWarnings,
            totalUniqueActivities: usedActivities.length,
            budgetRecommendation: hasAnyDuplicates ? this.generateBudgetRecommendation(budgetBreakdown, usedActivities.length) : null,
            budgetExhausted: budgetExhaustedDay !== null,
            budgetExhaustedDay: budgetExhaustedDay,
            totalSpent: totalSpent,
            remainingBudget: Math.max(0, remainingBudget)
        };
    }

    getActivitiesByInterest(interests) {
        let activities = [];
        interests.forEach(interest => {
            if (this.activityDatabase[interest]) {
                activities = activities.concat(this.activityDatabase[interest]);
            }
        });
        return activities;
    }

    selectOptimalActivities(activities, dailyBudget, weather, day, totalDays, usedActivities = []) {
        // Filter activities based on weather
        const weatherSuitableActivities = this.filterByWeather(activities, weather);
        
        // Remove already used activities to prevent duplicates
        const availableActivities = weatherSuitableActivities.filter(activity => 
            !usedActivities.some(used => used.name === activity.name)
        );
        
        // If not enough unique activities, add some back with a warning
        let finalActivities = availableActivities;
        let hasDuplicates = false;
        
        if (availableActivities.length < 3) {
            // Add some previously used activities but mark them as duplicates
            const duplicateActivities = weatherSuitableActivities.filter(activity => 
                usedActivities.some(used => used.name === activity.name)
            ).slice(0, 2);
            
            finalActivities = [...availableActivities, ...duplicateActivities];
            hasDuplicates = true;
        }
        
        // Advanced AI optimization using genetic algorithm approach
        const optimizedActivities = this.geneticAlgorithmOptimization(
            finalActivities, 
            dailyBudget, 
            day, 
            totalDays,
            hasDuplicates
        );
        
        return optimizedActivities;
    }

    geneticAlgorithmOptimization(activities, budget, day, totalDays, hasDuplicates = false) {
        // Population size for genetic algorithm
        const populationSize = 20;
        const generations = 10;
        const mutationRate = 0.1;
        
        // Initialize population
        let population = this.initializePopulation(activities, budget, populationSize);
        
        // Evolve population
        for (let generation = 0; generation < generations; generation++) {
            // Evaluate fitness
            population = population.map(individual => ({
                ...individual,
                fitness: this.calculateFitness(individual, day, totalDays)
            }));
            
            // Sort by fitness (higher is better)
            population.sort((a, b) => b.fitness - a.fitness);
            
            // Create new generation
            const newPopulation = [];
            
            // Keep top 50% (elitism)
            for (let i = 0; i < populationSize / 2; i++) {
                newPopulation.push(population[i]);
            }
            
            // Generate offspring through crossover and mutation
            for (let i = populationSize / 2; i < populationSize; i++) {
                const parent1 = this.tournamentSelection(population);
                const parent2 = this.tournamentSelection(population);
                const offspring = this.crossover(parent1, parent2, budget);
                const mutatedOffspring = this.mutate(offspring, activities, budget, mutationRate);
                newPopulation.push(mutatedOffspring);
            }
            
            population = newPopulation;
        }
        
        // Return best individual
        const best = population.sort((a, b) => b.fitness - a.fitness)[0];
        return {
            activities: best.activities.map((activity, index) => ({
                ...activity,
                time: this.generateOptimalTime(index, day, totalDays),
                isDuplicate: hasDuplicates && index >= best.activities.length - 2
            })),
            hasDuplicates: hasDuplicates,
            duplicateWarning: hasDuplicates ? 'Some activities are repeated due to budget constraints. Consider increasing your budget for more variety.' : null
        };
    }

    initializePopulation(activities, budget, size) {
        const population = [];
        
        for (let i = 0; i < size; i++) {
            const individual = {
                activities: [],
                totalCost: 0,
                fitness: 0
            };
            
            // Randomly select activities within budget
            const shuffled = [...activities].sort(() => Math.random() - 0.5);
            const numActivities = Math.min(4, Math.max(2, Math.floor(Math.random() * 3) + 2));
            
            for (const activity of shuffled) {
                if (individual.totalCost + activity.cost <= budget && 
                    individual.activities.length < numActivities) {
                    individual.activities.push(activity);
                    individual.totalCost += activity.cost;
                }
            }
            
            population.push(individual);
        }
        
        return population;
    }

    calculateFitness(individual, day, totalDays) {
        let fitness = 0;
        
        // Cost efficiency (lower cost is better, but not too low)
        const costRatio = individual.totalCost / (individual.activities.length * 25);
        fitness += Math.max(0, 1 - Math.abs(costRatio - 1)) * 30;
        
        // Activity diversity (prefer different types)
        const categories = new Set(individual.activities.map(a => a.category));
        fitness += categories.size * 20;
        
        // Time distribution (prefer activities that fit well in a day)
        const totalDuration = individual.activities.reduce((sum, a) => {
            const duration = parseInt(a.duration.split('-')[0]);
            return sum + duration;
        }, 0);
        
        // Optimal day duration is 6-8 hours
        if (totalDuration >= 6 && totalDuration <= 8) {
            fitness += 25;
        } else {
            fitness += Math.max(0, 25 - Math.abs(totalDuration - 7) * 5);
        }
        
        // Day progression (first day should be lighter, last day should be memorable)
        if (day === 1) {
            fitness += individual.activities.length <= 3 ? 15 : 5;
        } else if (day === totalDays) {
            fitness += individual.activities.some(a => a.cost > 30) ? 15 : 5;
        } else {
            fitness += 10; // Middle days get baseline score
        }
        
        return fitness;
    }

    tournamentSelection(population) {
        const tournamentSize = 3;
        const tournament = [];
        
        for (let i = 0; i < tournamentSize; i++) {
            tournament.push(population[Math.floor(Math.random() * population.length)]);
        }
        
        return tournament.sort((a, b) => b.fitness - a.fitness)[0];
    }

    crossover(parent1, parent2, budget) {
        const child = {
            activities: [],
            totalCost: 0,
            fitness: 0
        };
        
        // Combine activities from both parents
        const allActivities = [...parent1.activities, ...parent2.activities];
        const uniqueActivities = allActivities.filter((activity, index, self) => 
            index === self.findIndex(a => a.name === activity.name)
        );
        
        // Select activities for child within budget
        const shuffled = uniqueActivities.sort(() => Math.random() - 0.5);
        const numActivities = Math.min(4, Math.max(2, Math.floor(Math.random() * 3) + 2));
        
        for (const activity of shuffled) {
            if (child.totalCost + activity.cost <= budget && 
                child.activities.length < numActivities) {
                child.activities.push(activity);
                child.totalCost += activity.cost;
            }
        }
        
        return child;
    }

    mutate(individual, activities, budget, mutationRate) {
        if (Math.random() > mutationRate) return individual;
        
        const mutated = { ...individual };
        
        // Random mutation: add, remove, or replace activity
        const mutationType = Math.random();
        
        if (mutationType < 0.33 && mutated.activities.length > 2) {
            // Remove random activity
            const index = Math.floor(Math.random() * mutated.activities.length);
            mutated.totalCost -= mutated.activities[index].cost;
            mutated.activities.splice(index, 1);
        } else if (mutationType < 0.66 && mutated.activities.length < 4) {
            // Add random activity
            const availableActivities = activities.filter(a => 
                !mutated.activities.some(ma => ma.name === a.name) &&
                mutated.totalCost + a.cost <= budget
            );
            
            if (availableActivities.length > 0) {
                const newActivity = availableActivities[Math.floor(Math.random() * availableActivities.length)];
                mutated.activities.push(newActivity);
                mutated.totalCost += newActivity.cost;
            }
        } else {
            // Replace random activity
            if (mutated.activities.length > 0) {
                const index = Math.floor(Math.random() * mutated.activities.length);
                const oldActivity = mutated.activities[index];
                mutated.totalCost -= oldActivity.cost;
                
                const availableActivities = activities.filter(a => 
                    !mutated.activities.some(ma => ma.name === a.name) &&
                    mutated.totalCost + a.cost <= budget
                );
                
                if (availableActivities.length > 0) {
                    const newActivity = availableActivities[Math.floor(Math.random() * availableActivities.length)];
                    mutated.activities[index] = newActivity;
                    mutated.totalCost += newActivity.cost;
                } else {
                    mutated.activities.splice(index, 1);
                }
            }
        }
        
        return mutated;
    }

    filterByWeather(activities, weather) {
        if (!weather || !weather.main) return activities;
        
        const temperature = weather.main.temp - 273.15; // Convert to Celsius
        const condition = weather.weather[0].main.toLowerCase();
        
        return activities.filter(activity => {
            if (condition.includes('rain') || condition.includes('storm')) {
                return activity.category === 'indoor';
            } else if (temperature < 5) {
                return activity.category === 'indoor';
            } else if (temperature > 35) {
                return activity.category === 'indoor' || activity.name.includes('Beach');
            }
            return true;
        });
    }

    generateOptimalTime(activityIndex, day, totalDays) {
        const timeSlots = [
            '9:00 AM', '11:00 AM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM'
        ];
        
        // Adjust times based on day and activity type
        if (day === 1) {
            // First day - start later
            return timeSlots[activityIndex + 1] || '10:00 AM';
        } else if (day === totalDays) {
            // Last day - end earlier
            return timeSlots[activityIndex] || '9:00 AM';
        }
        
        return timeSlots[activityIndex] || '10:00 AM';
    }

    generateDayDescription(day, duration, interests, weather, budgetExhausted = false) {
        if (budgetExhausted) {
            const weatherDesc = weather ? ` with ${weather.weather[0].description}` : '';
            return `Day ${day} - Budget-friendly exploration: Free and low-cost activities to continue enjoying ${interests.join(', ')}${weatherDesc}.`;
        }
        
        const weatherDesc = weather ? ` with ${weather.weather[0].description}` : '';
        const dayType = day === 1 ? 'first' : day === duration ? 'final' : 'another';
        
        return `Your ${dayType} day exploring ${interests.join(', ')}${weatherDesc}. Carefully curated activities to maximize your experience while staying within budget.`;
    }

    generateBudgetExhaustedDay(destination, day, totalDays, interests) {
        // Generate free and low-cost activities when budget is exhausted
        const freeActivities = [
            {
                name: `${destination} Free Walking Tour`,
                description: `Explore the city on foot with a free walking tour`,
                time: '10:00 AM',
                duration: '2 hours',
                cost: 0,
                category: 'culture',
                type: 'free'
            },
            {
                name: `${destination} Public Parks`,
                description: `Relax and enjoy the local parks and green spaces`,
                time: '2:00 PM',
                duration: '1.5 hours',
                cost: 0,
                category: 'nature',
                type: 'free'
            },
            {
                name: `${destination} Local Markets`,
                description: `Browse local markets and street vendors`,
                time: '4:00 PM',
                duration: '1 hour',
                cost: 0,
                category: 'culture',
                type: 'free'
            },
            {
                name: `${destination} Sunset Viewpoint`,
                description: `Watch the sunset from a scenic viewpoint`,
                time: '6:00 PM',
                duration: '1 hour',
                cost: 0,
                category: 'nature',
                type: 'free'
            }
        ];

        // Add some low-cost activities
        const lowCostActivities = [
            {
                name: `${destination} Street Food`,
                description: `Try local street food and snacks`,
                time: '12:00 PM',
                duration: '1 hour',
                cost: 5,
                category: 'food',
                type: 'low-cost'
            },
            {
                name: `${destination} Public Transport Tour`,
                description: `Explore the city using public transportation`,
                time: '3:00 PM',
                duration: '2 hours',
                cost: 8,
                category: 'culture',
                type: 'low-cost'
            }
        ];

        // Select 3-4 activities for the day
        const selectedActivities = [
            ...freeActivities.slice(0, 3),
            ...lowCostActivities.slice(0, 1)
        ];

        return selectedActivities;
    }

    generateYouTubeRecommendations(destination, interests, budget) {
        // Generate budget-friendly YouTube video recommendations
        const videoCategories = {
            'culture': [
                `Free walking tour of ${destination}`,
                `${destination} cultural sites on a budget`,
                `Local traditions and customs in ${destination}`,
                `${destination} history for travelers`
            ],
            'nature': [
                `Free nature spots in ${destination}`,
                `${destination} parks and gardens`,
                `Hiking trails near ${destination}`,
                `${destination} scenic viewpoints`
            ],
            'food': [
                `${destination} street food guide`,
                `Budget eats in ${destination}`,
                `Local markets in ${destination}`,
                `${destination} food culture`
            ],
            'adventure': [
                `Free adventure activities in ${destination}`,
                `${destination} outdoor activities`,
                `Budget adventure travel ${destination}`,
                `${destination} adrenaline on a budget`
            ],
            'relaxation': [
                `Free relaxation spots in ${destination}`,
                `${destination} peaceful places`,
                `Budget wellness in ${destination}`,
                `${destination} meditation spots`
            ],
            'photography': [
                `${destination} photography spots`,
                `Best photo locations in ${destination}`,
                `${destination} Instagram spots`,
                `Photography tips for ${destination}`
            ]
        };

        const recommendations = [];
        interests.forEach(interest => {
            if (videoCategories[interest]) {
                videoCategories[interest].forEach(video => {
                    recommendations.push({
                        title: video,
                        url: `https://youtube.com/results?search_query=${encodeURIComponent(video)}`,
                        category: interest,
                        budgetFriendly: true,
                        estimatedViews: '100K+',
                        channel: 'Travel Vloggers'
                    });
                });
            }
        });

        // Add general budget travel videos
        recommendations.push(
            {
                title: `Budget travel tips for ${destination}`,
                url: `https://youtube.com/results?search_query=${encodeURIComponent(`budget travel ${destination}`)}`,
                category: 'general',
                budgetFriendly: true,
                estimatedViews: '500K+',
                channel: 'Budget Travel'
            },
            {
                title: `${destination} travel mistakes to avoid`,
                url: `https://youtube.com/results?search_query=${encodeURIComponent(`${destination} travel mistakes`)}`,
                category: 'tips',
                budgetFriendly: true,
                estimatedViews: '200K+',
                channel: 'Travel Tips'
            }
        );

        return recommendations.slice(0, 6); // Return top 6 recommendations
    }

    getWeatherRecommendation(weather, day) {
        if (!weather) return 'Check local weather for the best experience';
        
        const condition = weather.weather[0].main.toLowerCase();
        const temperature = Math.round(weather.main.temp - 273.15);
        
        if (condition.includes('rain')) {
            return 'Indoor activities recommended due to rain';
        } else if (temperature < 10) {
            return 'Dress warmly for outdoor activities';
        } else if (temperature > 30) {
            return 'Stay hydrated and seek shade during outdoor activities';
        }
        
        return 'Perfect weather for all planned activities';
    }

    optimizeRoutes(itinerary, destination) {
        // Simple route optimization - in a real app, this would use Google Maps API
        return itinerary.map(day => ({
            ...day,
            routeOptimized: true,
            estimatedTravelTime: 'Optimized for minimal travel time'
        }));
    }

    async getWeatherData(destination) {
        try {
            // Try to get real weather data first
            if (process.env.OPENWEATHER_API_KEY) {
                const response = await axios.get(`${this.weatherAPI}?q=${destination}&appid=${process.env.OPENWEATHER_API_KEY}`);
                return response.data;
            }
            
            // Fallback to mock data if no API key
            console.log('No OpenWeather API key found, using mock data');
            const mockWeather = {
                main: {
                    temp: 288.15 + Math.random() * 20, // Random temperature between 15-35°C
                },
                weather: [
                    {
                        main: ['Clear', 'Clouds', 'Rain', 'Sunny'][Math.floor(Math.random() * 4)],
                        description: 'pleasant weather'
                    }
                ]
            };
            
            return mockWeather;
        } catch (error) {
            console.error('Weather API error:', error);
            // Return mock data on error
            return {
                main: {
                    temp: 288.15 + Math.random() * 20,
                },
                weather: [
                    {
                        main: 'Clear',
                        description: 'pleasant weather'
                    }
                ]
            };
        }
    }
}

// Initialize AI generator
const aiGenerator = new AIItineraryGenerator();

// Routes
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

app.post('/api/generate-itinerary', async (req, res) => {
    try {
        const { destination, duration, budget, groupSize, interests, accommodation } = req.body;
        
        // Validate input
        if (!destination || !duration || !budget || !groupSize || !interests || !accommodation) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        if (interests.length === 0) {
            return res.status(400).json({ error: 'At least one interest must be selected' });
        }
        
        // Generate itinerary
        const itinerary = await aiGenerator.generateItinerary({
            destination,
            duration: parseInt(duration),
            budget: parseInt(budget),
            groupSize: parseInt(groupSize),
            interests,
            accommodation
        });
        
        res.json(itinerary);
        
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/weather/:destination', async (req, res) => {
    try {
        const { destination } = req.params;
        const weather = await aiGenerator.getWeatherData(destination);
        res.json(weather);
    } catch (error) {
        console.error('Weather API error:', error);
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
});

app.get('/api/activities/:interest', (req, res) => {
    try {
        const { interest } = req.params;
        const activities = aiGenerator.activityDatabase[interest] || [];
        res.json(activities);
    } catch (error) {
        console.error('Activities API error:', error);
        res.status(500).json({ error: 'Failed to fetch activities' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 AI Travel Itinerary Generator running on port ${PORT}`);
    console.log(`📱 Open http://localhost:${PORT} to view the application`);
    console.log(`🤖 AI-powered itinerary generation ready!`);
});

module.exports = app;
