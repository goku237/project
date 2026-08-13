import Attachment from "../models/attachment.model.js";
import auditLogger from "../utils/auditLogger.js";

/**
 * ADD ATTACHMENT (REAL FILE UPLOAD)
 */
export const addAttachment = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const attachment = await Attachment.create({
      bug: req.params.bugId,
      uploadedBy: req.user.id,
      filename: req.file.filename,
      fileUrl: `/uploads/bugs/${req.file.filename}`,
      fileType: req.file.mimetype
    });

    // 🔒 Audit log
    await auditLogger({
      action: "ADD_ATTACHMENT",
      entity: "Bug",
      entityId: req.params.bugId,
      performedBy: req.user.id,
      meta: {
        filename: req.file.originalname,
        size: req.file.size
      }
    });

    res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      attachment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET ATTACHMENTS BY BUG
 */
export const getAttachmentsByBug = async (req, res, next) => {
  try {
    const attachments = await Attachment.find({ bug: req.params.bugId })
      .populate("uploadedBy", "name email role");

    res.json({
      success: true,
      attachments
    });
  } catch (error) {
    next(error);
  }
};
