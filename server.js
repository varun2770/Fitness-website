// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const User = require('./User'); // Import our Mongoose model

const app = express();

// Middleware to allow React to talk to this server and to read JSON data
app.use(cors());
app.use(express.json());

// --- DATABASE CONNECTION ---
// Replace the string below with your actual MongoDB connection string
const mongoURI = 'mongodb://127.0.0.1:27017/my_auth_database'; 

mongoose.connect(mongoURI)
  .then(() => console.log('✅ Connected to MongoDB successfully!'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// --- ROUTE: REGISTER ---
app.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if the user already exists in the database
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists!' });
    }

    // 2. Hash the password for security
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Create a new user and save to database
    const newUser = new User({ email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: 'Registration successful!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// --- ROUTE: LOGIN ---
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Search the database for the user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User not found. Please register.' });
    }

    // 2. Compare the typed password with the hashed password in the DB
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid credentials!' });
    }

    // 3. Success!
    res.status(200).json({ message: 'Login successful!', email: user.email });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login' });
  }
});
// --- ROUTE: SAVE FITNESS PROFILE ---
app.post('/profile', async (req, res) => {
  try {
    const { email, age, weight, height, bmi } = req.body;

    // Search the database for the user's email, and update their file with the new stats
    const updatedUser = await User.findOneAndUpdate(
      { email: email }, 
      { age, weight, height, bmi }, 
      { new: true } 
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found. Cannot save profile.' });
    }

    res.status(200).json({ message: 'Fitness profile saved to database successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error saving profile' });
  }
});

app.post('/complete-exercise', async (req, res) => {
  try {
    const { email, exerciseName } = req.body;
    await User.findOneAndUpdate(
      { email: email },
      { $push: { exercisesDone: { name: exerciseName, date: new Date() } } }
    );
    res.status(200).json({ message: 'Progress stored in database!' });
  } catch (error) {
    res.status(500).json({ message: 'Error saving progress' });
  }
});
// --- ROUTE: GET USER PROGRESS ---
app.get('/user-progress/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) return res.status(404).json({ message: "User not found" });
    
    // Send back the exercise history and current BMI/Weight for the graph
    res.status(200).json({ 
      exercisesDone: user.exercisesDone,
      bmi: user.bmi,
      weight: user.weight 
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching progress" });
  }
});
// Start the server
app.listen(5000, () => {
  console.log('🚀 Server running on http://localhost:5000');
});