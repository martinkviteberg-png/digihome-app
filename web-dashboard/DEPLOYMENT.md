# DigiHome Web Dashboard - Deployment Guide

## Overview
This is a standalone React web dashboard for DigiHome property management platform, designed for investor presentations and desktop users.

## What's Included
- **5 Complete Pages:**
  - Dashboard Overview (revenue, property stats, automation analytics)
  - AI Coordination Engine (AI task automation with performance tracking)
  - Vendor Marketplace (vendor search, ratings, booking)
  - Inventory Management (stock tracking, consumption trends)
  - PMS Integration (Airbnb, Booking.com, VRBO connections)

## Tech Stack
- **Frontend:** React 19 + Vite 7
- **Styling:** Tailwind CSS 3
- **Routing:** React Router DOM 7
- **Charts:** Recharts 3
- **Icons:** Lucide React

## Quick Deploy on Emergent Platform

### Step 1: Save Current Work
```bash
# Push to GitHub to preserve all work
git add .
git commit -m "Web dashboard ready for deployment"
git push origin main
```

### Step 2: Create New Deployment
1. Go to Emergent platform
2. Create a new deployment/task
3. Name it "DigiHome Web Dashboard"
4. Connect your GitHub repository

### Step 3: Configure Deployment
In the new deployment:
1. Set the **root directory** to: `web-dashboard`
2. The platform will auto-detect:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Start command: `npm run preview` (or it will serve the dist folder)

### Step 4: Deploy
- Click "Deploy" button
- Wait for build to complete
- You'll get a unique preview URL like: `https://[your-dashboard-id].preview.emergentagent.com`

## Local Development

### Install Dependencies
```bash
cd web-dashboard
npm install
```

### Run Development Server
```bash
npm run dev
```
Access at: http://localhost:5173

### Build for Production
```bash
npm run build
```
Output will be in the `dist/` folder

### Preview Production Build
```bash
npm run preview
```

## Environment Variables
No environment variables required - all data is currently mocked for demonstration purposes.

## Custom Domain Setup
After deployment, you can configure custom domains:
1. Go to deployment settings
2. Add custom domain (e.g., `dashboard.digihome.com`)
3. Follow DNS configuration instructions

## Features Showcase
- **Dark Theme** with DigiHome brand color (#cf97fc)
- **Responsive Design** optimized for desktop/tablet
- **Interactive Charts** with real-time feel
- **Search & Filters** functional across all pages
- **Mock Data** realistic property management scenarios

## Cost
- **Deployment:** 50 credits/month per deployment
- **Custom Domain:** Included

## Support
For deployment issues, contact Emergent support or check platform documentation.

## Notes
- This is a separate application from the mobile app
- All data is currently mocked for demonstration
- To connect to real backend, add API integration in future iterations
