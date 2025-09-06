// AI Travel Itinerary Generator - Frontend JavaScript

class TravelItineraryApp {
    // Helper to get all activities in the current itinerary
    getAllPlannedActivities(itinerary) {
        if (!itinerary) return [];
        let planned = [];
        itinerary.forEach(day => {
            if (day.activities) {
                planned = planned.concat(day.activities.map(a => a.name));
            }
        });
        return planned;
    }

    // Show suggested activities panel
    showSuggestedActivities(itinerary, interests) {
        const activityDatabase = {
            culture: [
                { name: 'Visit Historical Museum', duration: '2-3 hours', cost: 15 },
                { name: 'Explore Ancient Ruins', duration: '3-4 hours', cost: 20 },
                { name: 'Art Gallery Tour', duration: '1-2 hours', cost: 12 },
                { name: 'Cultural Heritage Walk', duration: '2-3 hours', cost: 18 }
            ],
            nature: [
                { name: 'National Park Hiking', duration: '4-6 hours', cost: 25 },
                { name: 'Beach Relaxation', duration: '3-4 hours', cost: 10 },
                { name: 'Mountain Viewpoint', duration: '2-3 hours', cost: 15 },
                { name: 'Botanical Garden', duration: '2-3 hours', cost: 12 }
            ],
            food: [
                { name: 'Local Food Tour', duration: '3-4 hours', cost: 45 },
                { name: 'Cooking Class', duration: '2-3 hours', cost: 35 },
                { name: 'Fine Dining Experience', duration: '2-3 hours', cost: 60 },
                { name: 'Street Food Adventure', duration: '2-3 hours', cost: 25 }
            ],
            adventure: [
                { name: 'Rock Climbing', duration: '3-4 hours', cost: 50 },
                { name: 'Water Sports', duration: '2-3 hours', cost: 40 },
                { name: 'Zip-lining', duration: '1-2 hours', cost: 35 },
                { name: 'Bungee Jumping', duration: '1 hour', cost: 60 }
            ],
            nightlife: [
                { name: 'Rooftop Bar', duration: '2-3 hours', cost: 30 },
                { name: 'Live Music Venue', duration: '3-4 hours', cost: 25 },
                { name: 'Night Market', duration: '2-3 hours', cost: 20 },
                { name: 'Club Experience', duration: '4-5 hours', cost: 40 }
            ],
            shopping: [
                { name: 'Local Market', duration: '2-3 hours', cost: 20 },
                { name: 'Shopping Mall', duration: '3-4 hours', cost: 30 },
                { name: 'Artisan Workshop', duration: '1-2 hours', cost: 25 },
                { name: 'Antique Shopping', duration: '2-3 hours', cost: 35 }
            ],
            relaxation: [
                { name: 'Spa Treatment', duration: '2-3 hours', cost: 80 },
                { name: 'Yoga Session', duration: '1-2 hours', cost: 20 },
                { name: 'Meditation Retreat', duration: '2-3 hours', cost: 30 },
                { name: 'Beach Day', duration: '4-6 hours', cost: 15 }
            ],
            photography: [
                { name: 'Sunrise Photography', duration: '2-3 hours', cost: 10 },
                { name: 'City Photo Walk', duration: '3-4 hours', cost: 20 },
                { name: 'Landscape Photography', duration: '4-5 hours', cost: 25 },
                { name: 'Portrait Session', duration: '1-2 hours', cost: 40 }
            ]
        };
        const planned = this.getAllPlannedActivities(itinerary);
        let suggestions = [];
        interests.forEach(interest => {
            if (activityDatabase[interest]) {
                activityDatabase[interest].forEach(act => {
                    if (!planned.includes(act.name)) suggestions.push(act);
                });
            }
        });
        // Show in panel
        const panel = document.getElementById('suggested-activities');
        panel.innerHTML = '';
        suggestions.forEach((act, idx) => {
            const div = document.createElement('div');
            div.className = 'suggested-activity';
            div.setAttribute('draggable', 'true');
            div.setAttribute('data-activity-idx', idx);
            div.innerHTML = `<b>${act.name}</b><br><small>${act.duration}, $${act.cost}</small>`;
            panel.appendChild(div);
        });
        this.setupSuggestionDrag(suggestions, itinerary);
    }

    setupSuggestionDrag(suggestions, itinerary) {
        let draggedIdx = null;
        let draggedElem = null;
        const suggestionElems = document.querySelectorAll('.suggested-activity');
        suggestionElems.forEach(elem => {
            elem.addEventListener('dragstart', (e) => {
                draggedIdx = parseInt(elem.getAttribute('data-activity-idx'));
                draggedElem = elem;
                elem.classList.add('dragging');
            });
            elem.addEventListener('dragend', () => {
                draggedIdx = null;
                draggedElem = null;
                elem.classList.remove('dragging');
            });
        });
        // Allow drop into any timeline-activities
        const activitiesContainers = document.querySelectorAll('.timeline-activities');
        activitiesContainers.forEach((container, dayIdx) => {
            container.addEventListener('dragover', (e) => {
                e.preventDefault();
                container.classList.add('drag-over');
            });
            container.addEventListener('dragleave', () => {
                container.classList.remove('drag-over');
            });
            container.addEventListener('drop', (e) => {
                e.preventDefault();
                container.classList.remove('drag-over');
                if (draggedIdx !== null) {
                    // Add activity to this day
                    const act = suggestions[draggedIdx];
                    itinerary[dayIdx].activities.push({
                        ...act,
                        time: this.generateActivityTime(itinerary[dayIdx].activities.length, 5)
                    });
                    // Optionally: if >5 activities, add a new day
                    if (itinerary[dayIdx].activities.length > 5) {
                        const newDay = {
                            day: itinerary.length + 1,
                            title: `Extra Day`,
                            description: 'Added due to extra activities.',
                            activities: [itinerary[dayIdx].activities.pop()]
                        };
                        itinerary.push(newDay);
                    }
                    // Update budget (simple sum)
                    this.updateBudgetAfterAdd(itinerary);
                    // Re-render
                    this.updateTimeline(itinerary);
                    // Re-show suggestions
                    this.showSuggestedActivities(itinerary, this.currentItinerary.interests);
                }
            });
        });
    }

