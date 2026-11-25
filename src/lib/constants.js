export const ROLE_DASHBOARD = {
  customer: "/dashboard/customer",
  technician: "/dashboard/technician",
  admin: "/dashboard/admin",
};

export const ROLE_LABELS = {
  customer: "Customer",
  technician: "Technician",
  admin: "Administrator",
};

export const ROLE_VALUES = ["customer", "technician", "admin"];

/**
 * Role-generated dashboard navigation. Icons are names so this module stays
 * free of component imports and can be used from both server and client code.
 * The shell maps the names to Lucide components and highlights the active row.
 */
export const DASHBOARD_NAV = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: "LayoutDashboard" },
    { label: "My bookings", href: "/dashboard/customer/bookings", icon: "CalendarCheck" },
    { label: "Payment history", href: "/dashboard/customer/payments", icon: "CreditCard" },
    { label: "Profile", href: "/dashboard/profile", icon: "UserRound" },
    { label: "Home", href: "/", icon: "House", external: true },
  ],
  technician: [
    { label: "Overview", href: "/dashboard/technician", icon: "LayoutDashboard" },
    { label: "My services", href: "/dashboard/technician/services", icon: "Wrench" },
    { label: "Add service", href: "/dashboard/technician/services/new", icon: "Plus" },
    { label: "Manage requests", href: "/dashboard/technician/requests", icon: "ClipboardList" },
    { label: "Profile", href: "/dashboard/profile", icon: "UserRound" },
    { label: "Home", href: "/", icon: "House", external: true },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: "LayoutDashboard" },
    { label: "Service approval", href: "/dashboard/admin/services", icon: "BadgeCheck" },
    { label: "Manage users", href: "/dashboard/admin/users", icon: "UsersRound" },
    { label: "All bookings", href: "/dashboard/admin/bookings", icon: "ClipboardList" },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: "CreditCard" },
    { label: "Profile", href: "/dashboard/profile", icon: "UserRound" },
    { label: "Home", href: "/", icon: "House", external: true },
  ],
};

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "How it works" },
];

export const SERVICE_CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];

export const SERVICE_MODES = ["Home Visit", "Shop Drop-off"];

export const SERVICE_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export const SERVICE_SORTS = SERVICE_SORT_OPTIONS.map((option) => option.value);

export const BOOKING_STATUSES = [
  "requested",
  "accepted",
  "rejected",
  "in-progress",
  "completed",
  "cancelled",
];

export const PAYMENT_STATUSES = ["unpaid", "paid"];

export const APPROVAL_STATUSES = ["pending", "approved", "rejected"];

export const BOOKING_STATUS_LABELS = {
  requested: "Requested",
  accepted: "Accepted",
  rejected: "Rejected",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS = {
  unpaid: "Unpaid",
  paid: "Paid",
};

export const APPROVAL_STATUS_LABELS = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};

export const BOOKING_STATUS_VARIANTS = {
  requested: "secondary",
  accepted: "default",
  rejected: "destructive",
  "in-progress": "default",
  completed: "outline",
  cancelled: "secondary",
};

export const PAYMENT_STATUS_VARIANTS = {
  unpaid: "destructive",
  paid: "default",
};

export const APPROVAL_STATUS_VARIANTS = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
};

export const ACTIVE_BOOKING_STATUSES = ["requested", "accepted", "in-progress"];

export const CONTACT = {
  email: "support@fixmate.app",
  phone: "+880 1700 000 000",
  area: "Dhaka, Bangladesh",
  hours: "Sat–Thu, 9:00–20:00",
};

export const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
];
