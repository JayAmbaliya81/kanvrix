import mongoose, { Schema } from 'mongoose';
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const userSchema = new Schema(
    {
        email: {
            type: String,
            required: [true,"Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            index: true
        },
        name: {
            type: String,
            required: [true,"Name is required"],
            trim: true,

        },
        role: {
            type: String,
            enum: {
                values: ['SUPER_ADMIN', 'OWNER', 'PROJECT_MANAGER', 'MEMBER'],
                message: 'Invalid Role value!!'
            },
            default:"MEMBER",
        },
        password: {
            type: String,
            required: [true, "Password is required"],
        },
        organizationId: {
            type: Schema.Types.ObjectId,
            ref: "Organization",
            default:null
        },
        status:{
            type:String,
            enum:['ACTIVE','INACTIVE'],
            default:"ACTIVE"
        },
        avatarUrl: {
            type: String, // cloudinary URL
            required: true,
        },

        avatar_publicId: {
            type: String, // cloudinary URL's public id
            required: true,
        },

        refreshToken: {
            type: String
        }
    }
    , {
        timestamps: true
    }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.statics.findActive = function () {
    return this.find({ status: 'ACTIVE' });
};

userSchema.methods.isOwner = function (ownerId) {
    return this._id?.equals(ownerId);
}

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password)
}

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            role: this.role
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

export const User = mongoose.model("User", userSchema);