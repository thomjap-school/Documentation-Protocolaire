# **User Management API**

This CRUD API (Create, Read, Update, Delete) allows you to manage users. It is built with Node.js, Express, and MariaDB.

## **Prerequisites**

- Node.js (version 14 or higher)

- MariaDB / MySQL

- npm

### **Installation**

1) Clone the Repository:

```bash
git clone <url-of-the-repository>
cd mini-api
```

2) Install dependencies:

```bash
npm install
```

3) Configure the Database:

First, create the database and tables by running the following SQL script:

```bash
sudo mysql -u your_db_username -p < init.sql
```

Alternatively, you can log into MySQL and run the script manually:

```bash
sudo mysql -u your_db_username -p
```

Then, in the MySQL shell:

```sql
SOURCE init.sql;
```

4) Configure the environment variables:

Create a .env file from the provided .env.example and update the values:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_db_username
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
```

5) Start the api

```
npm start
```

#### The API will be accessible at http://localhost:3000.

### **API Documentation**

The interactive API documentation is available via Swagger at the following address: http://localhost:3000/api-docs.

You can test all endpoints directly from the Swagger interface.

#### **Endpoint**

#### **Create a User**

- **URL**: ```POST /users```
- **Request Body** (Json):

```json
{
  "first_name": "Jean",             // First name
  "name": "Dupont",                 // Name
  "mail": "jean.dupont@email.com",  // unique mail
  "password": "monMotDePasse123",   // Passworld will be automatiquely hide
  "birth_date": "1990-01-15"        // Format YYYY-MM--DD
}
```

- **Answer** :
    - ```201``` User created successfully.
    - ```400``` Invalid data.
    - ```404``` Email already in use.

#### **List all users**

- **URL**: ```GET /users```
- **Answer**:

```json
{
  "count": 1,
  "users": [
    {
      "id": 1,
      "first_name": "Jean",                     // First name
      "name": "Dupont",                         // Name
      "mail": "jean.dupont@email.com",          // mail
      "birth_date": "1990-01-15",               // Format YYYY-MM--DD
      "created_at": "2024-01-01T10:00:00.000Z", // Created date/time
      "updated_at": "2024-01-01T10:00:00.000Z"  // last update date/time
    }
  ]
}
```

#### **Retrieve a User by ID**

- **URL**: ```GET /users/:id```
- **Setting**: ```id``` (integer)
- **Answer**:
    - ```200```: User found.
    - ```404```: User not found.

#### **Update a User**

- **URL**: ```PUT /users/:id```
- **Setting**: ```id``` (integer)
- **Body** (JSON): 
Fields to be updated (partial fields accepted).

```json
{
  "first_name": "Jean-Michel"  // the name you want to change
}
```
- **Answer**
    - ```200```: User updated.
    - ```404```: User not found.

#### **Delete a User**

- **URL**: ```DELETE /users/:id```
- **Setting**: ```id``` (integer)
- **Answer**:
    - ```200```: User deleted.
    - ```404```: User not found.

#### **Project Structure**

```text
mini-api/
├── .env.example    # Environment variables (to be created)
├── README.md       # Documentation file
├── app.js          # Express application and route configuration
├── jsdoc.json      # JSDoc documentation configuration
├── package.json    # Dependencies and scripts
├── server.js       # Server entry point
└── init.sql        # SQL Code to execute
```

#### **Available Scripts**

- ```npm start```: Starts the API in production mode.
- ```npm run dev```: Starts the API in development mode (with nodemon).
- ```npm run docs```: Generates JSDoc documentation.

#### **Security**

- Passwords are hashed with bcrypt.
- Input data validation.
- Error handling with appropriate HTTP codes.

#### **Authors**

- Guernier Thomas

#### **Notes**

- Ensure that MariaDB is running before starting the API.

#### **Support**

- If you have any questions, please refer to the [Swagger](http://localhost:3000/api-docs/) documentation.