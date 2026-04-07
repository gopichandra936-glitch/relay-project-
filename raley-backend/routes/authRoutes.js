const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');
const bcrypt = require('bcrypt');

// Admin credentials defined by user requirements
const ADMIN_EMAIL = 'gopichandra936@gmail.com';
const ADMIN_PASSWORD = 'Gopi123456789@';

// 1. User/Driver Signup
router.post('/signup', async (req, res) => {
  const { email, password, role, name, phone } = req.body;
  
  if (!email || !password || !role) {
    return res.status(400).json({ error: 'Email, password, and role are required' });
  }

  try {
    // Hash password before saving
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Insert into Supabase
    const { data: newUser, error } = await supabase
      .from('users')
      .insert([{ email, password_hash, role, name, phone }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ message: 'User registered successfully', user: newUser });
  } catch (err) {
    console.error('Signup Error:', err);
    res.status(500).json({ error: 'Failed to create user. Email might already exist.' });
  }
});

// 2. Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    // Check if it is the predefined admin logging in
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // For Admin, check if they exist in DB, if not, create them on the fly
      let { data: adminUser } = await supabase.from('users').select('*').eq('email', email).single();
      
      if (!adminUser) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const { data: newAdmin, error } = await supabase.from('users').insert([{
          email,
          password_hash: hashedPassword,
          role: 'admin',
          name: 'Super Admin'
        }]).select().single();
        if (error) throw error;
        adminUser = newAdmin;
      }
      
      return res.json({ message: 'Admin login successful', user: { id: adminUser.id, email: adminUser.email, role: 'admin', name: adminUser.name } });
    }

    // Normal user login
    const { data: user, error } = await supabase.from('users').select('*').eq('email', email).single();
    
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Return the user data (excluding password)
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        phone: user.phone
      }
    });

  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

module.exports = router;
