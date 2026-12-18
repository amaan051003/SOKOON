import uploadFile, { deleteFile } from "../services/storage.service.js";

import Music from "../models/music.model.js";
import ArtistProfile from "../models/artist.model.js";
const isValidMusicId = (id) => {
  return /^[a-f\d]{24}$/i.test(id);
};

export const createMusic = async (req, res) => {
  let uploadedFile = null;

  try {
    // Authentication check
    if (!req.user?.id || req.user.role !== "artist") {
      return res.status(403).json({
        success: false,
        message: "Only authenticated artists can upload music.",
      });
    }

    // File validation
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "Please select a music file.",
      });
    }

    if (!req.file.mimetype?.startsWith("audio/")) {
      return res.status(400).json({
        success: false,
        message: "Only audio files are allowed.",
      });
    }

    // Title validation
    const title =
      typeof req.body.title === "string" ? req.body.title.trim() : "";

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Music title is required.",
      });
    }

    if (title.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Music title cannot exceed 150 characters.",
      });
    }

    const genre =
      typeof req.body.genre === "string" ? req.body.genre.trim() : "";

    // Duration validation
    let duration = null;

    if (req.body.duration !== undefined && req.body.duration !== "") {
      duration = Number(req.body.duration);

      if (!Number.isFinite(duration) || duration < 0) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid duration.",
        });
      }
    }

    // Upload audio to ImageKit
    uploadedFile = await uploadFile(req.file);

    if (!uploadedFile?.url || !uploadedFile?.fileId) {
      throw new Error("ImageKit did not return valid file details.");
    }

    // Save music information in MongoDB
    const music = await Music.create({
      uri: uploadedFile.url,
      fileId: uploadedFile.fileId,
      title,
      artist: req.user.id,
      genre,
      duration,
      isPublished: false,
    });

    return res.status(201).json({
      success: true,
      message: "Music uploaded successfully.",
      data: {
        id: music._id,
        title: music.title,
        uri: music.uri,
        artist: music.artist,
        genre: music.genre,
        duration: music.duration,
        isPublished: music.isPublished,
        createdAt: music.createdAt,
      },
    });
  } catch (error) {
    console.error("[Music Controller] Upload Error:", error);

    // Remove ImageKit file if MongoDB creation failed
    if (uploadedFile?.fileId) {
      try {
        await deleteFile(uploadedFile.fileId);
      } catch (cleanupError) {
        console.error(
          "[Music Controller] ImageKit cleanup failed:",
          cleanupError,
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to upload music.",
    });
  }
};

export const getAllMusic = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );

    let filter = {
      isPublished: true,
    };

    // Artists can also see their own unpublished songs
    if (req.user.role === "artist") {
      filter = {
        $or: [{ isPublished: true }, { artist: req.user.id }],
      };
    }

    const [music, total] = await Promise.all([
      Music.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Music.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: music.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: music,
    });
  } catch (error) {
    console.error("[Music Controller] Get All Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve music.",
    });
  }
};

export const getMyMusic = async (req, res) => {
  try {
    const music = await Music.find({
      artist: req.user.id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: music.length,
      data: music,
    });
  } catch (error) {
    console.error("[Music Controller] Get My Music Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your music.",
    });
  }
};

export const getMusicById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidMusicId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid music ID.",
      });
    }

    const music = await Music.findById(id);

    if (!music) {
      return res.status(404).json({
        success: false,
        message: "Music not found.",
      });
    }

    // Unpublished music is visible only to its owner
    const isOwner =
      req.user.role === "artist" && music.artist.toString() === req.user.id;

    if (!music.isPublished && !isOwner) {
      return res.status(404).json({
        success: false,
        message: "Music not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: music,
    });
  } catch (error) {
    console.error("[Music Controller] Get By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve music.",
    });
  }
};

export const deleteMusic = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidMusicId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid music ID.",
      });
    }

    // Retrieve fileId because it is excluded by default
    const music = await Music.findById(id).select("+fileId");

    if (!music) {
      return res.status(404).json({
        success: false,
        message: "Music not found.",
      });
    }

    // Ownership validation
    if (music.artist.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete another artist's music.",
      });
    }

    // Delete audio from ImageKit
    if (music.fileId) {
      await deleteFile(music.fileId);
    }

    // Delete music record from MongoDB
    await Music.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Music deleted successfully.",
    });
  } catch (error) {
    console.error("[Music Controller] Delete Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete music.",
    });
  }
};

export const publishMusic = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidMusicId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid music ID.",
      });
    }

    const music = await Music.findById(id);

    if (!music) {
      return res.status(404).json({
        success: false,
        message: "Music not found.",
      });
    }

    // Check ownership
    if (music.artist.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot publish another artist's music.",
      });
    }

    if (music.isPublished) {
      return res.status(200).json({
        success: true,
        message: "Music is already published.",
        data: music,
      });
    }

    music.isPublished = true;
    await music.save();

    return res.status(200).json({
      success: true,
      message: "Music published successfully.",
      data: music,
    });
  } catch (error) {
    console.error("[Publish Music Error]:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to publish music.",
    });
  }
};

export const unpublishMusic = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidMusicId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid music ID.",
      });
    }

    const music = await Music.findById(id);

    if (!music) {
      return res.status(404).json({
        success: false,
        message: "Music not found.",
      });
    }

    // Check ownership
    if (music.artist.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot unpublish another artist's music.",
      });
    }

    if (!music.isPublished) {
      return res.status(200).json({
        success: true,
        message: "Music is already unpublished.",
        data: music,
      });
    }

    music.isPublished = false;
    await music.save();

    return res.status(200).json({
      success: true,
      message: "Music unpublished successfully.",
      data: music,
    });
  } catch (error) {
    console.error("[Unpublish Music Error]:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to unpublish music.",
    });
  }
};

export const getPublicMusic = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20),
    );

    const filter = { isPublished: true };

    const [music, total] = await Promise.all([
      Music.find(filter)
        .select("title uri artist coverImage duration genre createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Music.countDocuments(filter),
    ]);

    // Get all artist IDs from music
    const artistIds = [...new Set(music.map((song) => song.artist.toString()))];

    // Fetch corresponding artist profiles
    const profiles = await ArtistProfile.find({
      user: { $in: artistIds },
    })
      .select("user artistName profileImage coverImage isVerified")
      .lean();

    // Create a lookup map for artist profiles
    const profileMap = new Map(
      profiles.map((profile) => [profile.user.toString(), profile]),
    );

    // Attach artist details to each song
    const formattedMusic = music.map((song) => {
      const profile = profileMap.get(song.artist.toString());

      return {
        ...song,
        artist: {
          artistName: profile?.artistName || "Artist",
          profileImage: profile?.profileImage || null,
          coverImage: profile?.coverImage || null,
          isVerified: profile?.isVerified || false,
        },
      };
    });

    return res.status(200).json({
      success: true,
      message: "Published music retrieved successfully.",
      pagination: {
        total,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
      count: formattedMusic.length,
      data: formattedMusic,
    });
  } catch (error) {
    console.error("[Public Music API Error]:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve published music.",
    });
  }
};
