import mongoose, { isValidObjectId } from "mongoose";
import { Project } from "../models/project.model.js";
import { Workspace } from "../models/workspace.model.js";
import { Organization } from "../models/organization.model.js";
import { ApiError, ApiResponse, asyncHandler } from "../utils/index.js";

/**
 * GET /workspaces/:workspaceId/projects
 */
const listProjects = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;

    const {
        page = 1,
        limit = 10,
        query = "",
        status,
        priority,
        visibility,
        managerId,
        archived,
        sortBy = "createdAt",
        sortType = "desc",
    } = req.query;

    if (!workspaceId?.trim()) {
        throw new ApiError(400, "workspaceId is required");
    }

    if (!isValidObjectId(workspaceId)) {
        throw new ApiError(400, "workspaceId is invalid");
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new ApiError(404, "Workspace does not exist");
    }

    const filter = {
        workspaceId: new mongoose.Types.ObjectId(workspaceId),
    };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (visibility) filter.visibility = visibility;

    if (managerId) {
        if (!isValidObjectId(managerId)) {
            throw new ApiError(400, "managerId is invalid");
        }

        filter.managerId = managerId;
    }

    if (archived !== undefined) {
        filter.archived = archived === "true";
    }

    if (query.trim()) {
        filter.$or = [
            {
                title: {
                    $regex: query,
                    $options: "i",
                },
            },
            {
                slug: {
                    $regex: query,
                    $options: "i",
                },
            },
            {
                description: {
                    $regex: query,
                    $options: "i",
                },
            },
        ];
    }

    const allowedSortFields = [
        "title",
        "status",
        "priority",
        "createdAt",
        "updatedAt",
        "deadline",
        "startDate",
    ];

    const sortField = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt";

    const sortOrder = sortType === "asc" ? 1 : -1;

    const pageNumber = Math.max(parseInt(page), 1);
    const limitNumber = Math.max(parseInt(limit), 1);

    const skip = (pageNumber - 1) * limitNumber;

    const [projects, totalDocuments] = await Promise.all([
        Project.find(filter)
            .sort({
                [sortField]: sortOrder,
            })
            .skip(skip)
            .limit(limitNumber)
            .populate("managerId", "fullName username avatar")
            .populate("teamMembers", "fullName username avatar"),

        Project.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalDocuments / limitNumber);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                docs: projects,
                totalDocs: totalDocuments,
                totalPages,
                page: pageNumber,
                limit: limitNumber,
                hasNextPage: pageNumber < totalPages,
                hasPrevPage: pageNumber > 1,
            },
            "Projects fetched successfully"
        )
    );
});
/**
 * POST /workspaces/:workspaceId/projects
 */
const createProject = asyncHandler(async (req, res) => {
    const { workspaceId } = req.params;

    if (!workspaceId?.trim()) {
        throw new ApiError(400, "workspaceId is required");
    }

    if (!isValidObjectId(workspaceId)) {
        throw new ApiError(400, "workspaceId is invalid");
    }

    const {
        managerId,
        title,
        slug,
        description,
        status,
        priority,
        visibility,
        startDate,
        deadline,
        teamMembers,
    } = req.body;

    if (
        [managerId, title, slug].some(
            (field) => field?.toString().trim() === ""
        )
    ) {
        throw new ApiError(400, "All required fields are required");
    }

    if (!isValidObjectId(managerId)) {
        throw new ApiError(400, "managerId is invalid");
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
        throw new ApiError(404, "Workspace does not exist");
    }

    const organization = await Organization.findById(
        workspace.organizationId
    );

    if (!organization) {
        throw new ApiError(404, "Organization does not exist");
    }

    if (!organization.ownerId.equals(req.user?._id)) {
        throw new ApiError(401, "Unauthorized access");
    }

    const existedProject = await Project.findOne({
        organizationId: workspace.organizationId,
        workspaceId,
        slug,
    });

    if (existedProject) {
        throw new ApiError(
            409,
            "Project with same slug already exists in this workspace"
        );
    }

    let members = [];

    if (Array.isArray(teamMembers)) {
        const invalidMember = teamMembers.find(
            (id) => !isValidObjectId(id)
        );

        if (invalidMember) {
            throw new ApiError(400, "Invalid team member id");
        }

        members = teamMembers;
    }

    const project = await Project.create({
        organizationId: workspace.organizationId,
        workspaceId,
        managerId,
        title,
        slug,
        description: description?.trim() || "",
        status,
        priority,
        visibility,
        startDate: startDate || null,
        deadline: deadline || null,
        teamMembers: members,
        createdBy: req.user?._id,
    });

    const createdProject = await Project.findById(project._id)
        .populate("managerId", "fullName username avatar")
        .populate("teamMembers", "fullName username avatar");

    if (!createdProject) {
        throw new ApiError(
            500,
            "Something went wrong while creating project"
        );
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            createdProject,
            "Project created successfully"
        )
    );
});
/**
 * GET /projects/:projectId
 */
const findProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    if (!projectId?.trim()) {
        throw new ApiError(400, "projectId is required");
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(400, "projectId is invalid");
    }

    const project = await Project.findById(projectId)
        .populate("managerId", "fullName username avatar")
        .populate("teamMembers", "fullName username avatar")
        .populate("workspaceId", "name slug");

    if (!project) {
        throw new ApiError(404, "Project does not exist");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            project,
            "Project fetched successfully"
        )
    );
});


/**
 * PATCH /projects/:projectId
 */
const updateProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    if (!projectId?.trim()) {
        throw new ApiError(400, "projectId is required");
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(400, "projectId is invalid");
    }

    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project does not exist");
    }

    const organization = await Organization.findById(
        project.organizationId
    );

    if (!organization) {
        throw new ApiError(404, "Organization does not exist");
    }

    if (!organization.ownerId.equals(req.user?._id)) {
        throw new ApiError(401, "Unauthorized access");
    }

    const {
        managerId,
        title,
        slug,
        description,
        status,
        priority,
        visibility,
        startDate,
        deadline,
        teamMembers,
    } = req.body;

    if (managerId && !isValidObjectId(managerId)) {
        throw new ApiError(400, "managerId is invalid");
    }

    if (
        slug &&
        slug !== project.slug
    ) {
        const existedProject = await Project.findOne({
            _id: { $ne: projectId },
            organizationId: project.organizationId,
            workspaceId: project.workspaceId,
            slug,
        });

        if (existedProject) {
            throw new ApiError(
                409,
                "Project with same slug already exists"
            );
        }
    }

    if (title !== undefined) project.title = title;
    if (slug !== undefined) project.slug = slug;
    if (description !== undefined) project.description = description;
    if (managerId !== undefined) project.managerId = managerId;
    if (status !== undefined) project.status = status;
    if (priority !== undefined) project.priority = priority;
    if (visibility !== undefined) project.visibility = visibility;
    if (startDate !== undefined) project.startDate = startDate;
    if (deadline !== undefined) project.deadline = deadline;

    if (Array.isArray(teamMembers)) {
        project.teamMembers = teamMembers;
    }

    project.updatedBy = req.user?._id;

    await project.save();

    const updatedProject = await Project.findById(projectId)
        .populate("managerId", "fullName username avatar")
        .populate("teamMembers", "fullName username avatar")
        .populate("workspaceId", "name slug");

    return res.status(200).json(
        new ApiResponse(
            200,
            updatedProject,
            "Project updated successfully"
        )
    );
});

/**
 * DELETE /projects/:projectId
 */
const archiveProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    if (!projectId?.trim()) {
        throw new ApiError(400, "projectId is required");
    }

    if (!isValidObjectId(projectId)) {
        throw new ApiError(400, "projectId is invalid");
    }

    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project does not exist");
    }

    const organization = await Organization.findById(
        project.organizationId
    );

    if (!organization) {
        throw new ApiError(404, "Organization does not exist");
    }

    if (!organization.ownerId.equals(req.user?._id)) {
        throw new ApiError(401, "Unauthorized access");
    }

    project.archived = true;
    project.status = "ARCHIVED";
    project.updatedBy = req.user?._id;

    await project.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            project,
            "Project archived successfully"
        )
    );
});

export {
    listProjects,
    createProject,
    findProject,
    updateProject,
    archiveProject,
};