import {
  Bell,
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Map,
  PackageCheck,
  Settings,
  UserRound,
  Users,
} from 'lucide-react';

export const ADMIN_LINKS = [
  ['Dashboard', '/admin', LayoutDashboard],
  ['Requests', '/admin/requests', ClipboardList],
  ['Map & Tracking', '/admin/map', Map],
  ['Organizations', '/admin/organizations', Building2],
  ['Volunteers', '/admin/volunteers', Users],
  ['Users', '/admin/users', UserRound],
  ['Resources', '/ngo-coordination', PackageCheck],
  ['Notifications', '/admin/notifications', Bell],
  ['Reports', '/admin/reports', FileText],
  ['Settings', '/admin/settings', Settings],
];
