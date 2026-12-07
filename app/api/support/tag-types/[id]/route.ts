import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { handleApiError } from "@/lib/api/serializers";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { tagTypeFormSchema } from "@/lib/validations/tags";
import { MultipurposeTag } from "@/models/MultipurposeTag";
import { MultipurposeTagType } from "@/models/MultipurposeTagType";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid tag type ID." },
        { status: 400 }
      );
    }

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

    const tagType = await MultipurposeTagType.findById(id);
    if (!tagType) {
      return NextResponse.json(
        { message: "Tag type not found." },
        { status: 404 }
      );
    }

    const duplicate = await MultipurposeTagType.findOne({
      code: parsed.data.code,
      _id: { $ne: tagType._id },
    });
    if (duplicate) {
      return NextResponse.json(
        { message: "Another tag type with this code already exists." },
        { status: 409 }
      );
    }

    tagType.code = parsed.data.code;
    tagType.name = parsed.data.name;
    tagType.description = parsed.data.description;
    tagType.isActive = parsed.data.isActive;
    await tagType.save();

    const tagCount = await MultipurposeTag.countDocuments({
      tagType: tagType._id,
    });

    return NextResponse.json({
      tagType: {
        id: tagType._id.toString(),
        code: tagType.code,
        name: tagType.name,
        description: tagType.description ?? "",
        isActive: tagType.isActive,
        tagCount,
        createdAt: tagType.createdAt?.toISOString(),
        updatedAt: tagType.updatedAt?.toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid tag type ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const tagType = await MultipurposeTagType.findById(id);
    if (!tagType) {
      return NextResponse.json(
        { message: "Tag type not found." },
        { status: 404 }
      );
    }

    const hasTags = await MultipurposeTag.exists({ tagType: tagType._id });
    if (hasTags) {
      return NextResponse.json(
        {
          message:
            "Cannot delete a tag type that still has tags. Delete or move its tags first, or deactivate it instead.",
        },
        { status: 409 }
      );
    }

    await tagType.deleteOne();
    return NextResponse.json({ message: "Tag type deleted." });
  } catch (error) {
    return handleApiError(error);
  }
}
