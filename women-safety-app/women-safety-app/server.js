const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const twilio = require('twilio'); // Import Twilio
const app = express();
const port = 3001;

// Enable CORS for all routes
app.use(cors());

// Set up multer storage to handle file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Twilio credentials from your Twilio dashboard
const accountSid = 'AC6caefe29936c4cd97b476a93ae9d95e7';
const authToken = '2ca7a3986779751c4dca5b34a5968343';
const client = twilio(accountSid, authToken);

// Your Twilio phone number
const twilioPhoneNumber = '+12088344122';

// Sample contacts list with phone numbers
const contacts = [
    { name: 'Father', number: '+919150603293' },
    { name: 'Mother', number: '+916369822386' },
    { name: 'Brother', number: '+91 8248686684' },
    // { name: 'Police', number: '+911' },
];

// Parse incoming JSON requests
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// POST endpoint to handle the SOS alert
app.post('/send-sos', upload.single('video'), async (req, res) => {
    const { location, message } = req.body;
    const videoFile = req.file;

    let successCount = 0;
    let errorMessages = [];

    // Send SMS to contacts
    for (const contact of contacts) {
        try {
            const response = await client.messages.create({
                body: `SOS Alert: ${message}. Location: ${location}`,
                from: twilioPhoneNumber, // Your Twilio phone number
                to: contact.number
            });

            console.log(`Message sent to ${contact.name}: ${response.sid}`);
            successCount++;
        } catch (error) {
            console.error(`Failed to send message to ${contact.name}:`, error.message);
            errorMessages.push(`Failed to send message to ${contact.name}: ${error.message}`);
        }
    }

    // Handle video file upload
    if (videoFile) {
        console.log('Received video:', videoFile.originalname);
        console.log('Location:', location);
        console.log('Message:', message);

        // Here, you can implement logic to store or process the video, such as saving it or sending it to contacts
    } else {
        console.log('No video file received.');
    }

    if (successCount === contacts.length) {
        res.json({ success: true, message: 'SOS alert sent successfully to all contacts!' });
    } else {
        res.json({ success: false, message: 'Some messages failed to send.', errors: errorMessages });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
