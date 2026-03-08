const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Регистрация
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Валидация
        if (!username || !email || !password) {
            return res.status(400).json({ 
                error: 'Все поля обязательны для заполнения' 
            });
        }

        // Проверка уникальности username
        const existingUser = await db.findUserByUsername(username);
        if (existingUser) {
            return res.status(400).json({ 
                error: 'Пользователь с таким именем уже существует' 
            });
        }

        // Проверка уникальности email
        const existingEmail = await db.findUserByEmail(email);
        if (existingEmail) {
            return res.status(400).json({ 
                error: 'Пользователь с таким email уже существует' 
            });
        }

        // Создание пользователя
        const user = await db.createUser(username, email, password);
        
        res.status(201).json({
            message: 'Регистрация успешна',
            userId: user.id,
            username: user.username
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// Авторизация
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Валидация
        if (!username || !password) {
            return res.status(400).json({ 
                error: 'Имя пользователя и пароль обязательны' 
            });
        }

        // Поиск пользователя
        const user = await db.findUserByUsername(username);
        if (!user) {
            return res.status(401).json({ 
                error: 'Неверное имя пользователя или пароль' 
            });
        }

        // Проверка пароля
        const isValidPassword = await db.validatePassword(user, password);
        if (!isValidPassword) {
            return res.status(401).json({ 
                error: 'Неверное имя пользователя или пароль' 
            });
        }

        res.json({
            message: 'Авторизация успешна',
            userId: user.id,
            username: user.username
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});