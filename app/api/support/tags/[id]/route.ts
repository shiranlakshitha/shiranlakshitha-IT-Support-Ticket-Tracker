import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { handleApiError } from "@/lib/api/serializers";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { tagFormSchema } from "@/lib/validations/tags";
import { MultipurposeTag } from "@/models/MultipurposeTag";
import { MultipurposeTagType } from "@/models/MultipurposeTagType";
import { Ticket } from "@/models/Ticket";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "Invalid tag ID." }, { status: 400 });
    }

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

    const [tag, tagType] = await Promise.all([
      MultipurposeTag.findById(id),
      MultipurposeTagType.findById(parsed.data.tagTypeId),
    ]);

    if (!tag) {
      return NextResponse.json({ message: "Tag not found." }, { status: 404 });
    }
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

    const duplicate = await MultipurposeTag.findOne({
      tagType: tagType._id,
      code: derivedCode,
      _id: { $ne: tag._id },
    });
    if (duplicate) {
      return NextResponse.json(
        { message: "Another tag with this code already exists in this type." },
        { status: 409 }
      );
    }

    if (parsed.data.isDefault) {
      await MultipurposeTag.updateMany(
        { tagType: tagType._id, _id: { $ne: tag._id }, isDefault: true },
        { $set: { isDefault: false } }
      );
    }

    tag.tagType = tagType._id;
    tag.code = derivedCode;
    tag.label = parsed.data.label;
    tag.sortOrder = parsed.data.sortOrder;
    tag.isDefault = parsed.data.isDefault;
    tag.isActive = parsed.data.isActive;
    await tag.save();

    const populated = await MultipurposeTag.findById(tag._id).populate(
      "tagType",
      "code name isActive"
    );
    const populatedType =
      populated?.tagType &&
      typeof populated.tagType === "object" &&
      "code" in populated.tagType
        ? (populated.tagType as unknown as {
            _id: mongoose.Types.ObjectId;
            code: string;
            name: string;
            isActive: boolean;
          })
        : null;

    return NextResponse.json({
      tag: {
        id: tag._id.toString(),
        tagTypeId: tagType._id.toString(),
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
      return NextResponse.json({ message: "Invalid tag ID." }, { status: 400 });
    }

    await connectDB();

    const tag = await MultipurposeTag.findById(id);
    if (!tag) {
      return NextResponse.json({ message: "Tag not found." }, { status: 404 });
    }

    const inUse = await Ticket.exists({
      $or: [
        { category: tag._id },
        { priority: tag._id },
        { status: tag._id },
      ],
    });
    if (inUse) {
      return NextResponse.json(
        {
          message:
            "This tag is referenced by existing tickets. Deactivate it instead of deleting.",
        },
        { status: 409 }
      );
    }

    await tag.deleteOne();
    return NextResponse.json({ message: "Tag deleted." });
  } catch (error) {
    return handleApiError(error);
  }
}
