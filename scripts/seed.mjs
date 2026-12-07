import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

function loadEnv() {
  if (process.env.MONGODB_URI) return;
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const TAG_GROUPS = [
  {
    type: {
      code: "TICKET_CATEGORY",
      name: "Ticket Category",
      description: "Issue categories available when submitting IT tickets.",
    },
    tags: [
      { code: "hardware", label: "Hardware", sortOrder: 1, isDefault: true },
      { code: "software", label: "Software", sortOrder: 2, isDefault: false },
      { code: "network", label: "Network", sortOrder: 3, isDefault: false },
      {
        code: "account_access",
        label: "Account Access",
        sortOrder: 4,
        isDefault: false,
      },
      { code: "email", label: "Email", sortOrder: 5, isDefault: false },
      { code: "other", label: "Other", sortOrder: 6, isDefault: false },
    ],
  },
  {
    type: {
      code: "TICKET_PRIORITY",
      name: "Ticket Priority",
      description: "Urgency levels for IT support tickets.",
    },
    tags: [
      { code: "low", label: "Low", sortOrder: 1, isDefault: false },
      { code: "medium", label: "Medium", sortOrder: 2, isDefault: true },
      { code: "high", label: "High", sortOrder: 3, isDefault: false },
    ],
  },
  {
    type: {
      code: "TICKET_STATUS",
      name: "Ticket Status",
      description: "Lifecycle statuses for IT support tickets.",
    },
    tags: [
      { code: "open", label: "Open", sortOrder: 1, isDefault: true },
      {
        code: "in_progress",
        label: "In Progress",
        sortOrder: 2,
        isDefault: false,
      },
      { code: "resolved", label: "Resolved", sortOrder: 3, isDefault: false },
    ],
  },
];

async function seed() {
  loadEnv();

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("Missing MONGODB_URI in environment or .env file.");
  }

  await mongoose.connect(mongoUri);
  const db = mongoose.connection.db;

  const tagTypesCol = db.collection("multipurpose_tag_types");
  const tagsCol = db.collection("multipurpose_tags");
  const usersCol = db.collection("users");

  for (const group of TAG_GROUPS) {
    const now = new Date();
    await tagTypesCol.updateOne(
      { code: group.type.code },
      {
        $setOnInsert: {
          code: group.type.code,
          name: group.type.name,
          description: group.type.description,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    const tagTypeDoc = await tagTypesCol.findOne({ code: group.type.code });
    if (!tagTypeDoc) continue;

    for (const tag of group.tags) {
      await tagsCol.updateOne(
        { tagType: tagTypeDoc._id, code: tag.code },
        {
          $setOnInsert: {
            tagType: tagTypeDoc._id,
            code: tag.code,
            label: tag.label,
            sortOrder: tag.sortOrder,
            isDefault: tag.isDefault,
            isActive: true,
            createdAt: now,
            updatedAt: now,
          },
        },
        { upsert: true }
      );
    }

    console.log(
      `Ensured ${group.type.code} (${group.tags.length} default tags)`
    );
  }

  const existingSupport = await usersCol.findOne({ role: "support" });
  if (!existingSupport) {
    const supportEmail = "support@itdesk.local";
    const supportPassword = "Password123!";
    const passwordHash = await bcrypt.hash(supportPassword, 10);
    const now = new Date();

    await usersCol.insertOne({
      name: "IT Support Admin",
      email: supportEmail,
      passwordHash,
      role: "support",
      employeeCode: "SUP-001",
      createdAt: now,
      updatedAt: now,
    });

    console.log(
      `Created starter support account: ${supportEmail} / ${supportPassword}`
    );
  } else {
    console.log(`Support account already exists (${existingSupport.email})`);
  }

  await mongoose.disconnect();
  console.log("Seed completed.");
}

seed().catch(async (error) => {
  console.error("Seed failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
