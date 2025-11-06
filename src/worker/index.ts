import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import { zValidator } from "@hono/zod-validator";
import {
  CreateUserSchema,
  UpdateSocietySettingsSchema,
  CreateNoticeSchema,
  CreateComplaintSchema,
  CreateHallBookingSchema,
  CreateFundSchema,
  UpdateFundSchema,
  CreateBusinessAdSchema,
  UpdateBusinessAdSchema,
  CreateNotificationSchema,
  UpdateBookingStatusSchema,
} from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors({
  origin: "*",
  credentials: true,
}));

// Auth endpoints
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });
  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();
  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }
  
  // Get or create society user profile
  const existingUser = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (existingUser) {
    return c.json({
      mochaUser,
      societyUser: existingUser
    });
  }

  return c.json({
    mochaUser,
    societyUser: null
  });
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);
  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// User management
app.post("/api/users", authMiddleware, zValidator("json", CreateUserSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }
  const { name, phone, house_number, role, society_code } = c.req.valid("json");

  const result = await c.env.DB.prepare(`
    INSERT INTO users (mocha_user_id, name, email, phone, house_number, role, society_code)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(mochaUser.id, name, mochaUser.email, phone, house_number, role, society_code).run();

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  // Create welcome notification
  if (society_code) {
    await c.env.DB.prepare(`
      INSERT INTO notifications (user_id, society_code, type, title, message)
      VALUES (?, ?, 'system', 'Welcome to the community!', 'You have successfully joined the society. Explore all the features available.')
    `).bind(result.meta.last_row_id, society_code).run();
  }

  return c.json(user, 201);
});

app.put("/api/users/me", authMiddleware, zValidator("json", CreateUserSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }
  const { name, phone, house_number, role, society_code } = c.req.valid("json");

  await c.env.DB.prepare(`
    UPDATE users 
    SET name = ?, phone = ?, house_number = ?, role = ?, society_code = ?, updated_at = CURRENT_TIMESTAMP
    WHERE mocha_user_id = ?
  `).bind(name, phone, house_number, role, society_code, mochaUser.id).run();

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  return c.json(user);
});

// Society settings
app.get("/api/society/:societyCode", authMiddleware, async (c) => {
  const societyCode = c.req.param("societyCode");
  
  const settings = await c.env.DB.prepare(
    "SELECT * FROM society_settings WHERE society_code = ?"
  ).bind(societyCode).first();

  if (!settings) {
    return c.json({ error: "Society not found" }, 404);
  }

  return c.json(settings);
});

app.post("/api/society", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !(user as any).is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const { society_code, society_name } = await c.req.json();
  
  const existing = await c.env.DB.prepare(
    "SELECT * FROM society_settings WHERE society_code = ?"
  ).bind(society_code).first();

  if (existing) {
    return c.json({ error: "Society code already exists" }, 400);
  }

  const result = await c.env.DB.prepare(`
    INSERT INTO society_settings (society_code, society_name)
    VALUES (?, ?)
  `).bind(society_code, society_name).run();

  const settings = await c.env.DB.prepare(
    "SELECT * FROM society_settings WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(settings, 201);
});

app.put("/api/society/:societyCode", authMiddleware, zValidator("json", UpdateSocietySettingsSchema), async (c) => {
  const societyCode = c.req.param("societyCode");
  const updates = c.req.valid("json");

  const updateFields = Object.keys(updates).map(key => `${key} = ?`).join(", ");
  const updateValues = Object.values(updates);

  await c.env.DB.prepare(`
    UPDATE society_settings 
    SET ${updateFields}, updated_at = CURRENT_TIMESTAMP
    WHERE society_code = ?
  `).bind(...updateValues, societyCode).run();

  const settings = await c.env.DB.prepare(
    "SELECT * FROM society_settings WHERE society_code = ?"
  ).bind(societyCode).first();

  return c.json(settings);
});

// Notices
app.get("/api/notices/:societyCode", authMiddleware, async (c) => {
  const societyCode = c.req.param("societyCode");
  
  const { results } = await c.env.DB.prepare(`
    SELECT * FROM notices 
    WHERE society_code = ? 
    ORDER BY is_urgent DESC, created_at DESC
  `).bind(societyCode).all();

  return c.json(results);
});

app.post("/api/notices", authMiddleware, zValidator("json", CreateNoticeSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }
  const { title, content, is_urgent, attachments } = c.req.valid("json");
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.society_code) {
    return c.json({ error: "User not associated with a society" }, 400);
  }

  const result = await c.env.DB.prepare(`
    INSERT INTO notices (title, content, is_urgent, attachments, author_id, society_code)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(title, content, is_urgent, attachments, user.id, user.society_code).run();

  const notice = await c.env.DB.prepare(
    "SELECT * FROM notices WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(notice, 201);
});

// Complaints
app.get("/api/complaints/:societyCode", authMiddleware, async (c) => {
  const societyCode = c.req.param("societyCode");
  
  const { results } = await c.env.DB.prepare(`
    SELECT * FROM complaints 
    WHERE society_code = ? 
    ORDER BY created_at DESC
  `).bind(societyCode).all();

  return c.json(results);
});

app.post("/api/complaints", authMiddleware, zValidator("json", CreateComplaintSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }
  const { title, description, images } = c.req.valid("json");
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.society_code) {
    return c.json({ error: "User not associated with a society" }, 400);
  }

  const result = await c.env.DB.prepare(`
    INSERT INTO complaints (title, description, images, author_id, society_code)
    VALUES (?, ?, ?, ?, ?)
  `).bind(title, description, images, user.id, user.society_code).run();

  const complaint = await c.env.DB.prepare(
    "SELECT * FROM complaints WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(complaint, 201);
});

