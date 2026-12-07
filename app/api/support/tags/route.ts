import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";

import { handleApiError } from "@/lib/api/serializers";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { tagFormSchema } from "@/lib/validations/tags";
import { MultipurposeTag } from "@/models/MultipurposeTag";
import { MultipurposeTagType } from "@/models/MultipurposeTagType";

interface PopulatedTagType {
  _id: mongoose.Types.ObjectId;
  code: string;
  name: string;
  isActive: boolean;
}

function serializeSupportTag(tag: {
  _id: mongoose.Types.ObjectId;
  code: string;
  label: string;
  sortOrder: number;
  isDefault: boolean;
  isActive: boolean;
  tagType: PopulatedTagType | mongoose.Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
}) {
  const populatedType =
    tag.tagType &&
    typeof tag.tagType === "object" &&
    "code" in tag.tagType
      ? (tag.tagType as PopulatedTagType)
      : null;

  return {
    id: tag._id.toString(),
    tagTypeId: populatedType
      ? populatedType._id.toString()
      : String(tag.tagType ?? ""),
    code: tag.code,
    label: tag.label,
    sortOrder: tag.sortOrder,
    isDefault: tag.isDefault,
    isActive: tag.isActive,
    type: populatedType
      ? {
          id: populatedType._id.toString(),
          code: populatedType.code,
          name: populatedType.name,
          isActive: populatedType.isActive,
        }
      : null,
    createdAt: tag.createdAt?.toISOString(),
    updatedAt: tag.updatedAt?.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();

    const tagTypeId = request.nextUrl.searchParams.get("tagTypeId")?.trim();
    const filter: Record<string, unknown> = {};

    if (tagTypeId) {
      if (!mongoose.isValidObjectId(tagTypeId)) {
        return NextResponse.json(
          { message: "Invalid tag type ID filter." },
          { status: 400 }
        );
      }
      filter.tagType = new mongoose.Types.ObjectId(tagTypeId);
    }

    const tags = await MultipurposeTag.find(filter)
      .populate("tagType", "code name isActive")
      .sort({ sortOrder: 1, label: 1 });

    return NextResponse.json({
      tags: tags.map((tag) => serializeSupportTag(tag as never)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = tagFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Invalid tag payload." },
        { status: 400 }
      );
    }

    if (!mongoose.isValidObjectId(parsed.data.tagTypeId)) {
      return NextResponse.json(
        { message: "Invalid tag type ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const tagType = await MultipurposeTagType.findById(parsed.data.tagTypeId);
    if (!tagType) {
      return NextResponse.json(
        { message: "Tag type not found." },
        { status: 404 }
      );
    }

    const derivedCode =
      parsed.data.code ||
      parsed.data.label.toLowerCase().trim().replace(/\s+/g, "_");

    if (!/^[a-z0-9_]+$/.test(derivedCode)) {
      return NextResponse.json(
        {
          message:
            "Derived code is invalid. Provide a code using letters, numbers, and underscores.",
        },
        { status: 400 }
      );
    }

    const existing = await MultipurposeTag.findOne({
      tagType: tagType._id,
      code: derivedCode,
    });
    if (existing) {
      return NextResponse.json(
        { message: "A tag with this code already exists in this tag type." },
        { status: 409 }
      );
    }

    if (parsed.data.isDefault) {
      await MultipurposeTag.updateMany(
        { tagType: tagType._id, isDefault: true },
        { $set: { isDefault: false } }
      );
    }

    const created = await MultipurposeTag.create({
      tagType: tagType._id,
      code: derivedCode,
      label: parsed.data.label,
      sortOrder: parsed.data.sortOrder,
      isDefault: parsed.data.isDefault,
      isActive: parsed.data.isActive,
    });

    const populated = await MultipurposeTag.findById(created._id).populate(
      "tagType",
      "code name isActive"
    );

    return NextResponse.json(
      { tag: serializeSupportTag((populated ?? created) as never) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
