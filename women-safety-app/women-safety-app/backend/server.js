const express = require('express');
const cors = require('cors');
const multer = require('multer');
const app = express();
const port = 3001;

// Enable CORS for all routes
app.use(cors());

// Set up multer storage to handle file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Parse incoming JSON requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// POST endpoint to handle the SOS alert
app.post('/send-sos', upload.single('video'), (req, res) => {
    const { location, message } = req.body;
    const videoFile = req.file;

    if (videoFile) {
        console.log('Received video:', videoFile.originalname);
        console.log('Location:', location);
        console.log('Message:', message);

        // Here, you can implement logic to send the video and other data to emergency contacts
        res.json({ message: 'SOS Alert received successfully' });
    } else {
        res.status(400).json({ message: 'No video file received' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
