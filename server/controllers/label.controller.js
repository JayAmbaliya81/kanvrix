import { Label } from "../models/label.model.js";
import { Project } from "../models/project.model.js";
import { Organization } from "../models/organization.model.js";
import { ApiError, ApiResponse, asyncHandler } from "../utils/index.js";

const listLabels = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const {
        page = 1,
        limit = 20,
        query = "",
    } = req.query;

    const project = await Project.findOne({
        _id: projectId,
        archived: false,
    });

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    const limitValue = Math.min(parseInt(limit), 20);
    const skip = (parseInt(page) - 1) * limitValue;

    const match = {
        projectId,
    };

    if (query) {
        match.name = {
            $regex: query,
            $options: "i",
        };
    }

    const labels = await Label.find(match)
        .sort({
            name: 1,
        })
        .skip(skip)
        .limit(limitValue)
        .lean();

    const totalLabels = await Label.countDocuments(match);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    docs: labels,
                    totalDocs: totalLabels,
                    page: parseInt(page),
                    limit: limitValue,
                },
                "Labels fetched successfully"
            )
        );
});

const createLabel = asyncHandler(async (req, res) => {
    const {
        organizationId,
        projectId,
        name,
        color,
        description,
    } = req.body;

    const organization = await Organization.findById(
        organizationId
    );

    if (!organization) {
        throw new ApiError(
            404,
            "Organization does not exists"
        );
    }

    const project = await Project.findOne({
        _id: projectId,
        organizationId,
        archived: false,
    });

    if (!project) {
        throw new ApiError(
            404,
            "Project does not exists"
        );
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(
            403,
            "Unauthorized access"
        );
    }

    const existingLabel = await Label.findOne({
        projectId,
        name: name.trim().toLowerCase(),
    });

    if (existingLabel) {
        throw new ApiError(
            409,
            "Label already exists"
        );
    }

    const label = await Label.create({
        organizationId,
        projectId,
        name,
        color: color.toUpperCase(),
        description: description?.trim() || "",
        createdBy: req.user._id,
    });

    const createdLabel = await Label.findById(
        label._id
    ).lean();

    if (!createdLabel) {
        throw new ApiError(
            500,
            "Something went wrong while creating label"
        );
    }

    return res
        .status(201)
        .json(
            new ApiResponse(
                200,
                createdLabel,
                "Label created Successfully"
            )
        );
});
const findLabel = asyncHandler(async (req, res) => {
    const { labelId } = req.params;

    const label = await Label.findById(labelId).lean();

    if (!label) {
        throw new ApiError(404, "Label does not exists!!");
    }

    const project = await Project.findOne({
        _id: label.projectId,
        archived: false,
    }).select("managerId");

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                label,
                "Label fetched successfully"
            )
        );
});

const updateLabel = asyncHandler(async (req, res) => {
    const { labelId } = req.params;

    const {
        name,
        color,
        description,
    } = req.body;

    const label = await Label.findById(labelId);

    if (!label) {
        throw new ApiError(404, "Label does not exists!!");
    }

    const project = await Project.findOne({
        _id: label.projectId,
        archived: false,
    }).select("managerId");

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    }

    if (
        name &&
        name.trim().toLowerCase() !== label.name
    ) {
        const duplicateLabel = await Label.findOne({
            projectId: label.projectId,
            name: name.trim().toLowerCase(),
            _id: {
                $ne: labelId,
            },
        });

        if (duplicateLabel) {
            throw new ApiError(
                409,
                "Label already exists"
            );
        }
    }

    const updateFields = {};

    if (name !== undefined) {
        updateFields.name = name;
    }

    if (color !== undefined) {
        updateFields.color = color.toUpperCase();
    }

    if (description !== undefined) {
        updateFields.description = description;
    }

    updateFields.updatedBy = req.user._id;

    const updatedLabel = await Label.findByIdAndUpdate(
        labelId,
        {
            $set: updateFields,
        },
        {
            returnDocument: "after",
        }
    ).lean();

    if (!updatedLabel) {
        throw new ApiError(
            500,
            "Something went wrong while updating label"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedLabel,
                "Label updated Successfully"
            )
        );
});
const deleteLabel = asyncHandler(async (req, res) => {
    const { labelId } = req.params;

    const label = await Label.findById(labelId);

    if (!label) {
        throw new ApiError(404, "Label does not exists!!");
    }

    const project = await Project.findOne({
        _id: label.projectId,
        archived: false,
    }).select("managerId");

    if (!project) {
        throw new ApiError(404, "Project does not exists");
    }

    if (!project.managerId.equals(req.user._id)) {
        throw new ApiError(403, "Unauthorized access");
    }

    const deletedLabel = await Label.findByIdAndDelete(
        labelId
    ).lean();

    if (!deletedLabel) {
        throw new ApiError(
            500,
            "Something went wrong while deleting label"
        );
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                deletedLabel,
                "Label deleted Successfully"
            )
        );
});

export {
    listLabels,
    createLabel,
    findLabel,
    updateLabel,
    deleteLabel,
};