// Hall Bookings
app.get("/api/bookings/:societyCode", authMiddleware, async (c) => {
  const societyCode = c.req.param("societyCode");
  
  const { results } = await c.env.DB.prepare(`
    SELECT * FROM hall_bookings 
    WHERE society_code = ? 
    ORDER BY booking_date DESC
  `).bind(societyCode).all();

  return c.json(results);
});

app.post("/api/bookings", authMiddleware, zValidator("json", CreateHallBookingSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }
  const { booking_date, time_slot, purpose, guest_count } = c.req.valid("json");
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.society_code) {
    return c.json({ error: "User not associated with a society" }, 400);
  }

  const result = await c.env.DB.prepare(`
    INSERT INTO hall_bookings (booking_date, time_slot, purpose, guest_count, booker_id, society_code)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(booking_date, time_slot, purpose, guest_count, user.id, user.society_code).run();

  const booking = await c.env.DB.prepare(
    "SELECT * FROM hall_bookings WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  // Create notification for admins
  await c.env.DB.prepare(`
    INSERT INTO notifications (society_code, type, title, message, related_id)
    VALUES (?, 'booking', 'New Hall Booking Request', 'A new hall booking request has been submitted for ${booking_date}', ?)
  `).bind(user.society_code, result.meta.last_row_id).run();

  return c.json(booking, 201);
});

// Admin endpoint to update booking status
app.put("/api/admin/bookings/:id", authMiddleware, zValidator("json", UpdateBookingStatusSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const bookingId = c.req.param("id");
  const { status } = c.req.valid("json");

  const booking = await c.env.DB.prepare(
    "SELECT * FROM hall_bookings WHERE id = ?"
  ).bind(bookingId).first();

  if (!booking) {
    return c.json({ error: "Booking not found" }, 404);
  }

  await c.env.DB.prepare(`
    UPDATE hall_bookings 
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(status, bookingId).run();

  // Create notification for user
  const statusText = status === 'approved' ? 'approved' : 'rejected';
  await c.env.DB.prepare(`
    INSERT INTO notifications (user_id, society_code, type, title, message, related_id)
    VALUES (?, ?, 'booking', 'Booking ${statusText}', 'Your hall booking request has been ${statusText}', ?)
  `).bind(booking.booker_id, booking.society_code, bookingId).run();

  const updatedBooking = await c.env.DB.prepare(
    "SELECT * FROM hall_bookings WHERE id = ?"
  ).bind(bookingId).first();

  return c.json(updatedBooking);
});

