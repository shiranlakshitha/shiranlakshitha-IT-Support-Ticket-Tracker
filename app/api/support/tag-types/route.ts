import { NextResponse } from "next/server";

import { handleApiError } from "@/lib/api/serializers";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { tagTypeFormSchema } from "@/lib/validations/tags";
import { MultipurposeTag } from "@/models/MultipurposeTag";
import {
  MultipurposeTagType,
  type MultipurposeTagTypeDoc,
} from "@/models/MultipurposeTagType";

function serializeTagType(
  tagType: MultipurposeTagTypeDoc,
  tagCount = 0
) {
  return {
    id: tagType._id.toString(),
    code: tagType.code,
    name: tagType.name,
    description: tagType.description ?? "",
    isActive: tagType.isActive,
    tagCount,
    createdAt: tagType.createdAt?.toISOString(),
    updatedAt: tagType.updatedAt?.toISOString(),
  };
}

export async function GET() {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();

    const [tagTypes, tagCounts] = await Promise.all([
      MultipurposeTagType.find().sort({ code: 1 }),
      MultipurposeTag.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$tagType", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      tagCounts.map((entry) => [String(entry._id), entry.count])
    );

    return NextResponse.json({
      tagTypes: tagTypes.map((tagType) =>
        serializeTagType(tagType, countMap.get(tagType._id.toString()) ?? 0)
      ),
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
    const parsed = tagTypeFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message || "Invalid tag type payload.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await MultipurposeTagType.findOne({
      code: parsed.data.code,
    });
    if (existing) {
      return NextResponse.json(
        { message: "A tag type with this code already exists." },
        { status: 409 }
      );
    }

    const created = await MultipurposeTagType.create({
      code: parsed.data.code,
      name: parsed.data.name,
      description: parsed.data.description,
      isActive: parsed.data.isActive,
    });

    return NextResponse.json(
      { tagType: serializeTagType(created, 0) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
