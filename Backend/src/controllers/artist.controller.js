import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import ArtistProfile from "../models/artist.model.js";
import mongoose from "mongoose";
import  uploadImage  from "../services/storage.service.js";
async function registerArtist(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await userModel.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password , 10)
    
    let user;

try {
  
  user = await userModel.create({
    name: name,
    email: normalizedEmail,
    password: hashedPassword,
    role: "artist"
  });

  await ArtistProfile.create({
    user: user._id
  });

} catch (error) {


  if (user?._id) {
    try {
      await userModel.deleteOne({ _id: user._id });
    } catch (rollbackError) {
      console.error("User rollback failed:", rollbackError);
    }
  }

  throw error;
}
    const token = jwt.sign(
        {
        id: user._id,
        role: user.role
      },
      process.env.JWTSECRET,
      {
        expiresIn: "7d"
      }
    )
    res.cookie("token",token,{
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    })
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

}
    catch(error){
        console.error("Registration Error:", error);
        return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
    }
}

async function editArtistProfile(req, res) {
  try {
    // 1. Get authenticated artist ID
    const artistId = req.user.id;

    // 2. Find existing artist profile
    const artistProfile = await ArtistProfile.findOne({
      user: artistId
    });

    if (!artistProfile) {
      return res.status(404).json({
        success: false,
        message: "Artist profile not found"
      });
    }

    const { artistName, bio } = req.body;

    // 3. Update artist name
    if (artistName !== undefined) {
      if (
        typeof artistName !== "string" ||
        artistName.trim().length < 2 ||
        artistName.trim().length > 80
      ) {
        return res.status(400).json({
          success: false,
          message: "Artist name must be between 2 and 80 characters"
        });
      }

      artistProfile.artistName = artistName.trim();
    }

    // 4. Update bio
    if (bio !== undefined) {
      if (
        typeof bio !== "string" ||
        bio.trim().length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Bio must not exceed 1000 characters"
        });
      }

      artistProfile.bio = bio.trim();
    }

    // 5. Update genres
    if (req.body.genres !== undefined) {
      let genres = req.body.genres;

      // Handle multipart/form-data JSON string
      if (typeof genres === "string") {
        try {
          genres = JSON.parse(genres);
        } catch {
          return res.status(400).json({
            success: false,
            message: "Invalid genres format"
          });
        }
      }

      if (
        !Array.isArray(genres) ||
        !genres.every(
          genre =>
            typeof genre === "string" &&
            genre.trim().length > 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Genres must be an array of valid strings"
        });
      }

      artistProfile.genres = [
        ...new Set(genres.map(genre => genre.trim()))
      ];
    }

    // 6. Upload profile image
    if (req.files?.profileImage?.[0]) {
      const uploadedProfile = await uploadImage(
        req.files.profileImage[0]
      );

      artistProfile.profileImage = uploadedProfile.url;
    }

    // 7. Upload cover image
    if (req.files?.coverImage?.[0]) {
      const uploadedCover = await uploadImage(
        req.files.coverImage[0]
      );

      artistProfile.coverImage = uploadedCover.url;
    }

    // 8. Calculate profile completion
    const isProfileComplete =
      artistProfile.artistName.trim().length >= 2 &&
      artistProfile.bio.trim().length > 0 &&
      artistProfile.genres.length > 0 &&
      Boolean(artistProfile.profileImage);

    artistProfile.isProfileComplete = isProfileComplete;

    // 9. Save updated profile
    await artistProfile.save();

    // 10. Return response
    return res.status(200).json({
      success: true,
      message: "Artist profile updated successfully",
      profile: artistProfile
    });

  } catch (error) {
    console.error("Edit Artist Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update artist profile"
    });
  }
}

async function getArtistProfile(req, res) {
  try {
    const artistProfile = await ArtistProfile.findOne({
      user: req.user.id
    }).populate("user", "name email");

    if (!artistProfile) {
      return res.status(404).json({
        success: false,
        message: "Artist profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Artist profile fetched successfully",
      profile: artistProfile
    });

  } catch (error) {
    console.error("Get Artist Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch artist profile"
    });
  }
}

export {registerArtist, editArtistProfile, getArtistProfile};