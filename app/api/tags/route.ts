import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { handleApiError } from "@/lib/api/serializers";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import {
  ensureTicketCategoriesSeeded,
  TICKET_CATEGORY_TYPE_CODE,
} from "@/lib/db/seed-tags";
import { MultipurposeTag } from "@/models/MultipurposeTag";
import { MultipurposeTagType } from "@/models/MultipurposeTagType";

const createTagSchema = z.object({
  typeCode: z.string().trim().min(2).default(TICKET_CATEGORY_TYPE_CODE),
  label: z.string().trim().min(2).max(50),
  code: z.string().trim().min(2).max(50).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    await ensureTicketCategoriesSeeded();

    const typeCode = request.nextUrl.searchParams
      .get("type")
      ?.trim()
      .toUpperCase();

    const typeFilter = typeCode
      ? { code: typeCode, isActive: true }
      : { isActive: true };

    const tagTypes = await MultipurposeTagType.find(typeFilter).sort({
      code: 1,
    });
    const typeIds = tagTypes.map((t) => t._id);

    const tags = await MultipurposeTag.find({
      tagType: { $in: typeIds },
      isActive: true,
    })
      .populate("tagType", "code name")
      .sort({ sortOrder: 1, label: 1 });

    return NextResponse.json({
      tags: tags.map((tag) => {
        const tagType = tag.tagType as unknown as {
          code?: string;
          name?: string;
        } | null;
        return {
          id: tag._id.toString(),
          code: tag.code,
          label: tag.label,
          sortOrder: tag.sortOrder,
          isDefault: tag.isDefault,
          type:
            tagType?.code && tagType?.name
              ? { code: tagType.code, name: tagType.name }
              : null,
        };
      }),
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
    const parsed = createTagSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Invalid tag payload." },
        { status: 400 }
      );
    }

    await connectDB();
    await ensureTicketCategoriesSeeded();

    const tagType = await MultipurposeTagType.findOne({
      code: parsed.data.typeCode.toUpperCase(),
      isActive: true,
    });
    if (!tagType) {
      return NextResponse.json(
        { message: "Tag type not found." },
        { status: 404 }
      );
    }

    const code = (
      parsed.data.code || parsed.data.label.toLowerCase().replace(/\s+/g, "_")
    ).toLowerCase();

    const existing = await MultipurposeTag.findOne({
      tagType: tagType._id,
      code,
    });
    if (existing) {
      return NextResponse.json(
        { message: "A tag with this code already exists." },
        { status: 409 }
      );
    }

    const tag = await MultipurposeTag.create({
      tagType: tagType._id,
      code,
      label: parsed.data.label,
      sortOrder: parsed.data.sortOrder ?? 99,
      isActive: true,
    });

    return NextResponse.json(
      {
        tag: {
          id: tag._id.toString(),
          code: tag.code,
          label: tag.label,
          sortOrder: tag.sortOrder,
          isDefault: tag.isDefault,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
