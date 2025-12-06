#!/bin/bash

echo "Deploying Lambda functions..."

if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

if command -v serverless &> /dev/null; then
    serverless deploy
else
    echo "Serverless Framework not found. Installing..."
    npm install -g serverless
    serverless deploy
fi

echo "Deployment complete!"

