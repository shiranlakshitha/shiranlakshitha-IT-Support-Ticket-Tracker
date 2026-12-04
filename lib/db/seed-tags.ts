import mongoose from "mongoose";

import { Counter } from "@/models/Counter";
import { MultipurposeTag } from "@/models/MultipurposeTag";
import { MultipurposeTagType } from "@/models/MultipurposeTagType";

export const TICKET_CATEGORY_TYPE_CODE = "TICKET_CATEGORY";

const DEFAULT_CATEGORIES = [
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
];

export async function ensureTicketCategoriesSeeded() {
  const tagType = await MultipurposeTagType.findOneAndUpdate(
    { code: TICKET_CATEGORY_TYPE_CODE },
    {
      $setOnInsert: {
        code: TICKET_CATEGORY_TYPE_CODE,
        name: "Ticket Category",
        description: "Issue categories available when submitting IT tickets.",
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );

  await Promise.all(
    DEFAULT_CATEGORIES.map((item) =>
      MultipurposeTag.updateOne(
        { tagType: tagType._id, code: item.code },
        {
          $setOnInsert: {
            tagType: tagType._id,
            code: item.code,
            label: item.label,
            sortOrder: item.sortOrder,
            isDefault: item.isDefault,
            isActive: true,
          },
        },
        { upsert: true }
      )
    )
  );

  return tagType;
}

export async function resolveCategoryTag(input: string) {
  const tagType = await ensureTicketCategoriesSeeded();
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (mongoose.isValidObjectId(trimmed)) {
    const byId = await MultipurposeTag.findOne({
      _id: trimmed,
      tagType: tagType._id,
      isActive: true,
    });
    if (byId) return byId;
  }

  const normalizedCode = trimmed.toLowerCase().replace(/\s+/g, "_");
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return MultipurposeTag.findOne({
    tagType: tagType._id,
    isActive: true,
    $or: [
      { code: normalizedCode },
      { label: { $regex: `^${escaped}$`, $options: "i" } },
    ],
  });
}

export async function getNextTicketNumber(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { _id: "ticketNumber" },
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const seq = counter?.seq ?? 1001;
  return `TKT-${seq}`;
}
