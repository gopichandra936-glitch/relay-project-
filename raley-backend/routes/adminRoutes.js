const express = require('express');
const router = express.Router();
const supabase = require('../supabaseClient');

// Since we are acting as admin, in a real app, we would use a middleware to verify "req.user.role === 'admin'".
// For this beginner version, we'll assume the frontend only hits these if it knows it's an admin.

// 1. Get Dashboard Statistics
router.get('/stats', async (req, res) => {
  try {
    const { count: usersCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
    const { count: driversCount } = await supabase.from('drivers').select('*', { count: 'exact', head: true });
    const { count: bookingsCount } = await supabase.from('bookings').select('*', { count: 'exact', head: true });
    
    // Revenue simulation: let's sum up total_cost from paid and completed bookings
    const { data: revenueData } = await supabase.from('bookings')
      .select('total_cost')
      .in('status', ['paid', 'completed']);
    
    let revenue = 0;
    if (revenueData) {
      revenue = revenueData.reduce((acc, curr) => acc + (parseFloat(curr.total_cost) || 0), 0);
    }

    res.json({
      totalUsers: usersCount,
      totalDrivers: driversCount,
      totalBookings: bookingsCount,
      totalRevenue: revenue
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// 1.5 Get Pricing Settings
router.get('/settings', async (req, res) => {
  try {
    const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single();
    if (error) throw error;
    res.json(data || { hourly_rate: 15, daily_rate: 100 });
  } catch (err) {
    res.json({ hourly_rate: 15, daily_rate: 100 }); // Default fallback if table missing
  }
});

// 1.6 Update Pricing Settings
router.put('/settings', async (req, res) => {
  const { hourly_rate, daily_rate } = req.body;
  try {
    const { data, error } = await supabase.from('settings').upsert({ id: 1, hourly_rate, daily_rate }).select().single();
    if (error) throw error;
    res.json({ message: 'Rates updated successfully', settings: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update rates' });
  }
});

// 2. Get All Users
router.get('/users', async (req, res) => {
  try {
    const { data, error } = await supabase.from('users').select('*');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// 3. Delete a User
router.delete('/users/:id', async (req, res) => {
  try {
    const { error } = await supabase.from('users').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;
