1.System Overview
HustleHub+ is an online client/freelancer matchmaking platform. The base of secure user registration and authentication is provided by the Part 1 backend. It is written in JavaScript with the Node.js and Express frameworks, and implements temporary in-memory storage for users (as required by the assessment). 

The users can sign up as clients or freelance and log in via a secure login system.
Intended users: Clients post jobs and freelancers browse and complete jobs. The client or freelancer roles are the only roles that can be registered in the request, and an unexpected privileged role like admin cannot be registered.

2. System Architecture
HustleHub+ is built using the MERN stack: MongoDB for persistence later in the development process,
ExpressJS, a server-side framework used for building APIs; React, a client-side framework used for building the interface; NodeJS, as the server-side runtime. Part 1 is concerned with the back-end, done in NodeJS/Express, and using temporary in-memory user storage.

<img width="722" height="441" alt="image" src="https://github.com/user-attachments/assets/269db68d-a4c8-4d5c-99e5-69782833513e" />
The outside-facing application layer is called the Express API. The authentication, validation and error handling takes place on the back-end boundary, and user data is retrieved via the model boundary.

3. Backend Structure 
File/Folder	Purpose
Controller/authController.js	Handles registration, login, password and JWT generation
Middleware/validators.js	Validates incoming registration and login data
Middles/authMiddleware.js	Verifies JWTs for protected routes
Models/User.js	Provides JWTs for protected routes
Routes/authRoutes.js	Defines authentication 
Server.js	Configures Express, HTTPS, middleware, routes and centralized error handling.  


