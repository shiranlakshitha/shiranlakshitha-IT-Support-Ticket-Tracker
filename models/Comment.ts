import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const commentSchema = new Schema(
  {
    ticket: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

commentSchema.index({ ticket: 1, createdAt: 1 });

export type CommentDoc = InferSchemaType<typeof commentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Comment: Model<CommentDoc> =
  (mongoose.models.Comment as Model<CommentDoc>) ||
  mongoose.model<CommentDoc>("Comment", commentSchema);
