# **API de Gestion des Utilisateurs**

This CRUD API (Create, Read, Update, Delete) allows you to manage users. It is build with Node.js, Express et MariaDB.

## **Prerequisites**

- Node.js (version 14 ou supérieure)

- MariaDB / MySQL

- npm

### **Installation**
1) Clone the Repository

```bash
git clone <url-of-the-repository>
cd mini-api
```

2) Install dependencies :

```bash
npm install
```

3) Configure the database:

```bash
sudo mysql -u your_db_username -p < users.sql
```

4) Configure the environment variables:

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

You can test all the endpoints there.

#### **Endpoint**

#### **Create an user**

- **URL**: ```POST /users```
- **Body** (Json):

```json
{
  "first_name": "Jean",
  "name": "Dupont",
  "mail": "jean.dupont@email.com",
  "password": "monMotDePasse123",
  "birth_date": "1990-01-15"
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
      "first_name": "Jean",
      "name": "Dupont",
      "mail": "jean.dupont@email.com",
      "birth_date": "1990-01-15",
      "created_at": "2024-01-01T10:00:00.000Z",
      "updated_at": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

#### **Retrieve a user by their ID**

- **URL**: ```GET /users/:id```
- **Setting**: ```id``` (integer)
- **Answer**:
    - ```200```: user found.
    - ```404```: user not found.

#### **Update an user**

- **URL**: ```PUT /users/:id```
- **Setting**: ```id``` (integer)
- **Body** (JSON): 
Fields to be updated (partial fields accepted).

```json
{
  "first_name": "Jean-Michel"
}
```
- **Answer**
    - ```200```: User updated.
    - ```404```: User not found.

#### **Delete an user**

- **URL**: ```DELETE /users/:id```
- **Setting**: ```id``` (integer)
- **Answer**:
    - ```200```: User deleted.
    - ```404```: User not found.

#### **Structure du Projet**

```text
mini-api/
├── .env.example    # Environment variables (to be created)
├── app.js          # Express application and route configuration
├── init.sql        # SQL Code to execute
├── jsdoc.json      # JSDoc documentation configuration
├── package.json    # Dependencies and scripts
├── README.md       # Documentation file
└── server.js       # Server entry point
```