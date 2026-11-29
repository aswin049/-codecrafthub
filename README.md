# CodeCraftHub - Learning Management System

A simple REST API for managing personal learning goals and tracking course progress, developed using Generative AI as part of the IBM final project.

## Features

- Create, view, update and delete courses
- Track course completion status
- Store course data in a JSON file
- Automatic course ID and timestamp generation
- Input validation and error handling
- Course statistics endpoint
- CORS support for frontend integration

## Technologies Used

- Node.js
- Express.js
- JavaScript
- JSON file storage
- CORS
- Generative AI

## Installation

1. Clone the repository.
2. Navigate to the project directory.
3. Install dependencies:

   npm install

4. Start the application:

   npm start

The server runs at http://localhost:5000.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/courses | Retrieve all courses |
| GET | /api/courses/:id | Retrieve a specific course |
| POST | /api/courses | Create a course |
| PUT | /api/courses/:id | Update a course |
| DELETE | /api/courses/:id | Delete a course |
| GET | /api/courses/stats | Retrieve course statistics |

## Course Status

- Not Started
- In Progress
- Completed

## Data Storage

Course data is stored locally in courses.json, which is automatically created when the application starts.

## Testing

The following functionality has been successfully tested:

- All CRUD operations
- JSON file storage
- Missing required fields
- Invalid course status
- Course not found
- Statistics endpoint with an empty course list

## Author

Aswindev S B

Developed as part of the IBM Generative AI final project.