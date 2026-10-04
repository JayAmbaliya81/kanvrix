import { v2 as cloudinary } from "cloudinary";
import fs from "fs"
import { ApiError } from "../utils/index.js";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadOnCloudinary = async (
    localFilePath,
    resource_type = "auto",
    {
        imagePublicId = null,
        overwrite = false,
        invalidate = false
    } = {}
) => {
    try {
        if (!localFilePath) return null
        const response = await cloudinary.uploader.upload(
            localFilePath,
            {
                resource_type,
                public_id: imagePublicId,
                overwrite,
                invalidate,
                folder: process.env.CLOUDINARY_FOLDER
            },
        )
        console.log("file has been uploaded/updated on cloudinary");
        return response;
    }
    catch (error) {
        console.log("ERROR while uploading/updating on cloudinary : ", error);
        throw new ApiError(500, "Cloudinary upload failed");
    }
    finally{
         if (localFilePath && fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
    }
}

const deleteOnCloudinary = async (
    publicId,
    {
        resource_type = "video"
    } = {}
) => {
    try {
        const result = await cloudinary.uploader.destroy(
            publicId,
            {
                resource_type,
                invalidate: true
            }
        );

        if (!result) {
            throw new ApiError(400, "Deletion from cloudinary failed");
        }

        if (result.result !== "ok") {
            console.log("Cloudinary delete failed:", result);
            return null;
        }
        return result;
    } catch (error) {
        console.log("ERROR while deleting on cloudinary : ", error);
        throw new ApiError(500, "Cloudinary Delete failed");
    }
}

export {
    uploadOnCloudinary,
    deleteOnCloudinary
    // updateImageOnCloudinary
}