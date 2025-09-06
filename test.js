// Simple test script to verify the application works
const axios = require('axios');

async function testAPI() {
    try {
        console.log('🧪 Testing AI Travel Itinerary Generator...\n');
        
        // Test health endpoint
        console.log('1. Testing health endpoint...');
        const healthResponse = await axios.get('http://localhost:3000/api/health');
        console.log('✅ Health check passed:', healthResponse.data);
        
        // Test itinerary generation
        console.log('\n2. Testing itinerary generation...');
        const testData = {
            destination: 'Paris',
            duration: 3,
            budget: 1000,
            groupSize: 2,
            interests: ['culture', 'food'],
            accommodation: 'mid-range'
        };
        
        const itineraryResponse = await axios.post('http://localhost:3000/api/generate-itinerary', testData);
        console.log('✅ Itinerary generated successfully!');
        console.log('📊 Budget breakdown:', itineraryResponse.data.budgetBreakdown);
        console.log('📅 Itinerary days:', itineraryResponse.data.itinerary.length);
        
        console.log('\n🎉 All tests passed! The application is working correctly.');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.log('💡 Make sure the server is running: npm start');
        }
    }
}

// Run the test
testAPI();
