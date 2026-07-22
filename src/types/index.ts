// IPS Mohania - Centralized TypeScript Type Definitions
// All domain types, DTOs, and service interfaces

import type {
  User,
  Notice,
  NoticeAttachment,
  Event,
  GalleryItem,
  RegistrationForm,
  AdmissionRequest,
  AdmissionStatusHistory,
  AdmissionNote,
  ContactEnquiry,
  EnquiryNote,
  AuditLog,
  MediaAsset,
  WebsiteData,
  UserRole,
  NoticeStatus,
  NoticeCategory,
  EventStatus,
  FormStatus,
  GalleryCategory,
  AdmissionStatus,
  EnquiryStatus,
  AuditAction,
  MediaType,
} from "@prisma/client";

// ─── Re-exports ───────────────────────────────────────────────────────────────

export type {
  User,
  Notice,
  NoticeAttachment,
  Event,
  GalleryItem,
  RegistrationForm,
  AdmissionRequest,
  AdmissionStatusHistory,
  AdmissionNote,
  ContactEnquiry,
  EnquiryNote,
  AuditLog,
  MediaAsset,
  WebsiteData,
  UserRole,
  NoticeStatus,
  NoticeCategory,
  EventStatus,
  FormStatus,
  GalleryCategory,
  AdmissionStatus,
  EnquiryStatus,
  AuditAction,
  MediaType,
};

// ─── Enriched / Joined Types ──────────────────────────────────────────────────

export type NoticeWithAttachments = Notice & {
  attachments: NoticeAttachment[];
  author: Pick<User, "id" | "username">;
};

export type EventWithAuthor = Event & {
  author: Pick<User, "id" | "username">;
};

export type GalleryItemWithUploader = GalleryItem & {
  uploadedBy: Pick<User, "id" | "username">;
};

export type AdmissionRequestFull = AdmissionRequest & {
  notes: (AdmissionNote & { author: Pick<User, "id" | "username"> })[];
  statusHistory: AdmissionStatusHistory[];
};

export type ContactEnquiryFull = ContactEnquiry & {
  notes: (EnquiryNote & { author: Pick<User, "id" | "username"> })[];
};

// ─── Service Action Results ───────────────────────────────────────────────────

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

// ─── Admission Request DTOs ───────────────────────────────────────────────────

export type CreateAdmissionRequestDto = {
  // Student
  studentName: string;
  dateOfBirth: Date;
  gender: string;
  applyingForClass: string;
  currentSchool?: string;
  academicYear: string;
  // Guardian
  guardianName: string;
  relationship: string;
  mobileNumber: string;
  email?: string;
  city?: string;
  preferredContact?: string;
  // Additional
  hasSibling?: boolean;
  siblingDetails?: string;
  message?: string;
};

export type UpdateAdmissionStatusDto = {
  status: AdmissionStatus;
  reason?: string;
};

export type AddAdmissionNoteDto = {
  content: string;
};

export type AdmissionListFilter = {
  status?: AdmissionStatus;
  applyingForClass?: string;
  search?: string;
  page?: number;
  pageSize?: number;
};

// ─── Notice DTOs ──────────────────────────────────────────────────────────────

export type CreateNoticeDto = {
  title: string;
  content?: string;
  category?: NoticeCategory;
  status?: NoticeStatus;
  isPinned?: boolean;
  isUrgent?: boolean;
  publishedAt?: Date;
  expiresAt?: Date;
  attachments?: CreateNoticeAttachmentDto[];
};

export type UpdateNoticeDto = Partial<CreateNoticeDto>;

export type CreateNoticeAttachmentDto = {
  label: string;
  url: string;
  fileType: string;
  fileSize?: number;
};

export type NoticeListFilter = {
  category?: NoticeCategory;
  status?: NoticeStatus;
  isPinned?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
};

// ─── Event DTOs ───────────────────────────────────────────────────────────────

