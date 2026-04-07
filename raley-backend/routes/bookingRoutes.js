const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

// 1. Create a Booking
router.post('/', async (req, res) => {
  const { user_id, driver_id, location, booking_date, duration_type, duration_value, total_cost, payment_method } = req.body;

  if (!user_id || !driver_id || !location || !booking_date) {
    return res.status(400).json({ error: 'All booking fields are required' });
  }

  try {
    const { data, error } = await supabase
      .from('bookings')
      .insert([{ 
        user_id, driver_id, location, booking_date, status: 'pending',
        duration_type, duration_value, total_cost, payment_method
      }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ message: 'Booking created successfully', booking: data });
  } catch (err) {
    console.error('Create Booking Error:', err);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// 2. Get Bookings for a specific Driver
router.get('/driver/:driverId', async (req, res) => {
  const { driverId } = req.params;
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`*, users (name, phone)`)
      .eq('driver_id', driverId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch driver bookings' });
  }
});

// 3. Get Bookings for a specific User
router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`*, drivers ( users (name, phone) )`)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user bookings' });
  }
});

// 4. Update Booking Status (Accept, Reject, Paid, Complete)
router.put('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    res.json({ message: `Booking marked as ${status}`, booking: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update booking status' });
  }
});

// 5. Submit Feedback
router.post('/:id/feedback', async (req, res) => {
  const { id } = req.params;
  const { user_id, rating, comment } = req.body;

  try {
    const { data, error } = await supabase
      .from('feedback')
      .insert([{ booking_id: id, user_id, rating, comment }])
      .select()
      .single();

    if (error) throw error;
    
    // Also mark booking as completed
    await supabase.from('bookings').update({ status: 'completed' }).eq('id', id);

    res.status(201).json({ message: 'Feedback submitted successfully', feedback: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

module.exports = router;
