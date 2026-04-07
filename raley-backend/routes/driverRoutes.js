const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

// 1. Register a Driver (Extra details)
router.post('/register', async (req, res) => {
  const { user_id, license_number, experience, location } = req.body;

  if (!user_id || !license_number || !experience || !location) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const { data, error } = await supabase
      .from('drivers')
      .insert([{ user_id, license_number, experience, location, is_available: true }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ message: 'Driver details registered successfully', driver: data });

  } catch (err) {
    console.error('Driver Register Error:', err);
    res.status(500).json({ error: 'Failed to register driver' });
  }
});

// 2. Get available drivers (for user to book)
router.get('/available', async (req, res) => {
  try {
    // We join the drivers with users to get the driver's name and phone
    const { data: drivers, error } = await supabase
      .from('drivers')
      .select(`
        *,
        users ( name, phone, email )
      `)
      .eq('is_available', true);

    if (error) throw error;
    res.json(drivers);
  } catch (err) {
    console.error('Fetch Drivers Error:', err);
    res.status(500).json({ error: 'Failed to fetch drivers' });
  }
});

// 3. Update Availability Status (for Driver Dashboard)
router.put('/:id/availability', async (req, res) => {
  const { id } = req.params; // this is user_id
  const { is_available } = req.body;

  try {
    const { data, error } = await supabase
      .from('drivers')
      .update({ is_available })
      .eq('user_id', id)
      .select()
      .single();

    if (error) throw error;
    res.json({ message: 'Availability updated', driver: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update availability' });
  }
});

module.exports = router;
