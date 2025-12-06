const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'https://your-ml-service-url.com';

exports.handler = async (event) => {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }

    try {
        const { tasks } = JSON.parse(event.body);

        if (!tasks || !Array.isArray(tasks)) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    error: 'Invalid request. Tasks array required.'
                })
            };
        }

        const response = await axios.post(`${ML_SERVICE_URL}/prioritize`, {
            tasks: tasks
        });

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify(response.data)
        };
    } catch (error) {
        console.error('Error in Lambda function:', error);

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                error: 'Failed to prioritize tasks',
                message: error.message
            })
        };
    }
};

