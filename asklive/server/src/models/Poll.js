import mongoose from "mongoose";

const pollOptionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: [150, "Poll option must be at most 150 characters"],
    },
    votes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false },
);

const pollSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    question: {
      type: String,
      required: [true, "Poll question is required"],
      trim: true,
      maxlength: [300, "Poll question must be at most 300 characters"],
    },
    options: {
      type: [pollOptionSchema],
      validate: {
        validator: (options) => options.length >= 2 && options.length <= 6,
        message: "A poll must have between 2 and 6 options",
      },
    },
    voters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    isOpen: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Poll", pollSchema);

