#!/bin/bash

echo "Installing backend dependencies..."
npm install

echo "Creating uploads directory..."
mkdir -p uploads/images

echo "Backend setup complete!"
echo "To start the server:"
echo "  npm run dev    (for development)"
echo "  npm start      (for production)"
