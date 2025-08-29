# Blog List API

This project is a fully functional RESTful API for a blog list application, built as part of the University of Helsinki's Full-Stack Open course (Part 4). The API allows users to manage user accounts, authenticate via JWT, and perform CRUD operations on blog posts.

This backend application is built with a focus on modern development practices, including a modular structure, comprehensive automated testing, and secure authentication mechanisms.

## Features

-   **User Management**: Secure user registration and login.
-   **Password Hashing**: Passwords are never stored in plaintext, using `bcrypt` for robust hashing.
-   **Token-Based Authentication**: Protected endpoints using JSON Web Tokens (JWT) to ensure only authenticated users can perform sensitive actions.
-   **CRUD Operations**: Full create, read, update, and delete functionality for blog posts.
-   **Data Relationships**: Users are associated with the blogs they create.
-   **Robust Validation**: Data integrity is ensured through Mongoose validation and custom middleware.
-   **Comprehensive Testing**: Includes unit tests for helper functions and integration tests for the entire API, ensuring reliability and maintainability.

## Tech Stack

-   **Backend**: Node.js, Express.js
-   **Database**: MongoDB with Mongoose ODM
-   **Authentication**: JSON Web Tokens (JWT), bcrypt
-   **Testing**: Node.js Native Test Runner, Supertest
-   **Environment**: Dotenv for environment variable management

## API Endpoints

| Method | Endpoint             | Description                                          | Authentication |
| :----- | :------------------- | :--------------------------------------------------- | :------------- |
| `POST` | `/api/users`         | Create a new user.                                   | None           |
| `GET`  | `/api/users`         | Get a list of all users and their blogs.             | None           |
| `POST` | `/api/login`         | Log in a user and receive an authentication token.   | None           |
| `GET`  | `/api/blogs`         | Get a list of all blogs.                             | None           |
| `POST` | `/api/blogs`         | Create a new blog post.                              | **Required**   |
| `DELETE`| `/api/blogs/:id`    | Delete a specific blog post.                         | **Required**   |
| `PUT`  | `/api/blogs/:id`     | Update a specific blog post (e.g., likes).           | None           |

---

## Getting Started: Local Setup and Usage

To get a local copy up and running, follow these simple steps.

### Prerequisites

-   Node.js (v18 or newer recommended)
-   npm (comes with Node.js)
-   MongoDB (A local instance or a cloud-based service like MongoDB Atlas)

### Installation & Setup

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/linz-shen/bloglist-backend.git
    cd bloglist-backend
    ```

2.  **Install NPM packages:**

    This command will install all the necessary dependencies listed in `package.json`.
    ```bash
    npm install
    ```

3.  **Create and configure your environment variables:**

    Create a `.env` file in the root directory of the project. Then, add the following variables, replacing the placeholder values with your own credentials and secrets.

    ```
    # MongoDB connection strings for development and testing databases
    MONGODB_URI=mongodb+srv://<user>:<password>@<cluster-url>/bloglist?retryWrites=true&w=majority
    TEST_MONGODB_URI=mongodb+srv://<user>:<password>@<cluster-url>/bloglist-test?retryWrites=true&w=majority

    # Port for the application to run on
    PORT=3003

    # A strong, random secret key for signing JSON Web Tokens
    SECRET=a_very_strong_and_long_random_secret_key_should_be_here
    ```

### Running the Application

-   **Development Mode:**
    To start the server with `nodemon`, which automatically restarts on file changes:
    ```bash
    npm run dev
    ```
    The server will be running at `http://localhost:3003`.

-   **Production Mode:**
    To start the server for production:
    ```bash
    npm run start
    ```

### Running Tests

To execute the automated test suite for the API:

```bash
npm test

