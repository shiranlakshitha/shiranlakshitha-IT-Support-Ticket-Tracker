import type {
  TicketComment,
  TicketSummary,
  UserSummary,
} from "@/types/ticket";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:5000/api";

export const SAMPLE_ASSIGNEES: UserSummary[] = [
  {
    id: "sup-1",
    name: "Deanna Jones",
    email: "deanna.jones@company.com",
    role: "support",
    employeeCode: "SUP-1024",
  },
  {
    id: "sup-2",
    name: "Marcus Vance",
    email: "marcus.vance@company.com",
    role: "support",
    employeeCode: "SUP-1031",
  },
  {
    id: "sup-3",
    name: "Priya Nair",
    email: "priya.nair@company.com",
    role: "support",
    employeeCode: "SUP-1048",
  },
  {
    id: "sup-4",
    name: "Lucas Meyer",
    email: "lucas.meyer@company.com",
    role: "support",
    employeeCode: "SUP-1052",
  },
  {
    id: "sup-5",
    name: "Hannah Kim",
    email: "hannah.kim@company.com",
    role: "support",
    employeeCode: "SUP-1067",
  },
  {
    id: "sup-6",
    name: "Omar Farooq",
    email: "omar.farooq@company.com",
    role: "support",
    employeeCode: "SUP-1089",
  },
];

