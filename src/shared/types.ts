import z from "zod";

// User schema
export const UserSchema = z.object({
  id: z.number(),
  mocha_user_id: z.string(),
  name: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  house_number: z.string().optional(),
  role: z.enum(['tenant', 'owner']).optional(),
  society_code: z.string().optional(),
  is_active: z.boolean().default(true),
  is_admin: z.boolean().default(false),
  profile_picture: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type User = z.infer<typeof UserSchema>;

// Society settings schema
export const SocietySettingsSchema = z.object({
  id: z.number(),
  society_code: z.string(),
  society_name: z.string(),
  society_logo: z.string().optional(),
  background_image: z.string().optional(),
  background_blur: z.number().default(5),
  background_dim: z.number().default(30),
  created_at: z.string(),
  updated_at: z.string(),
});

export type SocietySettings = z.infer<typeof SocietySettingsSchema>;

// Notice schema
export const NoticeSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
  is_urgent: z.boolean().default(false),
  attachments: z.string().optional(),
  author_id: z.number().optional(),
  society_code: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Notice = z.infer<typeof NoticeSchema>;

// Complaint schema
export const ComplaintSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  status: z.enum(['pending', 'in_progress', 'resolved']).default('pending'),
  upvotes: z.number().default(0),
  author_id: z.number().optional(),
  society_code: z.string(),
  images: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Complaint = z.infer<typeof ComplaintSchema>;

// Emergency contact schema
export const EmergencyContactSchema = z.object({
  id: z.number(),
  service_type: z.string(),
  name: z.string(),
  phone: z.string(),
  rating: z.number().default(0),
  society_code: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type EmergencyContact = z.infer<typeof EmergencyContactSchema>;

// Marketplace item schema
export const MarketplaceItemSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().optional(),
  price: z.number(),
  category: z.string().optional(),
  images: z.string().optional(),
  seller_id: z.number(),
  society_code: z.string(),
  is_sold: z.boolean().default(false),
  created_at: z.string(),
  updated_at: z.string(),
});

export type MarketplaceItem = z.infer<typeof MarketplaceItemSchema>;

// Hall booking schema
export const HallBookingSchema = z.object({
  id: z.number(),
  booking_date: z.string(),
  time_slot: z.string(),
  purpose: z.string(),
  guest_count: z.number().optional(),
  status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
  booker_id: z.number(),
  society_code: z.string(),
  booker_name: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type HallBooking = z.infer<typeof HallBookingSchema>;

// Fund schema
export const FundSchema = z.object({
  id: z.number(),
  society_code: z.string(),
  user_id: z.number().optional(),
  amount: z.number(),
  payment_status: z.enum(['pending', 'confirmed', 'rejected']).default('pending'),
  payment_type: z.enum(['contribution', 'maintenance', 'penalty']).default('contribution'),
  usage_notes: z.string().optional(),
  admin_notes: z.string().optional(),
  user_name: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Fund = z.infer<typeof FundSchema>;

// Business ad schema
export const BusinessAdSchema = z.object({
  id: z.number(),
  admin_id: z.number(),
  society_code: z.string(),
  title: z.string(),
  description: z.string().optional(),
  contact_info: z.string().optional(),
  contact_phone: z.string().optional(),
  image_url: z.string().optional(),
  is_active: z.boolean().default(true),
  created_at: z.string(),
  updated_at: z.string(),
});

export type BusinessAd = z.infer<typeof BusinessAdSchema>;

// Notification schema
export const NotificationSchema = z.object({
  id: z.number(),
  user_id: z.number().optional(),
  society_code: z.string(),
  type: z.enum(['fund', 'booking', 'ad', 'system', 'announcement']),
  title: z.string(),
  message: z.string(),
  status: z.enum(['read', 'unread']).default('unread'),
  related_id: z.number().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Notification = z.infer<typeof NotificationSchema>;

// API request schemas
export const CreateUserSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  house_number: z.string().optional(),
  role: z.enum(['tenant', 'owner']).optional(),
  society_code: z.string().optional(),
});

export const UpdateSocietySettingsSchema = z.object({
  society_name: z.string().optional(),
  society_logo: z.string().optional(),
  background_image: z.string().optional(),
  background_blur: z.number().min(0).max(20).optional(),
  background_dim: z.number().min(0).max(100).optional(),
});

export const CreateComplaintSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  images: z.string().optional(),
});

export const CreateNoticeSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  is_urgent: z.boolean().default(false),
  attachments: z.string().optional(),
});

export const CreateMarketplaceItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  category: z.string().optional(),
  images: z.string().optional(),
});

export const CreateHallBookingSchema = z.object({
  booking_date: z.string(),
  time_slot: z.string(),
  purpose: z.string().min(1),
  guest_count: z.number().positive().optional(),
});

export const CreateFundSchema = z.object({
  amount: z.number().positive(),
  payment_type: z.enum(['contribution', 'maintenance', 'penalty']).default('contribution'),
  usage_notes: z.string().optional(),
});

export const UpdateFundSchema = z.object({
  payment_status: z.enum(['pending', 'confirmed', 'rejected']).optional(),
  admin_notes: z.string().optional(),
});

export const CreateBusinessAdSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  contact_info: z.string().optional(),
  contact_phone: z.string().optional(),
  image_url: z.string().optional(),
});

export const UpdateBusinessAdSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  contact_info: z.string().optional(),
  contact_phone: z.string().optional(),
  image_url: z.string().optional(),
  is_active: z.boolean().optional(),
});

export const CreateNotificationSchema = z.object({
  user_id: z.number().optional(),
  society_code: z.string(),
  type: z.enum(['fund', 'booking', 'ad', 'system', 'announcement']),
  title: z.string().min(1),
  message: z.string().min(1),
  related_id: z.number().optional(),
});

export const UpdateBookingStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});
