const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Models
const Admin = require('./models/Admin');
const Student = require('./models/Student');
const Task = require('./models/Task');
const auth = require('./middleware/auth');

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

// --- Seed Admin ---
const seedAdmin = async () => {
  try {
    const adminExists = await Admin.findOne({ username: 'admin' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      await Admin.create({ username: 'admin', password: hashedPassword });
      console.log('Default admin seeded: admin / password123');
    }
  } catch (err) {
    console.error('Error seeding admin', err);
  }
};
seedAdmin();

// --- Routes ---

// @route   POST /api/auth/login
// @desc    Authenticate admin & get token
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  console.log('--- LOGIN ATTEMPT ---');
  console.log('username:', username);
  try {
    const admin = await Admin.findOne({ username });
    console.log('admin found:', admin ? 'YES' : 'NO');
    if (!admin) return res.status(400).json({ msg: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, admin.password);
    console.log('password match:', isMatch);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { admin: { id: admin._id } };
    console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
    
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '10h' });
    console.log('Token generated:', !!token);
    return res.json({ token, username: admin.username });
  } catch (err) {
    console.error('LOGIN ERROR FULL:', err);
    return res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset admin password using reset key from .env (backup method)
app.post('/api/auth/reset-password', async (req, res) => {
  const { username, newPassword, resetKey } = req.body;
  try {
    if (!process.env.RESET_KEY || resetKey !== process.env.RESET_KEY) {
      return res.status(403).json({ msg: 'Invalid reset key. Access denied.' });
    }
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(404).json({ msg: 'Admin not found.' });
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ msg: 'New password must be at least 6 characters.' });
    }
    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    await admin.save();
    res.json({ msg: 'Password reset successful! Please login with your new password.' });
  } catch (err) {
    console.error('Reset Error:', err);
    res.status(500).json({ msg: 'Server error during password reset.' });
  }
});

// @route   POST /api/auth/security-setup
// @desc    Admin sets their security question & answer (must be logged in)
app.post('/api/auth/security-setup', auth, async (req, res) => {
  const { securityQuestion, securityAnswer } = req.body;
  try {
    if (!securityQuestion || !securityAnswer) {
      return res.status(400).json({ msg: 'Question and answer are required.' });
    }
    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ msg: 'Admin not found.' });

    const salt = await bcrypt.genSalt(10);
    admin.securityQuestion = securityQuestion;
    admin.securityAnswer = await bcrypt.hash(securityAnswer.trim().toLowerCase(), salt);
    await admin.save();
    res.json({ msg: 'Security question set successfully!' });
  } catch (err) {
    console.error('Security setup error:', err);
    res.status(500).json({ msg: 'Server error.' });
  }
});

// @route   GET /api/auth/security-question/:username
// @desc    Get the security question for a given username (public — no auth)
app.get('/api/auth/security-question/:username', async (req, res) => {
  try {
    const admin = await Admin.findOne({ username: req.params.username });
    if (!admin) return res.status(404).json({ msg: 'No admin found with that username.' });
    if (!admin.securityQuestion) {
      return res.status(404).json({ msg: 'No security question set for this account. Please use the Reset Key method.' });
    }
    res.json({ securityQuestion: admin.securityQuestion });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error.' });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Verify security answer and reset password (no auth needed)
app.post('/api/auth/forgot-password', async (req, res) => {
  const { username, securityAnswer, newPassword } = req.body;
  try {
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(404).json({ msg: 'No admin found with that username.' });
    if (!admin.securityAnswer) {
      return res.status(400).json({ msg: 'No security question set. Please use Reset Key method.' });
    }
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ msg: 'New password must be at least 6 characters.' });
    }

    const isMatch = await bcrypt.compare(securityAnswer.trim().toLowerCase(), admin.securityAnswer);
    if (!isMatch) return res.status(400).json({ msg: 'Incorrect security answer. Try again.' });

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    await admin.save();
    res.json({ msg: 'Password reset successfully! You can now login.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ msg: 'Server error.' });
  }
});

// @route   GET /api/auth/security-status
// @desc    Check if security question is set for logged-in admin
app.get('/api/auth/security-status', auth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ msg: 'Not found.' });
    res.json({
      hasSecurityQuestion: !!admin.securityQuestion,
      securityQuestion: admin.securityQuestion || null
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error.' });
  }
});

// @route   GET /api/students
// @desc    Get all students
app.get('/api/students', auth, async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/students
// @desc    Add new student
app.post('/api/students', auth, async (req, res) => {
  const { name, className, rollNumber } = req.body;
  try {
    const newStudent = new Student({ name, className, rollNumber });
    const student = await newStudent.save();
    res.json(student);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/students/:id
// @desc    Update student
app.put('/api/students/:id', auth, async (req, res) => {
  const { name, className, rollNumber } = req.body;
  try {
    let student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ msg: 'Student not found' });

    student = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: { name, className, rollNumber } },
      { new: true }
    );
    res.json(student);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE /api/students/:id
// @desc    Delete student
app.delete('/api/students/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ msg: 'Student not found' });
    await student.deleteOne();
    // Re-assign or delete tasks assigned to this student
    await Task.deleteMany({ assignedTo: req.params.id }); 
    res.json({ msg: 'Student removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/tasks
// @desc    Get all tasks
app.get('/api/tasks', auth, async (req, res) => {
  try {
    const tasks = await Task.find().populate('assignedTo', ['name', 'className']).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/tasks
// @desc    Assign task to student
app.post('/api/tasks', auth, async (req, res) => {
  const { title, description, assignedTo } = req.body;
  try {
    const newTask = new Task({ title, description, assignedTo });
    const task = await newTask.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/tasks/:id/status
// @desc    Update task status
app.put('/api/tasks/:id/status', auth, async (req, res) => {
  const { status } = req.body; // 'Pending' or 'Completed'
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: 'Task not found' });

    task.status = status;
    await task.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
