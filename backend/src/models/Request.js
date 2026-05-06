import mongoose from "mongoose";

const RequestSchema = new mongoose.Schema(
  {
    request_id: { type: String, required: true, unique: true, index: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    department: { type: String, required: true, trim: true },
    asset_no: { type: String, required: true, trim: true },
    asset_type: { type: String, required: true, trim: true },
    component: { type: String, trim: true, default: "" },
    holder_name: { type: String, required: true, trim: true },
    issue_type: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
      index: true,
    },
    remarks: { type: String, default: "" },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

export const Request = mongoose.model("Request", RequestSchema);

