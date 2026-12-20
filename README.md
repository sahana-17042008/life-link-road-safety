# LIFE-LINK – Emergency Response Coordination Dashboard

## Project Overview
LIFE-LINK is a web-based emergency response coordination dashboard developed as a prototype for the road safety hackathon.

It provides a centralized interface for an emergency operator to monitor reported road accident incidents and view demo ambulance and hospital information.

## Problem Statement
During road accidents, coordinating incident information and emergency response resources can be challenging. LIFE-LINK demonstrates how a centralized digital dashboard can help organize this information.

## Features
- Operator login and logout.
- View reported accident incidents.
- Monitor incident status.
- Update incident status and save changes to Supabase.
- View demo ambulance information and availability.
- View demo hospital information.
- Dashboard statistics for incidents, ambulances and hospitals.

## Technology Stack
- Frontend: React, TypeScript
- Build Tool: Vite
- Backend / Database: Supabase
- Authentication: Supabase Authentication
- Version Control: Git and GitHub

## Project Structure
- `src/App.tsx` – Main emergency dashboard.
- `src/Login.tsx` – Operator login interface.
- `src/lib/supabase.ts` – Supabase client configuration.
- `src/App.css` – Dashboard styling.
- `src/Login.css` – Login page styling.

## Setup Instructions

1. Clone the repository:

   ```bash
   git clone https://github.com/sahana-17042008/life-link-road-safety.git
   ```

2. Open the project folder:

   ```bash
   cd life-link-road-safety
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file in the project root:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL displayed in the terminal.

## Database
The prototype uses Supabase with the following tables:

- `incidents`
- `ambulances`
- `hospitals`

Demo records are used to demonstrate dashboard functionality.

## Scope and Limitations
This submission focuses on the Emergency Control Dashboard module.

- Ambulance and hospital information is fictional demo data.
- Ambulance assignment and response are not connected to real services.
- The prototype does not contact emergency services.
- It is not intended for real-world emergency or medical use.

## Future Enhancements
- Citizen accident reporting portal.
- Hospital coordination interface.
- Real-time location integration.
- Secure role-based access.
- AI-assisted incident prioritization.

## Team Project
Developed as part of the LIFE-LINK road safety hackathon project.

**Note:** This is a demonstration prototype, not a production emergency response system.