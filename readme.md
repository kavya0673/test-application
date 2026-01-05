# Vulnerable Web Application for Security Testing

This application is intentionally designed with multiple security vulnerabilities for educational purposes. It can be used by red team members and security researchers to practice code review and penetration testing techniques.

## Vulnerabilities Included

1. **SQL Injection** - In the `/users` endpoint, user input is directly concatenated into SQL queries without proper sanitization.

2. **Command Injection** - In the `/ping` endpoint, user input is passed directly to system commands without validation.

3. **Path Traversal** - In the `/files` endpoint, user input controls file paths without proper validation, allowing access to files outside the intended directory.

4. **Cross-Site Scripting (XSS)** - Both reflected (in `/search` endpoint) and stored (in `/comment` endpoint) XSS vulnerabilities are present due to insufficient input sanitization.

5. **Insecure Direct Object Reference** - The `/profile/:id` endpoint allows access to any user's profile by changing the ID parameter, without proper authorization checks.

6. **Hardcoded Credentials** - API keys and other sensitive information are hardcoded in the source code (`/api/protected` endpoint).

7. **Missing Security Headers** - The application does not implement proper security headers like CSP, HSTS, etc.

8. **Improper Error Handling** - The `/error` endpoint exposes internal system details in error messages.

9. **Missing CSRF Protection** - No CSRF tokens are implemented for state-changing operations.

10. **Missing Rate Limiting** - No protection against brute force or DoS attacks.

## Setup Instructions

1. Install dependencies: `npm install`
2. Start the application: `npm start`
3. The application will be available at `http://localhost:3000`

## Educational Purpose

This application should only be used in controlled environments for educational purposes. Never deploy this application in a production environment as it is extremely insecure.

## Contributing

If you'd like to add more vulnerabilities for educational purposes, feel free to submit a pull request.