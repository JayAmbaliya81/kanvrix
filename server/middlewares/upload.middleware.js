import { error } from "console";
import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), "public/temp"))
  },
  filename: function (req, file, cb) {
    console.log("FILE: ", file)
    cb(null, `${Date.now()}-${file.originalname}`)
  },

})

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024  // 5MB
  },
  fileFilter: function (req, file, cb) {
    if (
      !file.mimetype.startsWith("image/") &&
      !file.mimetype.startsWith("video/")
    ) {
      return cb(new Error("Invalid file type"), false);
    }
    cb(null, true);
  }
})