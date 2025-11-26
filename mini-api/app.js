// Load environment variables from .env file
require('dotenv').config();
const express = require('express');
const mariadb = require('mariadb');
const bcrypt = require('bcryptjs');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Solution for BigInt JSON serialization
BigInt.prototype.toJSON = function() {
  return this.toString();
};

// Express App
const app = express();
app.use(express.json());

// Database Pooling
const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER, 
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5,
  supportBigNumbers: true,
  bigNumberStrings: true
});

// Swagger Config
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'User CRUD API',
      version: '1.0.0',
      description: 'API pour la gestion des utilisateurs'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Serveur de développement'
      }
    ]
  },
  apis: ['./app.js']
};

// Setup Swagger UI
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Utility function to query the database
const db = {
  async query(sql, params) {
    let conn;
    try {
      conn = await pool.getConnection();
      const result = await conn.query(sql, params);
      return result;
    } finally {
      if (conn) conn.release();
    }
  }
};

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - first_name
 *         - name
 *         - mail
 *         - password
 *         - birth_date
 *       properties:
 *         id:
 *           type: integer
 *           description: ID auto-généré
 *         first_name:
 *           type: string
 *           description: Prénom
 *         name:
 *           type: string
 *           description: Nom
 *         mail:
 *           type: string
 *           description: Email
 *         password:
 *           type: string
 *           description: Mot de passe hashé
 *         birth_date:
 *           type: string
 *           format: date
 *         created_at:
 *           type: string
 *           format: timestamp
 *         updated_at:
 *           type: string
 *           format: timestamp
 *     UserInput:
 *       type: object
 *       required:
 *         - first_name
 *         - name
 *         - mail
 *         - password
 *         - birth_date
 *       properties:
 *         first_name:
 *           type: string
 *           example: "Jean"
 *         name:
 *           type: string
 *           example: "Dupont"
 *         mail:
 *           type: string
 *           example: "jean.dupont@email.com"
 *         password:
 *           type: string
 *           example: "monMotDePasse123"
 *         birth_date:
 *           type: string
 *           format: date
 *           example: "1990-01-15"
 */

// Middleware of validation for user creation
const validateUser = (req, res, next) => {
  const { first_name, name, mail, password, birth_date } = req.body;

  // return 400 if any required field is missing
  if (!first_name || !name || !mail || !password || !birth_date) {
    return res.status(400).json({
      error: 'Erreur (400) Tous les champs sont obligatoires'
    });
  }

  // Easy email format check
  if (!mail.includes('@')) {
    return res.status(400).json({
      error: 'Format email invalide'
    });
  }

  next();
};

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Créer un nouvel utilisateur
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user_id:
 *                   type: integer
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Email déjà utilisé
 */
// Create a new user with all required fields
app.post('/users', validateUser, async (req, res) => {
  try {
    const { first_name, name, mail, password, birth_date } = req.body;

    // return 409 if email is already used
    const existingUsers = await db.query('SELECT id FROM users WHERE mail = ?', [mail]);
    if (existingUsers.length > 0) {
      return res.status(409).json({
        error: 'Erreur (409) Email déjà utilisé'
      });
    }

    // Hide the password before storing it
    const hashedPassword = await bcrypt.hash(password, 10);

    // Inserter the new user into the database
    const result = await db.query(
      'INSERT INTO users (first_name, name, mail, password, birth_date) VALUES (?, ?, ?, ?, ?)',
      [first_name, name, mail, hashedPassword, birth_date]
    );

    // respond with success message and new user ID
    res.status(201).json({
      message: 'Un nouvel utilisateur a été créée avec succès',
      user_id: result.insertId
    });

    // return an error 500 in case of creation problem
  } catch (error) {
    console.error('Erreur création utilisateur:', error);
    res.status(500).json({
      error: 'Erreur (500) interne du serveur (problème de création)'
    });
  }
});

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Récupérer tous les utilisateurs
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *                 users:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 */
// Get all users with all info except password
app.get('/users', async (req, res) => {
  try {
    const users = await db.query(
      'SELECT id, first_name, name, mail, birth_date, created_at, updated_at FROM users'
    );

    // respond with the list of users and the count
    res.json({
      count: users.length,
      users: users
    });

    // return an error 500 in case of retrieval problem
  } catch (error) {
    console.error('Erreur récupération utilisateurs:', error);
    res.status(500).json({
      error: 'Erreur (500) interne du serveur (problème de récupération)'
    });
  }
});

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Récupérer un utilisateur par son ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'utilisateur
 *     responses:
 *       200:
 *         description: Utilisateur trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: Utilisateur non trouvé
 */
