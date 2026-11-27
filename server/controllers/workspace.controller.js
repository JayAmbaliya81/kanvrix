import { ApiError, ApiResponse, asyncHandler } from "../utils/index.js";
import { Workspace } from '../models/workspace.model.js'
import mongoose, { isValidObjectId } from "mongoose";
import { Organization } from "../models/organization.model.js";
import { uploadOnCloudinary } from "../config/cloudinary.js";
import fs from "fs";

const listWorkspaces = asyncHandler(async (req, res) => {
    const { organizationId } = req.params;

    const {
        page = 1,
        limit = 10,
        query = "",
        visibility,
        sortBy = "createdAt",
        sortType = "desc",
    } = req.query;

    if (!organizationId?.trim()) {
        throw new ApiError(400, "OrganizationId is required");
    }

    if (!isValidObjectId(organizationId)) {
        throw new ApiError(400, "OrganizationId is invalid");
    }

    const pageValue = Math.max(parseInt(page, 10) || 1, 1);
    const limitValue = Math.min(
        Math.max(parseInt(limit, 10) || 10, 1),
        10
    );

    const sortOrder = sortType === "asc" ? 1 : -1;

    const allowedSortFields = [
        "name",
        "visibility",
        "createdAt",
        "updatedAt",
    ];

    const sortField = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt";

    const matchStage = {
        organizationId: new mongoose.Types.ObjectId(
            organizationId
        ),
    };

    // Optional visibility filter
    if (visibility && visibility !== "ALL") {
        if (!["PRIVATE", "PUBLIC"].includes(visibility)) {
            throw new ApiError(400, "Invalid visibility");
        }

        matchStage.visibility = visibility;
    }

    // Optional search filter
    if (typeof query !== "string") {
        throw new ApiError(400, "Invalid search query");
    }

    if (query.trim()) {
        const search = query.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        matchStage.$or = [
            { name: { $regex: search, $options: "i" } },
            { slug: { $regex: search, $options: "i" } },
        ];
    }

    const workspaces = Workspace.aggregate([
        {
            $match: matchStage,
        },
        {
            $sort: {
                [sortField]: sortOrder,
                _id: 1,
            },
        },
    ]);

    const workspaceList = await Workspace.aggregatePaginate(
        workspaces,
        {
            page: pageValue,
            limit: limitValue,
        }
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            workspaceList,
            "Workspaces fetched successfully"
        )
    );
});


const createWorkspace = asyncHandler(async (req, res) => {
    const { organizationId } = req.params;
    const iconLocalPath = req.files?.icon?.[0]?.path;
    try {
        const { name, slug, description, color, visibility } = req.body;
        if ([name, organizationId, slug].some((field) => field?.trim() === "")) {
            throw new ApiError(400, "All fields are required")
        }
        if (!isValidObjectId(organizationId)) {
            throw new ApiError(400, "OrganizationId is invalid");
        }
        const existedWorkspace = await Workspace.findOne({
            organizationId,
            slug
        })
        if (existedWorkspace) {
            throw new ApiError(409, "Workspace with slug and Organization already exists")
        }
        let icon;
        if (iconLocalPath) {
            icon = await uploadOnCloudinary(iconLocalPath, "image", {})
            if (!icon) {
                throw new ApiError(400, "Icon file is not uploading");
            }
        }
        const organization = await Organization.findById(organizationId);
        if (!organization?.ownerId.equals(req.user?._id)) {
            throw new ApiError(401, "Unauthorized access")
        }
        const workspace = await Workspace.create({
            organizationId,
            name,
            slug,
            description: description?.trim() || "",
            icon: icon?.secure_url || "",
            color: color || "#3B82F6",
            visibility,
            createdBy: req.user?._id,
        })

        const createdWorkspace = await Workspace.findById(workspace?._id);
        if (!createdWorkspace) {
            throw new ApiError(500, "Something went wrong while creating Workspace")
        }
        console.log("Workspace created Successfully!!");
        return res
            .status(201)
            .json(
                new ApiResponse(200, createdWorkspace, "Workspace created Successfully")
            )
    } catch (error) {
        if (iconLocalPath && fs.existsSync(iconLocalPath)) {
            fs.unlinkSync(iconLocalPath)
        }
        throw error;
    }
})



const findWorkspace = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;
    if (!workspaceId?.trim()) {
        throw new ApiError(400, "workspaceId is required (not provided)!!")
    }
    if (!isValidObjectId(workspaceId)) {
        throw new ApiError(400, "workspaceId is invalid");
    }
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
        throw new ApiError(404, "Workspace does not exists!!");
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200,
                workspace,
                "Workspace fetched successfully"
            )
        )
})


const updateWorkspace = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;
    const { name, slug, description, color, visibility } = req.body;
    if (!workspaceId?.trim()) {
        throw new ApiError(400, "WorkspaceId is required (not provided)!!")
    }
    if (!isValidObjectId(workspaceId)) {
        throw new ApiError(400, "WorkspaceId is not valid!!")
    }

    if ([name, slug, description, color, visibility].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }
    const workspace = await Workspace.findByIdAndUpdate(
        workspaceId,
        {
            $set: {
                name,
                slug,
                description,
                color,
                visibility
            }
        },
        {
            returnDocument: 'after'
        }
    )
    console.log(workspace);
    if (!workspace) {
        throw new ApiError(400, "workspace does not exists");
    }
    return res
        .status(200)
        .json(new ApiResponse(
            200,
            workspace,
            "Workspace updated Successfully!!")
        )
})


const archiveWorkspace = asyncHandler(async (req, res) => {
    // TODO: modify model of workspace during implementation
    return res.status(200).json(new ApiResponse(201, "implementation not completed"))
})

export {
    listWorkspaces,
    createWorkspace,
    findWorkspace,
    updateWorkspace,
    archiveWorkspace,
}