// Admin endpoints
app.post("/api/admin/toggle", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  // Check if user exists, if not create admin user
  let user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user) {
    const result = await c.env.DB.prepare(`
      INSERT INTO users (mocha_user_id, name, email, is_admin)
      VALUES (?, ?, ?, 1)
    `).bind(mochaUser.id, mochaUser.email, mochaUser.email).run();

    user = await c.env.DB.prepare(
      "SELECT * FROM users WHERE id = ?"
    ).bind(result.meta.last_row_id).first();
  } else {
    // Toggle admin status
    await c.env.DB.prepare(`
      UPDATE users SET is_admin = ?, updated_at = CURRENT_TIMESTAMP
      WHERE mocha_user_id = ?
    `).bind(!(user as any).is_admin, mochaUser.id).run();

    user = await c.env.DB.prepare(
      "SELECT * FROM users WHERE mocha_user_id = ?"
    ).bind(mochaUser.id).first();
  }

  return c.json({ isAdmin: !!(user as any)?.is_admin });
});

// Funds endpoints
app.get("/api/funds/:societyCode", authMiddleware, async (c) => {
  const societyCode = c.req.param("societyCode");
  
  const { results } = await c.env.DB.prepare(`
    SELECT f.*, u.name as user_name 
    FROM funds f 
    LEFT JOIN users u ON f.user_id = u.id 
    WHERE f.society_code = ? 
    ORDER BY f.created_at DESC
  `).bind(societyCode).all();

  return c.json(results);
});

app.post("/api/funds", authMiddleware, zValidator("json", CreateFundSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }
  const { amount, payment_type, usage_notes } = c.req.valid("json");
  
  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.society_code) {
    return c.json({ error: "User not associated with a society" }, 400);
  }

  const result = await c.env.DB.prepare(`
    INSERT INTO funds (society_code, user_id, amount, payment_type, usage_notes)
    VALUES (?, ?, ?, ?, ?)
  `).bind(user.society_code, user.id, amount, payment_type, usage_notes).run();

  // Create notification for admins
  await c.env.DB.prepare(`
    INSERT INTO notifications (society_code, type, title, message, related_id)
    VALUES (?, 'fund', 'New Fund Contribution', 'A new fund contribution of ₹${amount} has been submitted', ?)
  `).bind(user.society_code, result.meta.last_row_id).run();

  const fund = await c.env.DB.prepare(
    "SELECT * FROM funds WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(fund, 201);
});

