YouTube link: https://youtu.be/CDFw9lACmdw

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
<img width="627" height="194" alt="image" src="https://github.com/user-attachments/assets/0436807d-6c41-4580-ab88-b4fe739e5380" />

4. Authentication
   
Registration: POST /api/auth/register validates the request, checks for an existing email and hashes the password Use bcrypt prior to storing the user. No passwords are ever stored or returned in plaintext.
Login: POST /api/auth/login checks the password against the bcrypt hashed password that is stored. Valid credentials result. Specifying the user ID and role in a JWT.

JWT Authentication: Protected requests are made using a Bearer token. The /api/auth/profile route has a middleware protecting it. that verifies the JWT with the application secret. When tokens are missing, invalid or expired they are rejected. Tokens will expire at the end of an hour.

5. Security Decisions
   
   <img width="501" height="387" alt="image" src="https://github.com/user-attachments/assets/1940914a-6aac-40e5-bfb5-76e37a9ed5c2" />

6. Input Validation and error handling 
The name, email and password and role are validated during the registration process. The required length and complexity should be adhered to in the password and the role should be client or freelancer. Login: validates the email and password fields. The invalid requests are rejected and returned without processing, and the duplicate email addresses return a conflict response.
Additionally, the server supports incorrect routes, invalid JSON, giant request bodies, and errors. Internal details like stack traces, file paths and configuration values are not available in an API to its clients. If authentication fails, controlled messages employ the same generic credential error for an unknown email address and incorrect password.

7. API Testing

   <img width="507" height="178" alt="image" src="https://github.com/user-attachments/assets/4411347a-0ffc-4d13-8bce-a9a5032958ce" />

This is a good example of successful and failed login and register requests, JWT protected profile access, validation errors, duplicate register processing, and undefined routes and actions. malformed-request handling

8. Conclusion
The Part 1 implementation sets the groundwork for an authentication system that is secure and properly integrated into HustleHub+. The backend is developed in Node.js and Express and utilizes bcrypt password hashing, JWT as an authentication system, input validation, HTTPS and protected routes and controlled error handling. Later, it can be expanded to support persistent MongoDB storage and extra platform capabilities.



   




