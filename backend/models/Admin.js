const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  securityQuestion: {
    type: String,
    default: null   // e.g. "What is your mother's maiden name?"
  },
  securityAnswer: {
    type: String,
    default: null   // stored as bcrypt hash
  }
});

module.exports = mongoose.model('Admin', AdminSchema);
