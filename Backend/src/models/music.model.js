import mongoose from "mongoose";

const musicSchema = new mongoose.Schema(
  {
    uri: {
      type: String,
      required: true,
      trim: true,
    },
    fileId: {
      type: String,
      required: true,
      select: false,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    coverImage: {
      type: String,
      default: null,
      trim: true,
    },

    duration: {
      type: Number,
      default: null,
      min: 0,
    },

    genre: {
      type: String,
      trim: true,
      default: "",
    },

    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

const Music = mongoose.model("Music", musicSchema);

export default Music;
