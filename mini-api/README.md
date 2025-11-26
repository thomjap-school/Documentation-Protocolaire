# Mini-API Folder

In this folder you will find the api where you can make your own users managements.

## How to start

After cloning the repository you can:
To clone the repository check do:
```bash
cd ~/group-1068358 (repository name)
nano README.md
```
### Start Working

- [ ] Go the the folder
- [ ] Install npm

```bash
cd mini-api
npm install -y
```

### Change the .env.example

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_db_username
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
```

### Start the project

```bash
npm start
```

# Utilisation de Swagger

### Swagger Request
- **Créer** un utilisateur — `POST /users`
  • Vérifie que l'email n'est pas déjà utilisé.
  • Renvoie 409 Conflict "Email Already in used" si email déjà pris.

- **Lire** tous les utilisateurs — `GET /users`

- **Lire** un utilisateur par ID — `GET /users/:id`

- **Mettre à jour** un utilisateur — `PUT /users/:id`

- **Supprimer** un utilisateur — `DELETE /users/:id`


- [ ] Whole [Docs](http://localhost:3000/api-docs/) + every possible test. The link will work if you start the project
