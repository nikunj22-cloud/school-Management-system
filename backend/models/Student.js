const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  className: {
    type: String,
    required: true
  },
  rollNumber: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
