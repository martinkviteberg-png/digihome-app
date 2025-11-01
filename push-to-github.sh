#!/bin/bash
# Script to push DigiHome web dashboard to GitHub

echo "Pushing to GitHub..."
cd /app

# Add all changes
git add -A
git commit -m "Add DigiHome web dashboard - ready for deployment" || echo "Nothing to commit"

# Push to GitHub (will prompt for credentials)
git push -u origin main

echo "Done! Check: https://github.com/martinkviteberg-png/digihome-app"
