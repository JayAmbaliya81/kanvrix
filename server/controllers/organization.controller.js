import fs from "fs"
import { isValidObjectId } from "mongoose";
import { User } from "../models/user.model.js";
import { Organization } from '../models/organization.model.js';
import { ApiError, ApiResponse, asyncHandler } from "../utils/index.js";
import { uploadOnCloudinary } from "../config/cloudinary.js";

const listOrganizations = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 10,
        query = '',
        status = 'ACTIVE',
        sortBy = "createdAt",
        sortType = "desc",
    } = req.query

    const limitValue = Math.min(parseInt(limit), 20);
    const sortOrder = sortType === 'asc' ? 1 : -1;
    const allowedSortFields = ["name", "status", "createdAt", "updatedAt"]
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const matchStage = {}

    if (query) {
        matchStage.name = {
            $regex: query,
            $options: "i",
        }
    }

    if (status) {
        matchStage.status = status;
    }
    console.log(status);
    const Organizations = Organization.aggregate([
        {
            $match: matchStage
        },
        {
            $lookup: {
                from: "users",
                localField: "ownerId",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {
                        $project: {
                            name: 1,
                            email: 1,
                            avatarUrl: 1
                        }
                    }
                ]
            }

        },
        {
            $addFields: {
                owner: {
                    $first: "$owner"
                }
            }
        },
        {
            $sort: {
                [sortField]: sortOrder,
            },
        },
    ]);
    const options = {
        page: parseInt(page),
        limit: limitValue
    }
    const organizationList = await Organization.aggregatePaginate(Organizations, options);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                organizationList,
                "Organizations fetched successfully"
            )
        )
})

const createOrganization = asyncHandler(async (req, res) => {
    const logoLocalPath = req.files?.logo?.[0]?.path;

    try {
        const { name, slug, status, subscriptionPlan } = req.body;
        if ([name, slug, status, subscriptionPlan].some((field) => field?.trim() === "")
        ) {
            throw new ApiError(400, "All fields are required")
        }

        const existedOrganization = await Organization.findOne({ slug, ownerId: req.user._id })

        if (existedOrganization) {
            throw new ApiError(409, "Organization with slug and user already exists")
        }
        let logo;
        if (logoLocalPath) {
            logo = await uploadOnCloudinary(logoLocalPath, "image", {})

            if (!logo) {
                throw new ApiError(400, "logo file is not uploading");
            }
        }

        const organization = await Organization.create({
            name,
            slug,
            ownerId: req.user?._id,
            subscriptionPlan,
            logoUrl: logo?.secure_url || "",
            logo_publicId: logo?.public_id || "",
            status,
        })
        await User.findByIdAndUpdate(
            req.user._id,
            {
                $set: {
                    role: "OWNER",
                    organizationId: organization._id
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        const createdOrganization = await Organization.findById(organization._id).select("-logo_publicId");


        if (!createdOrganization) {
            throw new ApiError(500, "Something went wrong while creating organization")
        }

        console.log("Organization created Successfully!!");
        return res
            .status(201)
            .json(
                new ApiResponse(200, createdOrganization, "Organization created Successfully")
            )
    } catch (error) {
        if (logoLocalPath && fs.existsSync(logoLocalPath)) {
            fs.unlinkSync(logoLocalPath)
        }
        throw error;
    }

})

const findOrganization = asyncHandler(async (req, res) => {
    const { organizationId } = req.params;
    if (!organizationId?.trim()) {
        throw new ApiError(400, "OrganizationId is required (not provided)!!")
    }
    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }
    // const objectOrganizationId = new mongoose.Types.ObjectId(organizationId);
    const organization = await Organization.findById(organizationId).select("-logo_publicId");
    if (!organization) {
        throw new ApiError(404, "Organization does not exists!!")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(200, organization, "Organization fetched successfully")
        )

})

const updateOrganization = asyncHandler(async (req, res) => {
    const { organizationId } = req.params
    const { name, slug, subscriptionPlan, status } = req.body;
    const logoLocalPath = req.files?.logo?.[0]?.path;

    if (!organizationId?.trim()) {
        throw new ApiError(400, "OrganizationId is required (not provided)!!")
    }
    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is not valid!!")
    }

    if ([name, slug, subscriptionPlan, status].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }

    // find organization and update
    const organization = await Organization.findOneAndUpdate(
        {
            _id: organizationId,
            ownerId: req.user._id
        },
        {
            $set: {
                name,
                slug,
                subscriptionPlan,
                status
            }
        },
        {
            returnDocument: 'after'
        }
    )
    console.log(organization);
    if (!organization) {
        throw new ApiError(400, "Organization does not exists or unauthorized")
    }
    if (logoLocalPath && organization) {
        // const thumbnail = await uploadOnCloudinary(
        // no need to store it as it will not changes publicId and url 
        await uploadOnCloudinary(
            logoLocalPath,
            "image",
            {
                imagePublicId: organization.logo_publicId,
                overwrite: true,
                invalidate: true
            }
        )
    }

    return res
        .status(200)
        .json(new ApiResponse(200, organization, "Organization details updated successfully!!"))
})

const archiveOrganization = asyncHandler(async (req, res) => {

    const { organizationId } = req.params


    if (!organizationId?.trim()) {
        throw new ApiError(400, "OrganizationId is required (not provided)!!")
    }
    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is not valid!!")
    }

    // find organization and update
    const organization = await Organization.findOneAndUpdate(
        {
            _id: organizationId,
            ownerId: req.user._id
        },
        {
            $set: {
                status: 'ARCHIVED'
            }
        },
        {
            returnDocument: 'after'
        }
    )
    console.log(organization);
    if (!organization) {
        throw new ApiError(403, "Unauthorised(aceess denied)")
    }

    return res
        .status(200)
        .json(new ApiResponse(200, organization, "Organization Archived successfully!!"))
})

export {
    archiveOrganization,
    createOrganization,
    findOrganization,
    listOrganizations,
    updateOrganization
};
