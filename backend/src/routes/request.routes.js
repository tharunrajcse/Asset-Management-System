import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Request } from "../models/Request.js";
import { generateRequestId } from "../utils/requestId.js";

const router = Router();

const ASSET_TYPES = ["Laptop", "CPU", "Server", "Monitor", "Switch", "LAN", "Ports"];
const COMPLEX_ASSETS = new Set(["Laptop", "CPU", "Server"]);
const COMPONENTS_BY_ASSET_TYPE = {
  Laptop: ["RAM", "SSD", "Battery", "NIC Card"],
  CPU: ["RAM", "Motherboard", "SMPS", "HDD"],
  Server: ["Storage", "Network Card", "Power Unit"],
};

const COMMON_ISSUE_TYPES = ["Not Working", "Power Issue", "Connectivity Issue", "Physical Damage"];

const createSchema = z
  .object({
    department: z.string().min(1),
    asset_no: z.string().min(1),
    asset_type: z.enum(ASSET_TYPES),
    component: z.string().optional().default(""),
    holder_name: z.string().min(1),
    issue_type: z.enum(COMMON_ISSUE_TYPES),
    description: z.string().optional().default(""),
  })
  .superRefine((val, ctx) => {
    const isComplex = COMPLEX_ASSETS.has(val.asset_type);
    if (isComplex) {
      const allowed = COMPONENTS_BY_ASSET_TYPE[val.asset_type] ?? [];
      if (!val.component || val.component.trim().length === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["component"], message: "Component is required for complex assets" });
      } else if (!allowed.includes(val.component)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["component"], message: "Invalid component for selected asset type" });
      }
    }
  });

router.post("/", requireAuth(), requireRole("user"), async (req, res, next) => {
  try {
    const body = createSchema.parse(req.body);
    const doc = await Request.create({
      request_id: generateRequestId(),
      user_id: req.user.id,
      department: body.department,
      asset_no: body.asset_no,
      asset_type: body.asset_type,
      component: COMPLEX_ASSETS.has(body.asset_type) ? body.component : "",
      holder_name: body.holder_name,
      issue_type: body.issue_type,
      description: body.description ?? "",
      status: "Pending",
      remarks: "",
    });
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.get("/mine", requireAuth(), requireRole("user"), async (req, res, next) => {
  try {
    const items = await Request.find({ user_id: req.user.id })
      .sort({ created_at: -1 })
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get("/mine/summary", requireAuth(), requireRole("user"), async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [total, pending, completed] = await Promise.all([
      Request.countDocuments({ user_id: userId }),
      Request.countDocuments({ user_id: userId, status: { $ne: "Completed" } }),
      Request.countDocuments({ user_id: userId, status: "Completed" }),
    ]);
    res.json({ total, pending, completed });
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const items = await Request.find({})
      .sort({ created_at: -1 })
      .populate("user_id", "name email department")
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

const updateSchema = z.object({
  status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
  remarks: z.string().optional(),
});

router.patch("/:id", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const body = updateSchema.parse(req.body);
    const updated = await Request.findByIdAndUpdate(
      req.params.id,
      { $set: { ...body } },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ message: "Request not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;

