const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const LASTFM_API_KEY = '54fc8d9c4fc88e4ad7673c252e0e857f';
const DEFAULT_USER = 'krll00';

const users = new Map();

// Сохранить пользователя
app.post('/api/setuser', (req, res) => {
    const { wechatId, lastfmUser } = req.body;
    users.set(wechatId, lastfmUser);
    res.json({ success: true, user: lastfmUser });
});

// Получить пользователя
app.get('/api/getuser', (req, res) => {
    const wechatId = req.query.wechatId;
    const username = users.get(wechatId) || DEFAULT_USER;
    res.json({ username });
});

// Получить последние треки
app.get('/api/recent', async (req, res) => {
    const wechatId = req.query.wechatId;
    const lastfmUser = users.get(wechatId) || DEFAULT_USER;
    
    try {
        const response = await axios.get(
            `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${lastfmUser}&api_key=${LASTFM_API_KEY}&format=json&limit=5`
        );
        
        const tracks = response.data.recenttracks.track.map(t => ({
            name: t.name,
            artist: t.artist['#text'],
            nowplaying: t['@attr']?.nowplaying === 'true'
        }));
        
        res.json({ tracks });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch from Last.fm' });
    }
});

// Получить информацию о пользователе
app.get('/api/userinfo', async (req, res) => {
    const wechatId = req.query.wechatId;
    const lastfmUser = users.get(wechatId) || DEFAULT_USER;
    
    try {
        const response = await axios.get(
            `https://ws.audioscrobbler.com/2.0/?method=user.getinfo&user=${lastfmUser}&api_key=${LASTFM_API_KEY}&format=json`
        );
        res.json(response.data.user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user info' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
