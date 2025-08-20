console.log('Server test starting');
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/api/test', (req, res) => {
    console.log('Test endpoint called');
    res.json({ message: 'Test server is working' });
});

app.listen(PORT, () => {
    console.log(`Test server running on port ${PORT}`);
});