    updateBudgetAfterAdd(itinerary) {
        // Simple: sum all activity costs
        let total = 0;
        itinerary.forEach(day => {
            day.activities.forEach(act => {
                total += act.cost || 0;
            });
        });
        document.getElementById('activities-cost').textContent = `$${total}`;
        // Optionally update total cost
        // ...existing code...
    }
    constructor() {
        this.currentStep = 0;
        this.loadingSteps = [
            'Analyzing destination',
            'Optimizing routes', 
            'Balancing budget',
            'Finalizing plan'
        ];
        this.map = null;
        this.markers = [];
        this.directionsService = null;
        this.directionsRenderer = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupSmoothScrolling();
        this.setupFormValidation();
    }

    setupEventListeners() {
        const form = document.getElementById('itineraryForm');
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Interest checkboxes
        const interestItems = document.querySelectorAll('.interest-item');
        interestItems.forEach(item => {
            item.addEventListener('click', () => {
                const checkbox = item.querySelector('input[type="checkbox"]');
                checkbox.checked = !checkbox.checked;
                this.updateInterestItem(item, checkbox.checked);
            });
        });
    }

    setupSmoothScrolling() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    setupFormValidation() {
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let errorMessage = '';

        switch (fieldName) {
            case 'destination':
                if (!value || value.length < 2) {
                    isValid = false;
                    errorMessage = 'Please enter a valid destination';
                }
                break;
            case 'duration':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Please select a duration';
                }
                break;
            case 'budget':
                const budget = parseInt(value);
                if (!value || budget < 100) {
                    isValid = false;
                    errorMessage = 'Budget must be at least $100';
                }
                break;
            case 'groupSize':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Please select group size';
                }
                break;
            case 'accommodation':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Please select accommodation preference';
                }
                break;
        }

        this.showFieldError(field, isValid, errorMessage);
        return isValid;
    }

    showFieldError(field, isValid, message) {
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }

        if (!isValid) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'field-error';
            errorDiv.textContent = message;
            errorDiv.style.color = '#ff6b6b';
            errorDiv.style.fontSize = '0.9rem';
            errorDiv.style.marginTop = '5px';
            field.parentNode.appendChild(errorDiv);
            field.style.borderColor = '#ff6b6b';
        } else {
            field.style.borderColor = '#2a2a2a';
        }
    }

    clearFieldError(field) {
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
        field.style.borderColor = '#2a2a2a';
    }

    updateInterestItem(item, isChecked) {
        if (isChecked) {
            item.style.borderColor = '#00d4ff';
            item.style.background = 'rgba(0, 212, 255, 0.1)';
            item.querySelector('span:last-child').style.color = '#00d4ff';
        } else {
            item.style.borderColor = '#2a2a2a';
            item.style.background = '#0a0a0a';
            item.querySelector('span:last-child').style.color = '#ffffff';
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        // Validate all fields
        const form = e.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Get selected interests
        const interests = Array.from(document.querySelectorAll('input[name="interests"]:checked'))
            .map(checkbox => checkbox.value);
        data.interests = interests;

        // Validate required fields
        const requiredFields = ['destination', 'duration', 'budget', 'groupSize', 'accommodation'];
        let isFormValid = true;

        requiredFields.forEach(fieldName => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            if (!this.validateField(field)) {
                isFormValid = false;
            }
        });

        if (interests.length === 0) {
            this.showNotification('Please select at least one interest', 'error');
            isFormValid = false;
        }

        if (!isFormValid) {
            this.showNotification('Please fill in all required fields correctly', 'error');
            return;
        }

        // Show loading and start generation
        this.showLoadingSection();
        this.startLoadingAnimation();

        try {
            // Simulate API call with realistic delay
            const result = await this.generateItinerary(data);
            this.showResults(result);
        } catch (error) {
            console.error('Error generating itinerary:', error);
            this.showNotification('Error generating itinerary. Please try again.', 'error');
            this.hideLoadingSection();
        }
    }

    showLoadingSection() {
        document.getElementById('form').style.display = 'none';
        document.getElementById('loading').style.display = 'block';
        document.getElementById('results').style.display = 'none';
        
        // Scroll to loading section
        document.getElementById('loading').scrollIntoView({ behavior: 'smooth' });
    }

    hideLoadingSection() {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('form').style.display = 'block';
    }

    startLoadingAnimation() {
        const steps = document.querySelectorAll('.step');
        let currentStepIndex = 0;

        const stepInterval = setInterval(() => {
            // Remove active class from all steps
            steps.forEach(step => step.classList.remove('active'));
            
            // Add active class to current step
            if (currentStepIndex < steps.length) {
                steps[currentStepIndex].classList.add('active');
                currentStepIndex++;
            } else {
                clearInterval(stepInterval);
            }
        }, 1500);
    }

    async generateItinerary(data) {
        try {
            // Call the backend API
            const response = await fetch('/api/generate-itinerary', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('API call failed, using mock data:', error);
            // Fallback to mock data if API fails
            await new Promise(resolve => setTimeout(resolve, 3000));
            return this.generateMockItinerary(data);
        }
    }

    generateMockItinerary(data) {
        const destination = data.destination;
        const duration = parseInt(data.duration);
        const budget = parseInt(data.budget);
        const groupSize = parseInt(data.groupSize);
        const interests = data.interests;
        const accommodation = data.accommodation;

        // Calculate budget allocation
        const accommodationCost = Math.round(budget * 0.4);
        const transportationCost = Math.round(budget * 0.25);
        const activitiesCost = Math.round(budget * 0.2);
        const foodCost = Math.round(budget * 0.15);

        // Generate day-by-day itinerary
        const itinerary = [];
        const activities = this.getActivitiesByInterest(interests);
        
        for (let day = 1; day <= duration; day++) {
            const dayActivities = this.generateDayActivities(activities, day, duration);
            itinerary.push({
                day: day,
                title: `Day ${day} in ${destination}`,
                description: this.generateDayDescription(day, duration, interests),
                activities: dayActivities
            });
        }

        return {
            destination,
            duration,
            budget,
            groupSize,
            interests,
            accommodation,
            budgetBreakdown: {
                accommodation: accommodationCost,
                transportation: transportationCost,
                activities: activitiesCost,
                food: foodCost,
                total: budget
            },
            itinerary
        };
    }

    getActivitiesByInterest(interests) {
        const activityDatabase = {
            culture: [
                { name: 'Visit Historical Museum', duration: '2-3 hours', cost: 15 },
                { name: 'Explore Ancient Ruins', duration: '3-4 hours', cost: 20 },
                { name: 'Art Gallery Tour', duration: '1-2 hours', cost: 12 },
                { name: 'Cultural Heritage Walk', duration: '2-3 hours', cost: 18 }
            ],
            nature: [
                { name: 'National Park Hiking', duration: '4-6 hours', cost: 25 },
                { name: 'Beach Relaxation', duration: '3-4 hours', cost: 10 },
                { name: 'Mountain Viewpoint', duration: '2-3 hours', cost: 15 },
                { name: 'Botanical Garden', duration: '2-3 hours', cost: 12 }
            ],
            food: [
                { name: 'Local Food Tour', duration: '3-4 hours', cost: 45 },
                { name: 'Cooking Class', duration: '2-3 hours', cost: 35 },
                { name: 'Fine Dining Experience', duration: '2-3 hours', cost: 60 },
                { name: 'Street Food Adventure', duration: '2-3 hours', cost: 25 }
            ],
            adventure: [
                { name: 'Rock Climbing', duration: '3-4 hours', cost: 50 },
                { name: 'Water Sports', duration: '2-3 hours', cost: 40 },
                { name: 'Zip-lining', duration: '1-2 hours', cost: 35 },
                { name: 'Bungee Jumping', duration: '1 hour', cost: 60 }
            ],
            nightlife: [
                { name: 'Rooftop Bar', duration: '2-3 hours', cost: 30 },
                { name: 'Live Music Venue', duration: '3-4 hours', cost: 25 },
                { name: 'Night Market', duration: '2-3 hours', cost: 20 },
                { name: 'Club Experience', duration: '4-5 hours', cost: 40 }
            ],
            shopping: [
                { name: 'Local Market', duration: '2-3 hours', cost: 20 },
                { name: 'Shopping Mall', duration: '3-4 hours', cost: 30 },
                { name: 'Artisan Workshop', duration: '1-2 hours', cost: 25 },
                { name: 'Antique Shopping', duration: '2-3 hours', cost: 35 }
            ],
            relaxation: [
                { name: 'Spa Treatment', duration: '2-3 hours', cost: 80 },
                { name: 'Yoga Session', duration: '1-2 hours', cost: 20 },
                { name: 'Meditation Retreat', duration: '2-3 hours', cost: 30 },
                { name: 'Beach Day', duration: '4-6 hours', cost: 15 }
            ],
            photography: [
                { name: 'Sunrise Photography', duration: '2-3 hours', cost: 10 },
                { name: 'City Photo Walk', duration: '3-4 hours', cost: 20 },
                { name: 'Landscape Photography', duration: '4-5 hours', cost: 25 },
                { name: 'Portrait Session', duration: '1-2 hours', cost: 40 }
            ]
        };

        let allActivities = [];
        interests.forEach(interest => {
            if (activityDatabase[interest]) {
                allActivities = allActivities.concat(activityDatabase[interest]);
            }
        });

        return allActivities;
    }

    generateDayActivities(activities, day, totalDays) {
        const numActivities = Math.min(3, Math.floor(Math.random() * 3) + 2);
        const shuffled = [...activities].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, numActivities).map((activity, index) => ({
            ...activity,
            time: this.generateActivityTime(index, numActivities)
        }));
    }

    generateActivityTime(index, totalActivities) {
        const startTimes = ['9:00 AM', '11:00 AM', '2:00 PM', '4:00 PM', '7:00 PM'];
        return startTimes[index] || '10:00 AM';
    }

    generateDayDescription(day, totalDays, interests) {
        const descriptions = [
            `Start your ${day === 1 ? 'first' : day === totalDays ? 'final' : 'another'} day exploring the best of what this destination has to offer.`,
            `Today focuses on your interests in ${interests.join(', ')} with carefully selected activities.`,
            `Experience the local culture and attractions while staying within your budget.`
        ];
        return descriptions[Math.floor(Math.random() * descriptions.length)];
    }

    showResults(result) {
        this.hideLoadingSection();
        document.getElementById('results').style.display = 'block';
        
        // Store current itinerary for save/export
        this.currentItinerary = result;
        
        // Update budget breakdown
        this.updateBudgetBreakdown(result.budgetBreakdown);
        
        // Update timeline
        this.updateTimeline(result.itinerary);
        
        // Update weather information
        this.updateWeatherInfo(result.weather, result.destination);
        
        // Show duplicate warnings if any
        this.showDuplicateWarnings(result);
        
        // Show budget exhaustion warnings if any
        this.showBudgetExhaustionWarnings(result);
        
        // Show YouTube recommendations
        this.showYouTubeRecommendations(result);
        
        // Initialize map with itinerary
        this.initializeMap(result);
        
        // Scroll to results
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
        
        this.showNotification('Itinerary generated successfully!', 'success');
    }

    updateBudgetBreakdown(budget) {
        document.getElementById('accommodation-cost').textContent = `$${budget.accommodation}`;
        document.getElementById('transportation-cost').textContent = `$${budget.transportation}`;
        document.getElementById('activities-cost').textContent = `$${budget.activities}`;
        document.getElementById('food-cost').textContent = `$${budget.food}`;
        document.getElementById('total-cost').textContent = `$${budget.total}`;
    }

    updateTimeline(itinerary) {
        const timelineContainer = document.getElementById('timeline');
        timelineContainer.innerHTML = '';

        itinerary.forEach((day, dayIndex) => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            
            timelineItem.innerHTML = `
                <div class="timeline-marker">${day.day}</div>
                <div class="timeline-content">
                    <h4>${day.title}</h4>
                    <p>${day.description}</p>
                    <div class="timeline-activities" data-day-index="${dayIndex}">
                        ${day.activities.map((activity, activityIndex) => `
                            <div class="activity" draggable="true" data-activity-index="${activityIndex}">
                                <span class="activity-name">${activity.name}</span>
                                <span class="activity-time">${activity.time}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            timelineContainer.appendChild(timelineItem);
        });

        // Add drag-and-drop event listeners (reorder within timeline)
        this.setupDragAndDrop(itinerary);

        // Show suggested activities panel
        if (this.currentItinerary && this.currentItinerary.interests) {
            this.showSuggestedActivities(itinerary, this.currentItinerary.interests);
        }
    }

    setupDragAndDrop(itinerary) {
        const activityElems = document.querySelectorAll('.activity');
        let draggedElem = null;
        let sourceDayIdx = null;
        let sourceActivityIdx = null;

        activityElems.forEach(elem => {
            elem.addEventListener('dragstart', (e) => {
                draggedElem = elem;
                sourceDayIdx = parseInt(elem.parentElement.getAttribute('data-day-index'));
                sourceActivityIdx = parseInt(elem.getAttribute('data-activity-index'));
                e.dataTransfer.effectAllowed = 'move';
                setTimeout(() => elem.classList.add('dragging'), 0);
            });
            elem.addEventListener('dragend', () => {
                draggedElem = null;
                sourceDayIdx = null;
                sourceActivityIdx = null;
                elem.classList.remove('dragging');
            });
        });

        const activitiesContainers = document.querySelectorAll('.timeline-activities');
        activitiesContainers.forEach(container => {
            container.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                container.classList.add('drag-over');
            });
            container.addEventListener('dragleave', () => {
                container.classList.remove('drag-over');
            });
            container.addEventListener('drop', (e) => {
                e.preventDefault();
                container.classList.remove('drag-over');
                if (draggedElem) {
                    const targetDayIdx = parseInt(container.getAttribute('data-day-index'));
                    // Remove from source
                    const [moved] = itinerary[sourceDayIdx].activities.splice(sourceActivityIdx, 1);
                    // Insert at end of target day
                    itinerary[targetDayIdx].activities.push(moved);
                    // Re-render timeline
                    this.updateTimeline(itinerary);
                }
            });
        });
    }

    updateWeatherInfo(weather, destination) {
        if (!weather) return;
        
        const temperature = Math.round(weather.main.temp - 273.15);
        const condition = weather.weather[0].main;
        const description = weather.weather[0].description;
        
        // Add weather info to the results header
        const resultsHeader = document.querySelector('.results-header');
        const weatherInfo = document.createElement('div');
        weatherInfo.className = 'weather-info';
        weatherInfo.innerHTML = `
            <div class="weather-card">
                <i class="fas fa-cloud-sun"></i>
                <div class="weather-details">
                    <span class="weather-temp">${temperature}°C</span>
                    <span class="weather-condition">${condition}</span>
                    <span class="weather-desc">${description}</span>
                </div>
            </div>
        `;
        
        // Insert weather info after the title
        const title = resultsHeader.querySelector('h2');
        title.insertAdjacentElement('afterend', weatherInfo);
    }

    showDuplicateWarnings(result) {
        if (!result.hasDuplicates) return;
        
        const resultsHeader = document.querySelector('.results-header');
        const warningDiv = document.createElement('div');
        warningDiv.className = 'duplicate-warning';
        warningDiv.innerHTML = `
            <div class="warning-content">
                <div class="warning-header">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h4>Activity Repetition Detected</h4>
                </div>
                <p>Some activities are repeated across days due to budget constraints. This affects the variety of your experience.</p>
                <div class="warning-details">
                    <div class="warning-stat">
                        <span class="stat-label">Unique Activities:</span>
                        <span class="stat-value">${result.totalUniqueActivities}</span>
                    </div>
                    <div class="warning-stat">
                        <span class="stat-label">Total Days:</span>
                        <span class="stat-value">${result.duration}</span>
                    </div>
                </div>
                ${result.budgetRecommendation ? `
                    <div class="budget-suggestion">
                        <h5><i class="fas fa-lightbulb"></i> Suggestion</h5>
                        <p>${result.budgetRecommendation.message}</p>
                        <button class="suggestion-btn" onclick="showBudgetExpansion()">
                            <i class="fas fa-plus"></i>
                            Consider Increasing Budget
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
        
        // Insert after weather info
        const weatherInfo = resultsHeader.querySelector('.weather-info');
        if (weatherInfo) {
            weatherInfo.insertAdjacentElement('afterend', warningDiv);
        } else {
            const title = resultsHeader.querySelector('h2');
            title.insertAdjacentElement('afterend', warningDiv);
        }
    }

    showBudgetExhaustionWarnings(result) {
        if (!result.budgetExhausted) return;
        
        const resultsHeader = document.querySelector('.results-header');
        const warningDiv = document.createElement('div');
        warningDiv.className = 'budget-exhaustion-warning';
        warningDiv.innerHTML = `
            <div class="warning-content">
                <div class="warning-header">
                    <i class="fas fa-exclamation-circle"></i>
                    <h4>Budget Exhausted on Day ${result.budgetExhaustedDay}</h4>
                </div>
                <p>Your activities budget was fully utilized by Day ${result.budgetExhaustedDay}. Days ${result.budgetExhaustedDay + 1}-${result.duration} include free and low-cost activities to continue your journey.</p>
                <div class="budget-stats">
                    <div class="budget-stat">
                        <span class="stat-label">Total Spent:</span>
                        <span class="stat-value">$${result.totalSpent}</span>
                    </div>
                    <div class="budget-stat">
                        <span class="stat-label">Remaining Budget:</span>
                        <span class="stat-value">$${result.remainingBudget}</span>
                    </div>
                    <div class="budget-stat">
                        <span class="stat-label">Days with Free Activities:</span>
                        <span class="stat-value">${result.duration - result.budgetExhaustedDay + 1}</span>
                    </div>
                </div>
                <div class="budget-suggestion">
                    <h5><i class="fas fa-lightbulb"></i> Suggestion</h5>
                    <p>Consider increasing your activities budget by $${Math.round(result.budget * 0.2)} to enjoy paid activities throughout your entire trip.</p>
                    <button class="suggestion-btn" onclick="showBudgetExpansion()">
                        <i class="fas fa-plus"></i>
                        Increase Budget
                    </button>
                </div>
            </div>
        `;
        
        // Insert after duplicate warnings or weather info
        const existingWarning = resultsHeader.querySelector('.duplicate-warning');
        if (existingWarning) {
            existingWarning.insertAdjacentElement('afterend', warningDiv);
        } else {
            const weatherInfo = resultsHeader.querySelector('.weather-info');
            if (weatherInfo) {
                weatherInfo.insertAdjacentElement('afterend', warningDiv);
            } else {
                const title = resultsHeader.querySelector('h2');
                title.insertAdjacentElement('afterend', warningDiv);
            }
        }
    }

    showYouTubeRecommendations(result) {
        if (!result.youtubeRecommendations || result.youtubeRecommendations.length === 0) return;
        
        const resultsSection = document.querySelector('.results-section');
        const youtubeSection = document.createElement('div');
        youtubeSection.className = 'youtube-recommendations';
        youtubeSection.innerHTML = `
            <div class="youtube-header">
                <h3><i class="fab fa-youtube"></i> Budget-Friendly Travel Videos</h3>
                <p>Get inspired with these YouTube videos for your ${result.destination} trip</p>
            </div>
            <div class="youtube-grid">
                ${result.youtubeRecommendations.map(video => `
                    <div class="youtube-item">
                        <div class="youtube-thumbnail">
                            <i class="fab fa-youtube"></i>
                        </div>
                        <div class="youtube-content">
                            <h4>${video.title}</h4>
                            <div class="youtube-meta">
                                <span class="youtube-channel">${video.channel}</span>
                                <span class="youtube-views">${video.estimatedViews}</span>
                            </div>
                            <a href="${video.url}" target="_blank" class="youtube-link">
                                <i class="fas fa-external-link-alt"></i>
                                Watch on YouTube
                            </a>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        // Insert before the footer
        const footer = resultsSection.querySelector('.footer');
        if (footer) {
            footer.insertAdjacentElement('beforebegin', youtubeSection);
        } else {
            resultsSection.appendChild(youtubeSection);
        }
    }

    initializeMap(itinerary) {
        // Initialize Leaflet map
        const mapElement = document.getElementById('map');
        if (!mapElement) return;

        // Remove any previous map instance
        if (this.map) {
            this.map.remove();
        }

        // Default to Paris if no coordinates
        let lat = 48.8566;
        let lng = 2.3522;
        this.map = L.map(mapElement).setView([lat, lng], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(this.map);

        // Add destination marker
        if (itinerary && itinerary.destination) {
            this.geocodeDestination(itinerary.destination, itinerary);
        }
    }

    geocodeDestination(destination, itinerary) {
        // Use Nominatim API for geocoding
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destination)}`)
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0) {
                    const lat = parseFloat(data[0].lat);
                    const lon = parseFloat(data[0].lon);
                    this.map.setView([lat, lon], 13);
                    const marker = L.marker([lat, lon]).addTo(this.map);
                    marker.bindPopup(`<b>${destination}</b>`).openPopup();
                    this.markers = [marker];
                    // Add activity markers
                    this.addActivityMarkers(itinerary, lat, lon);
                } else {
                    console.warn('Location not found on OpenStreetMap.');
                }
            })
            .catch(() => {
                console.warn('Error fetching location from OpenStreetMap.');
            });
    }

    addActivityMarkers(itinerary, centerLat, centerLng) {
        // Remove previous activity markers (keep destination marker)
        if (this.markers && this.markers.length > 1) {
            this.markers.slice(1).forEach(marker => this.map.removeLayer(marker));
            this.markers = this.markers.slice(0, 1);
        }
        if (!itinerary || !itinerary.itinerary) return;
        itinerary.itinerary.forEach((day, dayIndex) => {
            day.activities.forEach((activity, activityIndex) => {
                // Create random positions around the center for demo
                const offset = 0.01;
                const lat = centerLat + (Math.random() - 0.5) * offset;
                const lng = centerLng + (Math.random() - 0.5) * offset;
                const marker = L.marker([lat, lng]).addTo(this.map);
                marker.bindPopup(
                    `<div style='color: #333; padding: 10px;'>` +
                    `<h4 style='margin: 0 0 5px 0; color: #00d4ff;'>${activity.name}</h4>` +
                    `<p style='margin: 0; font-size: 12px;'>Day ${day.day} - ${activity.time}</p>` +
                    `<p style='margin: 0; font-size: 12px;'>Duration: ${activity.duration}</p>` +
                    `<p style='margin: 0; font-size: 12px;'>Cost: $${activity.cost}</p>` +
                    `</div>`
                );
                this.markers.push(marker);
            });
        });
    }

    setupMapControls(itinerary) {
        const centerMapBtn = document.getElementById('centerMap');
        if (centerMapBtn) {
            centerMapBtn.addEventListener('click', () => {
                this.centerMap();
            });
        }
    }

    showRoute(itinerary) {
        if (!this.directionsService || !this.directionsRenderer) return;

        const waypoints = this.markers.slice(0, 8).map(marker => ({
            location: marker.getPosition(),
            stopover: true
        }));

        const request = {
            origin: waypoints[0]?.location || this.map.getCenter(),
            destination: waypoints[waypoints.length - 1]?.location || this.map.getCenter(),
            waypoints: waypoints.slice(1, -1),
            travelMode: google.maps.TravelMode.WALKING,
            optimizeWaypoints: true
        };

        this.directionsService.route(request, (result, status) => {
            if (status === 'OK') {
                this.directionsRenderer.setDirections(result);
            }
        });
    }

    toggleMarkers() {
        const showMarkersBtn = document.getElementById('showMarkers');
        const isVisible = this.markers.length > 0 && this.markers[0].getMap() !== null;
        
        this.markers.forEach(marker => {
            marker.setMap(isVisible ? null : this.map);
        });

        if (showMarkersBtn) {
            showMarkersBtn.innerHTML = isVisible ? 
                '<i class="fas fa-map-marker-alt"></i> Show Activities' :
                '<i class="fas fa-eye-slash"></i> Hide Activities';
        }
    }

    centerMap() {
        if (this.markers.length > 0) {
            const group = new L.featureGroup(this.markers);
            this.map.fitBounds(group.getBounds());
        }
    }

    showFallbackMap(itinerary) {
        const mapElement = document.getElementById('map');
        if (mapElement) {
            // Create a simple route visualization
            const activities = [];
            itinerary.itinerary.forEach(day => {
                day.activities.forEach(activity => {
                    activities.push({
                        name: activity.name,
                        time: activity.time,
                        day: day.day
                    });
                });
            });
            
            mapElement.innerHTML = `
                <div class="fallback-map">
                    <div class="fallback-content">
                        <div class="fallback-header">
                            <i class="fas fa-map-marked-alt"></i>
                            <h3>Route Visualization</h3>
                        </div>
                        <div class="route-info">
                            <p><strong>Destination:</strong> ${itinerary.destination}</p>
                            <p><strong>Duration:</strong> ${itinerary.duration} days</p>
                            <p><strong>Total Activities:</strong> ${activities.length}</p>
                            <p><strong>Budget:</strong> $${itinerary.budget}</p>
                        </div>
                        <div class="activities-timeline">
                            <h4>Daily Activities Overview:</h4>
                            ${itinerary.itinerary.map(day => `
                                <div class="day-route">
                                    <div class="day-header">
                                        <i class="fas fa-calendar-day"></i>
                                        <span>Day ${day.day}</span>
                                    </div>
                                    <div class="day-activities">
                                        ${day.activities.map(activity => `
                                            <div class="activity-route">
                                                <i class="fas fa-clock"></i>
                                                <span>${activity.time} - ${activity.name}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        <div class="map-note">
                            <i class="fas fa-info-circle"></i>
                            <p>Google Maps integration requires a valid API key. Contact support to enable full map features.</p>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'error' ? '#ff6b6b' : type === 'success' ? '#4ecdc4' : '#00d4ff'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            font-weight: 500;
            transform: translateX(400px);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 4 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 4000);
    }
}

