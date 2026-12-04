import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const multipurposeTagSchema = new Schema(
  {
    tagType: {
      type: Schema.Types.ObjectId,
      ref: "MultipurposeTagType",
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

multipurposeTagSchema.index({ tagType: 1, code: 1 }, { unique: true });

export type MultipurposeTagDoc = InferSchemaType<
  typeof multipurposeTagSchema
> & { _id: mongoose.Types.ObjectId };

export const MultipurposeTag: Model<MultipurposeTagDoc> =
  (mongoose.models.MultipurposeTag as Model<MultipurposeTagDoc>) ||
  mongoose.model<MultipurposeTagDoc>(
    "MultipurposeTag",
    multipurposeTagSchema,
    "multipurpose_tags"
  );
