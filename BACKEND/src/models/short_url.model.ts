import mongoose, { Schema, Types } from "mongoose";

export interface IShortUrl{
    full_url: string,
    short_url: string,
    clicks: number,
    user?: Types.ObjectId;
    customAlias: boolean;
    expiresAt: Date | null;
}

const shortUrlSchema = new Schema<IShortUrl>(
    {
        full_url: {type: String, required: true},
        short_url: {type: String, required: true, index: true, unique: true},
        clicks: {type: Number, required: true, default: 0},
        user: {type: Schema.Types.ObjectId, ref:"User"},
        customAlias: {type: Boolean, default: false},
        expiresAt: {type: Date, default: null},
    },
    {timestamps: true}
);

const shortUrl = mongoose.model<IShortUrl>("shortUrl", shortUrlSchema);
export default shortUrl;