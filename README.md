### Project Management Tool – Full Stack Application

A comprehensive project management tool for construction and interior design companies to track projects, budgets, and expenses.

## Features

Project Management: Create, view, and delete projects

Budget Tracking: Track estimated budgets, total expenses, and remaining budgets

Expense Management: Add, edit, and delete expenses for each project

Real-time Calculations: Automatic updates of total expenses and remaining budgets

Search Functionality: Search projects by name, client name, or mobile number

Responsive Design: Mobile-first approach with optimal viewing on all devices

Pagination: Efficient navigation through large project lists (5 projects per page)

Date Tracking: Expected closing dates with remaining days countdown and color-coded status

Validation: Comprehensive input validation with user-friendly error messages

### Tech Stack

Frontend

Next.js 14 (React Framework)

React Hooks (useState, useEffect) for state management

CSS-in-JS with responsive design (mobile, tablet, desktop breakpoints)

Axios for API communication

Backend

Node.js with Express.js (v4.x)

PostgreSQL database (v12+)

RESTful API architecture

CORS enabled for cross-origin requests

### Project Structure

KEA_BUILDING_ASSIGNMENT/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # Database configuration
│   │   ├── controllers/
│   │   │   ├── projectController.js
│   │   │   └── expenseController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── projectRoutes.js
│   │   │   └── expenseRoutes.js
│   │   └── app.js                  # Express app setup
│   ├── .env                        # Environment variables
│   ├── package.json
│   └── server.js                    # Server entry point
│
└── frontend/
    ├── app/
    │   ├── components/
    │   │   ├── AddProjectModal.js   # Project creation modal
    │   │   ├── ExpenseForm.js        # Expense addition form
    │   │   └── ProjectCard.js        # Individual project display
    │   ├── services/
    │   │   └── api.js                # API configuration
    │   ├── globals.css                # Global styles
    │   ├── layout.js                  # Root layout
    │   └── page.js                    # Main dashboard page
    ├── public/                        # Static assets
    └── package.json

### Setup Instructions

Prerequisites

Node.js (v18 or higher)

PostgreSQL (v12 or higher)

npm or yarn package manager

Git (for cloning)

Backend Setup

1. Clone the repository
git clone <your-repository-url>
cd KEA_BUILDING_ASSIGNMENT

2. Navigate to backend directory
cd backend

3. Install dependencies
npm install

4. Configure environment variables

Create a .env file in the backend root:

# Server Configuration
PORT=5000
DATABASE_URL=development

# Client URL (for CORS)
CLIENT_URL=http://localhost:3000

5. Create PostgreSQL database
CREATE DATABASE KEABuildingDB;

6. Start the backend server
# Development mode with auto-reload
npm run dev

# OR production mode
npm start

The server will run on http://localhost:5000

### Frontend Setup

1. Open a new terminal and navigate to frontend directory

cd frontend

2. Install dependencies
npm install

3. Configure API endpoint
Update app/services/api.js:

import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api', // Update if your backend runs on different port
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;

4. Start the frontend development server

npm run dev

The application will run on http://localhost:3000

### Database Schema

Table: projects

CREATE TABLE IF NOT EXISTS public.projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    estimated_budget NUMERIC(12,2) NOT NULL,
    mobile_number VARCHAR(13),
    expected_closing_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT projects_estimated_budget_check CHECK (estimated_budget >= 0)
);

Table: expenses

CREATE TABLE IF NOT EXISTS public.expenses (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    description TEXT NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT expenses_project_id_fkey FOREIGN KEY (project_id)
        REFERENCES public.projects (id) ON DELETE CASCADE,
    CONSTRAINT expenses_amount_check CHECK (amount > 0),
    CONSTRAINT expenses_category_check 
        CHECK (category IN ('material', 'labor', 'other'))
);

CREATE INDEX idx_expenses_project_id ON expenses(project_id);
CREATE INDEX idx_expenses_category ON expenses(category);

### API Endpoints:

Projects:

| Method | Endpoint            | Description        |
| ------ | ------------------- | ------------------ |
| GET    | `/api/projects`     | Get all projects   |
| GET    | `/api/projects/:id` | Get single project |
| POST   | `/api/projects`     | Create project     |
| PUT    | `/api/projects/:id` | Update project     |
| DELETE | `/api/projects/:id` | Delete project     |

Expenses:

| Method | Endpoint                           | Description          |
| ------ | ---------------------------------- | -------------------- |
| GET    | `/api/expenses/project/:projectId` | Get project expenses |
| POST   | `/api/expenses`                    | Add expense          |
| PUT    | `/api/expenses/:id`                | Update expense       |
| DELETE | `/api/expenses/:id`                | Delete expense       |

###  Assumptions Made

Mobile Number Format: UAE mobile numbers start with '5' and are exactly 9 digits (stored with +971 prefix)

Currency: All monetary values are in AED (UAE Dirham)

Budget Values: Estimated budgets must be ≥ 0 (non-negative)

Expense Amounts: Must be > 0 (positive numbers only)

Categories: Limited to three expense categories (material, labor, other)

Client Names: Only contain letters, spaces, and dots (validated on frontend)

Date Validation: Expected closing dates cannot be in the past (validated)

Authentication: Not required (internal tool assumption)

Single User: No multi-user considerations needed

Cascade Delete: Deleting a project automatically deletes all its expenses

### What I Would Improve with More Time

1. Authentication & Authorization
Implement JWT-based authentication

Add role-based access control (Admin, Manager, Viewer)

User-specific project views and permissions

2. Advanced Features
Dashboard Analytics: Charts and graphs for budget overview

Export Functionality: Export projects/expenses to CSV/Excel/PDF

Bulk Operations: Bulk add/delete expenses

File Attachments: Upload receipts and documents for expenses

Activity Log: Track all changes with audit trail

3. Performance Optimizations
Implement Redis caching for frequently accessed data

Add database query optimization with proper indexes

Implement virtual scrolling for large expense lists

Lazy loading for images and components

4. UI/UX Enhancements
Dark Mode: Toggle between light and dark themes

Drag-and-Drop: Reorder expenses and projects

Keyboard Shortcuts: For power users (Ctrl+N for new project)

Progress Bars: Visual representation of budget usage

5. Reporting & Notifications
Email Notifications: Alert when budget exceeds threshold

Automated Reports: Weekly/monthly PDF reports

Budget Alerts: Warning when approaching budget limits

Deadline Reminders: Email reminders for upcoming closing dates

6. Additional Features
Multi-currency Support: Handle different currencies

Tax Calculations: Automatic VAT/GST calculations

Contractor Management: Track multiple contractors per project

Project Milestones: Break projects into phases with separate budgets

7. Code Quality
TypeScript: Migrate from JavaScript to TypeScript