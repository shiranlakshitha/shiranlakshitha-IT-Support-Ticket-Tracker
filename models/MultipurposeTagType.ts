import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const multipurposeTagTypeSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export type MultipurposeTagTypeDoc = InferSchemaType<
  typeof multipurposeTagTypeSchema
> & { _id: mongoose.Types.ObjectId };

export const MultipurposeTagType: Model<MultipurposeTagTypeDoc> =
  (mongoose.models.MultipurposeTagType as Model<MultipurposeTagTypeDoc>) ||
  mongoose.model<MultipurposeTagTypeDoc>(
    "MultipurposeTagType",
    multipurposeTagTypeSchema,
    "multipurpose_tag_types"
  );
