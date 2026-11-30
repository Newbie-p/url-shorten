import mongoose, { Schema } from "mongoose";

export interface IClickEvent {
  shortUrl: string;
  ip?: string;
  country: string;
  city: string;
  deviceType: string;
  browser: string;
  os: string;
}

const clickEventSchema = new Schema<IClickEvent>(
  {
    shortUrl: { type: String, required: true, index: true },
    ip: { type: String },
    country: { type: String, default: "unknown" },
    city: { type: String, default: "Unknown" },
    deviceType: { type: String, default: "Unknown" }, // mobile, desktop, tablet
    browser: { type: String, default: "Unknown" },
    os: { type: String, default: "Unknown" },
  },
  { timestamps: true }
);

const clickEvent = mongoose.model<IClickEvent>("ClickEvent", clickEventSchema);
export default clickEvent;