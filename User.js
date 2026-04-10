const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number },
  weight: { type: Number }, 
  height: { type: Number }, 
  bmi: { type: Number },
  activityLevel: { type: String },
  goal: { type: String },
  // This stores your 10 exercises and the date they were finished
  exercisesDone: [{ 
    name: String, 
    date: { type: Date, default: Date.now } 
  }]
});

module.exports = mongoose.model('User', userSchema);