app.put("/api/admin/funds/:id", authMiddleware, zValidator("json", UpdateFundSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const fundId = c.req.param("id");
  const { payment_status, admin_notes } = c.req.valid("json");

  const fund = await c.env.DB.prepare(
    "SELECT * FROM funds WHERE id = ?"
  ).bind(fundId).first();

  if (!fund) {
    return c.json({ error: "Fund record not found" }, 404);
  }

  await c.env.DB.prepare(`
    UPDATE funds 
    SET payment_status = ?, admin_notes = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(payment_status, admin_notes, fundId).run();

  // Create notification for user
  if (fund.user_id) {
    const statusText = payment_status === 'confirmed' ? 'confirmed' : 'rejected';
    await c.env.DB.prepare(`
      INSERT INTO notifications (user_id, society_code, type, title, message, related_id)
      VALUES (?, ?, 'fund', 'Payment ${statusText}', 'Your fund contribution has been ${statusText}', ?)
    `).bind(fund.user_id, fund.society_code, fundId).run();
  }

  const updatedFund = await c.env.DB.prepare(
    "SELECT * FROM funds WHERE id = ?"
  ).bind(fundId).first();

  return c.json(updatedFund);
});

// Business ads endpoints
app.get("/api/ads/:societyCode", authMiddleware, async (c) => {
  const societyCode = c.req.param("societyCode");
  
  const { results } = await c.env.DB.prepare(`
    SELECT * FROM business_ads 
    WHERE society_code = ? AND is_active = 1 
    ORDER BY created_at DESC
  `).bind(societyCode).all();

  return c.json(results);
});

app.post("/api/admin/ads", authMiddleware, zValidator("json", CreateBusinessAdSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const { title, description, contact_info, contact_phone, image_url } = c.req.valid("json");

  const result = await c.env.DB.prepare(`
    INSERT INTO business_ads (admin_id, society_code, title, description, contact_info, contact_phone, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(user.id, user.society_code, title, description, contact_info, contact_phone, image_url).run();

  // Create notification for all users in society
  await c.env.DB.prepare(`
    INSERT INTO notifications (society_code, type, title, message, related_id)
    VALUES (?, 'ad', 'New Business Ad', 'A new business advertisement has been posted: ${title}', ?)
  `).bind(user.society_code, result.meta.last_row_id).run();

  const ad = await c.env.DB.prepare(
    "SELECT * FROM business_ads WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(ad, 201);
});

app.put("/api/admin/ads/:id", authMiddleware, zValidator("json", UpdateBusinessAdSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const adId = c.req.param("id");
  const updates = c.req.valid("json");

  const updateFields = Object.keys(updates).map(key => `${key} = ?`).join(", ");
  const updateValues = Object.values(updates);

  await c.env.DB.prepare(`
    UPDATE business_ads 
    SET ${updateFields}, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND admin_id = ?
  `).bind(...updateValues, adId, user.id).run();

  const ad = await c.env.DB.prepare(
    "SELECT * FROM business_ads WHERE id = ?"
  ).bind(adId).first();

  return c.json(ad);
});

app.delete("/api/admin/ads/:id", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const adId = c.req.param("id");

  await c.env.DB.prepare(`
    UPDATE business_ads 
    SET is_active = 0, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND admin_id = ?
  `).bind(adId, user.id).run();

  return c.json({ success: true });
});

// Notifications endpoints
app.get("/api/notifications", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user) {
    return c.json({ notifications: [] });
  }

  const { results } = await c.env.DB.prepare(`
    SELECT * FROM notifications 
    WHERE (user_id = ? OR (user_id IS NULL AND society_code = ?))
    ORDER BY created_at DESC
    LIMIT 50
  `).bind(user.id, user.society_code).all();

  return c.json({ notifications: results });
});

app.put("/api/notifications/:id/read", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const notificationId = c.req.param("id");

  await c.env.DB.prepare(`
    UPDATE notifications 
    SET status = 'read', updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(notificationId).run();

  return c.json({ success: true });
});

app.post("/api/admin/notifications", authMiddleware, zValidator("json", CreateNotificationSchema), async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const { user_id, society_code, type, title, message, related_id } = c.req.valid("json");

  const result = await c.env.DB.prepare(`
    INSERT INTO notifications (user_id, society_code, type, title, message, related_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(user_id, society_code, type, title, message, related_id).run();

  const notification = await c.env.DB.prepare(
    "SELECT * FROM notifications WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(notification, 201);
});

// Admin dashboard stats
app.get("/api/admin/stats/:societyCode", authMiddleware, async (c) => {
  const mochaUser = c.get("user");
  if (!mochaUser) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT * FROM users WHERE mocha_user_id = ?"
  ).bind(mochaUser.id).first();

  if (!user || !user.is_admin) {
    return c.json({ error: "Admin access required" }, 403);
  }

  const societyCode = c.req.param("societyCode");

  // Get statistics
  const totalUsers = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM users WHERE society_code = ?"
  ).bind(societyCode).first();

  const pendingBookings = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM hall_bookings WHERE society_code = ? AND status = 'pending'"
  ).bind(societyCode).first();

  const totalFunds = await c.env.DB.prepare(
    "SELECT SUM(amount) as total FROM funds WHERE society_code = ? AND payment_status = 'confirmed'"
  ).bind(societyCode).first();

  const activeAds = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM business_ads WHERE society_code = ? AND is_active = 1"
  ).bind(societyCode).first();

  const unreadNotifications = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM notifications WHERE society_code = ? AND status = 'unread'"
  ).bind(societyCode).first();

  return c.json({
    totalUsers: totalUsers?.count || 0,
    pendingBookings: pendingBookings?.count || 0,
    totalFunds: totalFunds?.total || 0,
    activeAds: activeAds?.count || 0,
    unreadNotifications: unreadNotifications?.count || 0,
  });
});

export default app;