export const SAMPLE_TICKETS: TicketSummary[] = [
  {
    id: "tkt-1234",
    ticketNumber: "TKT-1234",
    title: "Password reset not working",
    description:
      'Hi, I cannot seem to update my SSO password after the security prompt. It shows "Error checking updates" when I try to sync.',
    category: "Account Access",
    priority: "high",
    status: "open",
    createdBy: {
      id: "emp-1",
      name: "Brent Rodriguez",
      email: "brent.rodriguez@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[0],
    createdAt: "2026-12-03T08:00:00Z",
    updatedAt: "2026-12-03T08:15:00Z",
    hasAttachment: true,
  },
  {
    id: "tkt-1233",
    ticketNumber: "TKT-1233",
    title: "VPN drops every 15 minutes",
    description:
      "Corporate VPN disconnects repeatedly while on home fiber connection. Restarting the client only fixes it temporarily.",
    category: "Network",
    priority: "high",
    status: "in_progress",
    createdBy: {
      id: "emp-2",
      name: "Elena Rostova",
      email: "elena.rostova@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[1],
    createdAt: "2026-12-02T16:40:00Z",
    updatedAt: "2026-12-03T07:30:00Z",
  },
  {
    id: "tkt-1232",
    ticketNumber: "TKT-1232",
    title: "Figma desktop app license expired",
    description:
      "My workspace seat reverted to viewer mode this morning. Need editor access restored for Q4 design handoff.",
    category: "Software",
    priority: "medium",
    status: "open",
    createdBy: {
      id: "emp-1",
      name: "Brent Rodriguez",
      email: "brent.rodriguez@company.com",
    },
    assignedTo: null,
    createdAt: "2026-12-02T14:10:00Z",
    updatedAt: "2026-12-02T14:10:00Z",
  },
  {
    id: "tkt-1231",
    ticketNumber: "TKT-1231",
    title: "External monitor flickering via USB-C",
    description:
      "Dell 27-inch monitor flickers whenever plugged into the left Thunderbolt port on my ThinkPad dock.",
    category: "Hardware",
    priority: "medium",
    status: "in_progress",
    createdBy: {
      id: "emp-3",
      name: "Samira Patel",
      email: "samira.patel@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[2],
    createdAt: "2026-12-01T11:25:00Z",
    updatedAt: "2026-12-02T09:45:00Z",
    hasAttachment: true,
  },
  {
    id: "tkt-1230",
    ticketNumber: "TKT-1230",
    title: "Shared mailbox permissions missing",
    description:
      "Recently moved to Customer Operations and need read/send-as permissions for support-intake@company.com.",
    category: "Email",
    priority: "low",
    status: "resolved",
    createdBy: {
      id: "emp-1",
      name: "Brent Rodriguez",
      email: "brent.rodriguez@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[3],
    createdAt: "2026-11-30T09:05:00Z",
    updatedAt: "2026-12-01T15:20:00Z",
  },
  {
    id: "tkt-1229",
    ticketNumber: "TKT-1229",
    title: "GitHub Enterprise 2FA token reset",
    description:
      "Switched to a new work phone and need recovery codes or 2FA reset for GitHub Enterprise SSO.",
    category: "Account Access",
    priority: "high",
    status: "open",
    createdBy: {
      id: "emp-4",
      name: "Daniel Cho",
      email: "daniel.cho@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[0],
    createdAt: "2026-11-29T13:50:00Z",
    updatedAt: "2026-11-29T14:00:00Z",
  },
  {
    id: "tkt-1228",
    ticketNumber: "TKT-1228",
    title: "Conference room 4B audio echo",
    description:
      "Ceiling microphone picks up heavy feedback during hybrid client calls.",
    category: "Hardware",
    priority: "low",
    status: "resolved",
    createdBy: {
      id: "emp-1",
      name: "Brent Rodriguez",
      email: "brent.rodriguez@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[4],
    createdAt: "2026-11-28T10:15:00Z",
    updatedAt: "2026-11-29T11:30:00Z",
  },
  {
    id: "tkt-1227",
    ticketNumber: "TKT-1227",
    title: "Slack desktop notifications delayed",
    description:
      "Desktop alerts arrive 5-10 minutes late on Windows 11 even when focus mode is turned off.",
    category: "Software",
    priority: "low",
    status: "in_progress",
    createdBy: {
      id: "emp-1",
      name: "Brent Rodriguez",
      email: "brent.rodriguez@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[2],
    createdAt: "2026-11-26T15:20:00Z",
    updatedAt: "2026-11-27T09:10:00Z",
  },
  {
    id: "tkt-1226",
    ticketNumber: "TKT-1226",
    title: "Office Wi-Fi certificate renewal warning",
    description:
      "Receiving an untrusted TLS prompt when connecting to Corp-Secure SSID on 5th floor.",
    category: "Network",
    priority: "high",
    status: "resolved",
    createdBy: {
      id: "emp-1",
      name: "Brent Rodriguez",
      email: "brent.rodriguez@company.com",
    },
    assignedTo: SAMPLE_ASSIGNEES[1],
    createdAt: "2026-11-24T09:45:00Z",
    updatedAt: "2026-11-24T13:00:00Z",
  },
  {
    id: "tkt-1225",
    ticketNumber: "TKT-1225",
    title: "Replacement laptop charger request",
    description:
      "65W USB-C power adapter frayed near the connector; need a spare for travel.",
    category: "Other",
    priority: "medium",
    status: "open",
    createdBy: {
      id: "emp-1",
      name: "Brent Rodriguez",
      email: "brent.rodriguez@company.com",
    },
    assignedTo: null,
    createdAt: "2026-11-22T12:00:00Z",
    updatedAt: "2026-11-22T12:00:00Z",
  },
];

export const SAMPLE_COMMENTS: TicketComment[] = [
  {
    id: "cmt-1",
    ticketId: "tkt-1234",
    author: {
      id: "sup-1",
      name: "Deanna Jones",
      role: "support",
    },
    message:
      "Have you tried clearing your browser SSO cache and signing in from an incognito window?",
    createdAt: "2026-12-03T08:15:00Z",
    hasAttachment: true,
  },
  {
    id: "cmt-2",
    ticketId: "tkt-1234",
    author: {
      id: "emp-1",
      name: "Brent Rodriguez",
      role: "employee",
    },
    message:
      "Yes, I tested in incognito too and it still stops right after the verification prompt.",
    createdAt: "2026-12-03T08:28:00Z",
  },
  {
    id: "cmt-3",
    ticketId: "tkt-1233",
    author: {
      id: "sup-2",
      name: "Marcus Vance",
      role: "support",
    },
    message:
      "Reviewing your VPN gateway logs now. Please share whether you are on split-tunnel mode.",
    createdAt: "2026-12-03T07:30:00Z",
  },
  {
    id: "cmt-4",
    ticketId: "tkt-1231",
    author: {
      id: "sup-3",
      name: "Priya Nair",
      role: "support",
    },
    message:
      "We ordered a replacement Thunderbolt 4 cable for your dock. Will update once it arrives at IT desk.",
    createdAt: "2026-12-02T09:45:00Z",
  },
  {
    id: "cmt-5",
    ticketId: "tkt-1230",
    author: {
      id: "sup-4",
      name: "Lucas Meyer",
      role: "support",
    },
    message:
      "Added you to the support-intake shared mailbox group. Changes propagate within 15 minutes.",
    createdAt: "2026-12-01T15:20:00Z",
  },
];