// Utility functions
function scrollToForm() {
    document.getElementById('form').scrollIntoView({ behavior: 'smooth' });
}

function saveItinerary() {
    const app = window.travelApp;
    
    // Get the current itinerary data
    const itineraryData = app.currentItinerary || {};
    
    // Create a downloadable JSON file
    const dataStr = JSON.stringify(itineraryData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    // Create download link
    const link = document.createElement('a');
    link.href = url;
    link.download = `travel-itinerary-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    app.showNotification('Itinerary saved successfully!', 'success');
}

function shareItinerary() {
    if (navigator.share) {
        navigator.share({
            title: 'My AI-Generated Travel Itinerary',
            text: 'Check out my personalized travel itinerary created with AI!',
            url: window.location.href
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(window.location.href).then(() => {
            const app = window.travelApp;
            app.showNotification('Link copied to clipboard!', 'success');
        });
    }
}

function exportCalendar() {
    const app = window.travelApp;
    const itinerary = app.currentItinerary;
    
    if (!itinerary || !itinerary.itinerary) {
        app.showNotification('No itinerary to export!', 'error');
        return;
    }
    
    // Generate ICS calendar format
    let icsContent = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//AI Travel//Itinerary//EN\n';
    
    itinerary.itinerary.forEach(day => {
        const date = new Date();
        date.setDate(date.getDate() + day.day - 1);
        const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
        
        day.activities.forEach(activity => {
            const startTime = activity.time || '09:00';
            const endTime = this.calculateEndTime(startTime, activity.duration);
            
            icsContent += `BEGIN:VEVENT\n`;
            icsContent += `DTSTART:${dateStr}T${startTime.replace(':', '')}00Z\n`;
            icsContent += `DTEND:${dateStr}T${endTime.replace(':', '')}00Z\n`;
            icsContent += `SUMMARY:${activity.name}\n`;
            icsContent += `DESCRIPTION:${activity.duration} - Cost: $${activity.cost}\n`;
            icsContent += `LOCATION:${itinerary.destination}\n`;
            icsContent += `END:VEVENT\n`;
        });
    });
    
    icsContent += 'END:VCALENDAR';
    
    // Create download
    const dataBlob = new Blob([icsContent], {type: 'text/calendar'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `travel-itinerary-${itinerary.destination}-${new Date().toISOString().split('T')[0]}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    app.showNotification('Calendar exported successfully!', 'success');
}

function calculateEndTime(startTime, duration) {
    const [hours, minutes] = startTime.split(':').map(Number);
    const durationHours = parseInt(duration.split('-')[0]);
    const endHours = hours + durationHours;
    return `${endHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// Budget Details Functions
function showBudgetDetails(category) {
    const app = window.travelApp;
    const itinerary = app.currentItinerary;
    
    if (!itinerary) {
        app.showNotification('No itinerary data available', 'error');
        return;
    }
    
    const modal = document.getElementById('budgetDetailsModal');
    const title = document.getElementById('budgetModalTitle');
    const body = document.getElementById('budgetModalBody');
    
    // Set title
    title.textContent = `${category.charAt(0).toUpperCase() + category.slice(1)} Details`;
    
    // Generate content based on category
    let content = '';
    switch (category) {
        case 'accommodation':
            content = generateAccommodationDetails(itinerary);
            break;
        case 'transportation':
            content = generateTransportationDetails(itinerary);
            break;
        case 'activities':
            content = generateActivitiesDetails(itinerary);
            break;
        case 'food':
            content = generateFoodDetails(itinerary);
            break;
    }
    
    body.innerHTML = content;
    modal.style.display = 'flex';
    
    // Add animation
    setTimeout(() => {
        modal.querySelector('.budget-modal-content').style.transform = 'scale(1)';
        modal.querySelector('.budget-modal-content').style.opacity = '1';
    }, 10);
}

function closeBudgetDetails() {
    const modal = document.getElementById('budgetDetailsModal');
    const content = modal.querySelector('.budget-modal-content');
    
    content.style.transform = 'scale(0.9)';
    content.style.opacity = '0';
    
    setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
}

function generateAccommodationDetails(itinerary) {
    const budget = itinerary.budgetBreakdown.accommodation;
    const duration = itinerary.duration;
    const accommodation = itinerary.accommodation;
    const destination = itinerary.destination;
    
    // Use real API data if available, otherwise fallback to static recommendations
    const realTimeData = itinerary.realTimeData?.accommodations;
    const hotels = realTimeData || getHotelRecommendations(destination, accommodation, budget, duration);
    
    return `
        <div class="budget-detail-section">
            <h4><i class="fas fa-bed"></i> Recommended Hotels</h4>
            <div class="recommendation-grid">
                ${hotels.map(hotel => `
                    <div class="recommendation-item">
                        <div class="recommendation-header">
                            <div class="recommendation-name">${hotel.name}</div>
                            <div class="recommendation-price">$${hotel.totalCost || hotel.price}</div>
                        </div>
                        <div class="recommendation-details">${hotel.description || `Rating: ${hotel.rating}/5 | ${hotel.availability || 'Available'}`}</div>
                        <div class="recommendation-features">
                            ${hotel.features.map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                            ${hotel.source ? `<span class="feature-tag source-tag">${hotel.source}</span>` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="cost-breakdown">
            <h5><i class="fas fa-calculator"></i> Cost Breakdown</h5>
            <div class="cost-item">
                <span class="cost-label">Per night cost</span>
                <span class="cost-value">$${Math.round(budget / duration)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Number of nights</span>
                <span class="cost-value">${duration}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Total accommodation</span>
                <span class="cost-value">$${budget}</span>
            </div>
        </div>
        
        <div class="usage-explanation">
            <h5><i class="fas fa-info-circle"></i> How This Budget Will Be Used</h5>
            <p>Your accommodation budget of $${budget} covers ${duration} nights in ${accommodation} accommodations. This includes comfortable lodging in well-located hotels that provide easy access to your planned activities. The AI has selected options that balance comfort, location, and value within your budget range.</p>
        </div>
    `;
}

function generateTransportationDetails(itinerary) {
    const budget = itinerary.budgetBreakdown.transportation;
    const destination = itinerary.destination;
    const duration = itinerary.duration;
    
    const transportOptions = getTransportationOptions(destination, budget, duration);
    
    return `
        <div class="budget-detail-section">
            <h4><i class="fas fa-plane"></i> Transportation Options</h4>
            <div class="recommendation-grid">
                ${transportOptions.map(option => `
                    <div class="recommendation-item">
                        <div class="recommendation-header">
                            <div class="recommendation-name">${option.name}</div>
                            <div class="recommendation-price">$${option.cost}</div>
                        </div>
                        <div class="recommendation-details">${option.description}</div>
                        <div class="recommendation-features">
                            ${option.features.map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="cost-breakdown">
            <h5><i class="fas fa-calculator"></i> Cost Breakdown</h5>
            <div class="cost-item">
                <span class="cost-label">Airport transfers</span>
                <span class="cost-value">$${Math.round(budget * 0.3)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Local transportation</span>
                <span class="cost-value">$${Math.round(budget * 0.4)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Inter-city travel</span>
                <span class="cost-value">$${Math.round(budget * 0.3)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Total transportation</span>
                <span class="cost-value">$${budget}</span>
            </div>
        </div>
        
        <div class="usage-explanation">
            <h5><i class="fas fa-info-circle"></i> How This Budget Will Be Used</h5>
            <p>Your transportation budget of $${budget} covers all your travel needs during your ${duration}-day trip to ${destination}. This includes airport transfers, local transportation (metro, buses, taxis), and any inter-city travel. The AI has optimized routes to minimize travel time and costs while ensuring you can reach all your planned activities efficiently.</p>
        </div>
    `;
}

function generateActivitiesDetails(itinerary) {
    const budget = itinerary.budgetBreakdown.activities;
    const activities = [];
    
    // Collect all activities from the itinerary
    itinerary.itinerary.forEach(day => {
        day.activities.forEach(activity => {
            activities.push(activity);
        });
    });
    
    const totalActivityCost = activities.reduce((sum, activity) => sum + activity.cost, 0);
    
    return `
        <div class="budget-detail-section">
            <h4><i class="fas fa-map-marker-alt"></i> Planned Activities</h4>
            <div class="recommendation-grid">
                ${activities.map(activity => `
                    <div class="recommendation-item">
                        <div class="recommendation-header">
                            <div class="recommendation-name">${activity.name}</div>
                            <div class="recommendation-price">$${activity.cost}</div>
                        </div>
                        <div class="recommendation-details">Duration: ${activity.duration}</div>
                        <div class="recommendation-features">
                            <span class="feature-tag">${activity.category}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="cost-breakdown">
            <h5><i class="fas fa-calculator"></i> Cost Breakdown</h5>
            <div class="cost-item">
                <span class="cost-label">Total planned activities</span>
                <span class="cost-value">$${totalActivityCost}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Buffer for additional activities</span>
                <span class="cost-value">$${budget - totalActivityCost}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Total activities budget</span>
                <span class="cost-value">$${budget}</span>
            </div>
        </div>
        
        <div class="usage-explanation">
            <h5><i class="fas fa-info-circle"></i> How This Budget Will Be Used</h5>
            <p>Your activities budget of $${budget} covers ${activities.length} carefully selected activities that match your interests. The AI has optimized the selection to provide variety, good value, and experiences that align with your preferences. The remaining budget serves as a buffer for spontaneous activities or upgrades you might want to make during your trip.</p>
        </div>
    `;
}

function generateFoodDetails(itinerary) {
    const budget = itinerary.budgetBreakdown.food;
    const duration = itinerary.duration;
    const destination = itinerary.destination;
    
    const restaurants = getRestaurantRecommendations(destination, budget, duration);
    
    return `
        <div class="budget-detail-section">
            <h4><i class="fas fa-utensils"></i> Recommended Restaurants</h4>
            <div class="recommendation-grid">
                ${restaurants.map(restaurant => `
                    <div class="recommendation-item">
                        <div class="recommendation-header">
                            <div class="recommendation-name">${restaurant.name}</div>
                            <div class="recommendation-price">$${restaurant.avgCost}/person</div>
                        </div>
                        <div class="recommendation-details">${restaurant.description}</div>
                        <div class="recommendation-features">
                            ${restaurant.features.map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="cost-breakdown">
            <h5><i class="fas fa-calculator"></i> Cost Breakdown</h5>
            <div class="cost-item">
                <span class="cost-label">Daily food budget</span>
                <span class="cost-value">$${Math.round(budget / duration)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Breakfast (30%)</span>
                <span class="cost-value">$${Math.round(budget * 0.3)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Lunch (35%)</span>
                <span class="cost-value">$${Math.round(budget * 0.35)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Dinner (35%)</span>
                <span class="cost-value">$${Math.round(budget * 0.35)}</span>
            </div>
            <div class="cost-item">
                <span class="cost-label">Total food budget</span>
                <span class="cost-value">$${budget}</span>
            </div>
        </div>
        
        <div class="usage-explanation">
            <h5><i class="fas fa-info-circle"></i> How This Budget Will Be Used</h5>
            <p>Your food budget of $${budget} covers ${duration} days of dining in ${destination}. This includes breakfast, lunch, and dinner at a mix of local restaurants, cafes, and street food vendors. The AI has selected establishments that offer authentic local cuisine and good value, allowing you to experience the local food culture while staying within your budget.</p>
        </div>
    `;
}

// Helper functions for generating recommendations
function getHotelRecommendations(destination, accommodation, budget, duration) {
    const perNight = Math.round(budget / duration);
    
    const hotelDatabase = {
        'budget': [
            {
                name: `${destination} Budget Inn`,
                description: `Clean and comfortable budget accommodation in the heart of ${destination}. Perfect for travelers who want to save money without compromising on location.`,
                totalCost: Math.round(perNight * duration * 0.8),
                features: ['Free WiFi', 'Central Location', '24/7 Reception', 'Shared Kitchen']
            },
            {
                name: `${destination} Hostel Central`,
                description: `Modern hostel with private and shared rooms. Great for meeting fellow travelers while staying within budget.`,
                totalCost: Math.round(perNight * duration * 0.9),
                features: ['Social Areas', 'Free WiFi', 'Laundry', 'Tour Desk']
            }
        ],
        'mid-range': [
            {
                name: `${destination} Business Hotel`,
                description: `Comfortable mid-range hotel with modern amenities. Ideal for business and leisure travelers seeking comfort and convenience.`,
                totalCost: Math.round(perNight * duration * 1.0),
                features: ['Free WiFi', 'Fitness Center', 'Restaurant', 'Room Service']
            },
            {
                name: `${destination} Boutique Hotel`,
                description: `Charming boutique hotel with unique character and personalized service. Perfect for a memorable stay.`,
                totalCost: Math.round(perNight * duration * 1.1),
                features: ['Unique Design', 'Personal Service', 'Local Cuisine', 'Concierge']
            }
        ],
        'luxury': [
            {
                name: `${destination} Grand Hotel`,
                description: `Luxurious 5-star hotel with world-class amenities and exceptional service. Experience the finest in hospitality.`,
                totalCost: Math.round(perNight * duration * 1.5),
                features: ['Spa & Wellness', 'Fine Dining', 'Concierge', 'Luxury Amenities']
            },
            {
                name: `${destination} Resort & Spa`,
                description: `Exclusive resort with stunning views and premium facilities. Perfect for a truly indulgent experience.`,
                totalCost: Math.round(perNight * duration * 1.8),
                features: ['Private Beach', 'Golf Course', 'Multiple Restaurants', 'Spa Services']
            }
        ],
        'unique': [
            {
                name: `${destination} Historic Inn`,
                description: `Beautifully restored historic building offering unique accommodation with modern comforts.`,
                totalCost: Math.round(perNight * duration * 1.2),
                features: ['Historic Character', 'Local Art', 'Garden', 'Cultural Tours']
            },
            {
                name: `${destination} Eco Lodge`,
                description: `Sustainable accommodation focused on environmental responsibility and local community support.`,
                totalCost: Math.round(perNight * duration * 1.3),
                features: ['Eco-Friendly', 'Local Community', 'Nature Tours', 'Organic Food']
            }
        ]
    };
    
    return hotelDatabase[accommodation] || hotelDatabase['mid-range'];
}

function getTransportationOptions(destination, budget, duration) {
    return [
        {
            name: 'Airport Transfer',
            description: `Private transfer from airport to your accommodation in ${destination}. Comfortable and convenient.`,
            cost: Math.round(budget * 0.3),
            features: ['Private Vehicle', 'Meet & Greet', 'Luggage Assistance']
        },
        {
            name: 'Public Transportation Pass',
            description: `Unlimited access to metro, buses, and trams in ${destination}. Great value for exploring the city.`,
            cost: Math.round(budget * 0.4),
            features: ['Unlimited Travel', 'Metro Access', 'Bus Network', 'Tourist Discounts']
        },
        {
            name: 'Taxi & Ride Services',
            description: `On-demand transportation for convenience and comfort during your stay.`,
            cost: Math.round(budget * 0.3),
            features: ['24/7 Availability', 'Door-to-Door', 'Multiple Options', 'Cashless Payment']
        }
    ];
}

function getRestaurantRecommendations(destination, budget, duration) {
    const dailyBudget = Math.round(budget / duration);
    
    return [
        {
            name: `${destination} Local Bistro`,
            description: `Authentic local cuisine in a cozy atmosphere. Perfect for experiencing traditional flavors.`,
            avgCost: Math.round(dailyBudget * 0.4),
            features: ['Local Cuisine', 'Traditional Recipes', 'Cozy Atmosphere', 'Local Ingredients']
        },
        {
            name: `${destination} Street Food Market`,
            description: `Vibrant street food scene offering diverse local specialties at great prices.`,
            avgCost: Math.round(dailyBudget * 0.2),
            features: ['Street Food', 'Local Specialties', 'Budget Friendly', 'Cultural Experience']
        },
        {
            name: `${destination} Fine Dining`,
            description: `Upscale restaurant offering modern interpretations of local cuisine with excellent service.`,
            avgCost: Math.round(dailyBudget * 0.4),
            features: ['Fine Dining', 'Modern Cuisine', 'Wine Selection', 'Professional Service']
        }
    ];
}

// Budget expansion function
function showBudgetExpansion() {
    const app = window.travelApp;
    const itinerary = app.currentItinerary;
    
    if (!itinerary || !itinerary.budgetRecommendation) {
        app.showNotification('No budget recommendation available', 'error');
        return;
    }
    
    const recommendation = itinerary.budgetRecommendation;
    
    // Create budget expansion modal
    const modal = document.createElement('div');
    modal.className = 'budget-modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
        <div class="budget-modal-content">
            <div class="budget-modal-header">
                <h3>Budget Expansion Suggestion</h3>
                <button class="close-modal" onclick="this.closest('.budget-modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="budget-modal-body">
                <div class="budget-expansion-content">
                    <div class="expansion-header">
                        <i class="fas fa-chart-line"></i>
                        <h4>Increase Your Activities Budget</h4>
                    </div>
                    <p>${recommendation.message}</p>
                    
                    <div class="budget-comparison">
                        <div class="current-budget">
                            <h5>Current Budget</h5>
                            <div class="budget-amount">$${recommendation.currentBudget}</div>
                            <p>${recommendation.uniqueActivities} unique activities</p>
                        </div>
                        <div class="arrow">→</div>
                        <div class="recommended-budget">
                            <h5>Recommended Budget</h5>
                            <div class="budget-amount">$${recommendation.recommendedBudget}</div>
                            <p>${recommendation.uniqueActivities + 3} unique activities</p>
                        </div>
                    </div>
                    
                    <div class="expansion-actions">
                        <button class="action-btn primary" onclick="regenerateWithHigherBudget()">
                            <i class="fas fa-magic"></i>
                            Regenerate with Higher Budget
                        </button>
                        <button class="action-btn secondary" onclick="this.closest('.budget-modal').remove()">
                            Keep Current Budget
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add animation
    setTimeout(() => {
        modal.querySelector('.budget-modal-content').style.transform = 'scale(1)';
        modal.querySelector('.budget-modal-content').style.opacity = '1';
    }, 10);
}

function regenerateWithHigherBudget() {
    const app = window.travelApp;
    const itinerary = app.currentItinerary;
    
    if (!itinerary || !itinerary.budgetRecommendation) return;
    
    const recommendation = itinerary.budgetRecommendation;
    const newBudget = itinerary.budget + recommendation.increaseAmount;
    
    // Update the form with new budget
    const budgetInput = document.getElementById('budget');
    if (budgetInput) {
        budgetInput.value = newBudget;
    }
    
    // Close modal
    document.querySelector('.budget-modal').remove();
    
    // Show notification
    app.showNotification(`Budget increased to $${newBudget}. Regenerating itinerary...`, 'success');
    
    // Auto-submit form to regenerate
    setTimeout(() => {
        const form = document.getElementById('itineraryForm');
        if (form) {
            form.dispatchEvent(new Event('submit'));
        }
    }, 1000);
}

// Calendar function
function openCalendar() {
    const dateInput = document.getElementById('dateRange');
    if (dateInput) {
        dateInput.showPicker();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.travelApp = new TravelItineraryApp();
});

// Add some interactive animations
document.addEventListener('DOMContentLoaded', () => {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe feature cards
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Add hover effects to timeline items
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateX(10px)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateX(0)';
        });
    });
});
