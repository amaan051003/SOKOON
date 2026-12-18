
import mongoose from "mongoose";

const artistProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    artistName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },

    profileImage: {
      type: String,
      default: null
    },

    coverImage: {
      type: String,
      default: null
    },

    genres: {
      type: [String],
      default: []
    },

    isVerified: {
      type: Boolean,
      default: false
    },
    isProfileComplete: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const ArtistProfile = mongoose.model(
  "ArtistProfile",
  artistProfileSchema
);

export default ArtistProfile;