export type CreateEventDto = {
  title: string;
  description?: string;
  date: Date;
  endDate?: Date;
  location?: string;
  imageUrl?: string;
  status?: EventStatus;
  category?: string;
};

export type UpdateEventDto = Partial<CreateEventDto>;

export type EventListFilter = {
  status?: EventStatus;
  upcoming?: boolean;
  page?: number;
  pageSize?: number;
};

// ─── Gallery DTOs ─────────────────────────────────────────────────────────────

export type CreateGalleryItemDto = {
  title: string;
  imageUrl: string;
  cloudinaryId?: string;
  category?: GalleryCategory;
  description?: string;
  isPublished?: boolean;
};

export type UpdateGalleryItemDto = Partial<CreateGalleryItemDto>;

export type GalleryListFilter = {
  category?: GalleryCategory;
  isPublished?: boolean;
  page?: number;
  pageSize?: number;
};

// ─── Contact Enquiry DTOs ─────────────────────────────────────────────────────

export type CreateContactEnquiryDto = {
  name: string;
  email?: string;
  phone?: string;
  category?: string;
  message: string;
};

export type UpdateEnquiryStatusDto = {
  status: EnquiryStatus;
};

export type AddEnquiryNoteDto = {
  content: string;
};

export type EnquiryListFilter = {
  status?: EnquiryStatus;
  search?: string;
  page?: number;
  pageSize?: number;
};

// ─── Media DTOs ───────────────────────────────────────────────────────────────

export type UploadedMedia = {
  cloudinaryId: string;
  url: string;
  secureUrl: string;
  format: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
};

export type MediaUploadContext = "gallery" | "events" | "notices" | "general";

// ─── Website Data ─────────────────────────────────────────────────────────────

export type WebsiteDataMap = Record<string, string>;

export type WebsiteDataKeys = {
  about_mission: string;
  about_vision: string;
  about_history: string;
  principal_message: string;
  principal_name: string;
  principal_image_url: string;
  contact_address: string;
  contact_phone: string;
  contact_email: string;
  contact_map_embed: string;
  contact_hours: string;
  school_founded_year: string;
  school_affiliation: string;
  school_motto: string;
  home_video_url: string;
  home_announcement: string;
  home_announcement_active: string;
  admissions_open: string;
  admissions_message: string;
  students_count: string;
  teachers_count: string;
  classrooms_count: string;
  years_established: string;
};

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export type AdminDashboardStats = {
  newAdmissions: number;
  pendingEnquiries: number;
  activeNotices: number;
  upcomingEvents: number;
  recentActivity: RecentActivityItem[];
};

export type RecentActivityItem = {
  id: string;
  description: string;
  timestamp: Date;
  entity: string;
  action: string;
};

// ─── Auth Session ─────────────────────────────────────────────────────────────

export type AdminSession = {
  user: {
    id: string;
    username: string;
    role: UserRole;
  };
};

// ─── Public Page Data ─────────────────────────────────────────────────────────

export type PublicHomeData = {
  announcement: { active: boolean; message: string } | null;
  pinnedNotices: NoticeWithAttachments[];
  upcomingEvents: EventWithAuthor[];
  recentGallery: GalleryItem[];
  websiteData: WebsiteDataMap;
};

export type PublicNoticesData = {
  notices: NoticeWithAttachments[];
  total: number;
  page: number;
  totalPages: number;
};

export type PublicEventsData = {
  upcoming: EventWithAuthor[];
  past: EventWithAuthor[];
};

// ─── Form / Registration ──────────────────────────────────────────────────────

export type ActiveForm = {
  id: string;
  title: string;
  description: string | null;
  embedCode: string;
  openDate: Date | null;
  closeDate: Date | null;
};

// ─── Validation Error ─────────────────────────────────────────────────────────

export type ValidationError = {
  field: string;
  message: string;
};

// ─── Rate Limit ───────────────────────────────────────────────────────────────

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfter: number };