app.get('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const users = await db.query(
      'SELECT id, first_name, name, mail, birth_date, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );

    // if no user found with that ID
    if (users.length === 0) {
      return res.status(404).json({
        error: 'Erreur (404) Utilisateur non trouvé'
      });
    }
    
    res.json(users[0]);

    // return an error 500 in case of retrieval problem
  } catch (error) {
    console.error('Erreur récupération utilisateur:', error);
    res.status(500).json({
      error: 'Erreur (500) interne du serveur (problème de récupération)'
    });
  }
});

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Mettre à jour un utilisateur
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               first_name:
 *                 type: string
 *               name:
 *                 type: string
 *               mail:
 *                 type: string
 *               password:
 *                 type: string
 *               birth_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Utilisateur mis à jour
 *       404:
 *         description: Utilisateur non trouvé
 */
// Update user by ID
app.put('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { first_name, name, mail, password, birth_date } = req.body;
    
    // check if the user exists and return 404 if not
    const existingUsers = await db.query('SELECT id FROM users WHERE id = ?', [userId]);
    if (existingUsers.length === 0) {
      return res.status(404).json({
        error: 'Erreur (404) Utilisateur non trouvé'
      });
    }
    
    // make the update query dynamically based on provided fields
    let updates = [];
    let values = [];

    // change the first name if provided
    if (first_name) {
      updates.push('first_name = ?');
      values.push(first_name);
    }
    // change the name if provided
    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    // change the mail if provided
    if (mail) {
      updates.push('mail = ?');
      values.push(mail);
    }
    // change the password if provided
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updates.push('password = ?');
      values.push(hashedPassword);
    }
    // change the birth date if provided
    if (birth_date) {
      updates.push('birth_date = ?');
      values.push(birth_date);
    }

    // if no updates were provided
    if (updates.length === 0) {
      return res.status(400).json({
        error: 'Erreur (400) Aucune donnée à mettre à jour'
      });
    }

    // add the userId to the values array
    values.push(userId);
    await db.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // return success message
    res.json({
      message: 'Utilisateur mis à jour avec succès'
    });

    // return an error 500 in case of update problem
  } catch (error) {
    console.error('Erreur mise à jour utilisateur:', error);
    res.status(500).json({
      error: 'Erreur (500) interne du serveur (problème de mise à jour)'
    });
  }
});

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Supprimer un utilisateur
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'utilisateur
 *     responses:
 *       200:
 *         description: Utilisateur supprimé
 *       404:
 *         description: Utilisateur non trouvé
 */
// Delete user by ID
app.delete('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    // check if the user exists and return 404 if not
    const existingUsers = await db.query('SELECT id FROM users WHERE id = ?', [userId]);
    if (existingUsers.length === 0) {
      return res.status(404).json({
        error: 'Erreur (404) Utilisateur non trouvé'
      });
    }

    // wait for the deletion query to complete
    await db.query('DELETE FROM users WHERE id = ?', [userId]);

    // return success message
    res.json({
      message: 'Utilisateur supprimé avec succès'
    });

    // return error 500 in case of deletion problem   
  } catch (error) {
    console.error('Erreur suppression utilisateur:', error);
    res.status(500).json({
      error: 'Erreur (500) interne du serveur (problème de suppression)'
    });
  }
});

// Export the app for use in server.js
module.exports = app;