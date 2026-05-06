import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Request } from "../models/Request.js";

const router = Router();

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Latest activity per asset_no drives current holder, configuration snapshot, and last update. */
router.get("/search", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const q = String(req.query.q ?? "").trim();
    if (q.length === 0) {
      return res.json([]);
    }

    const regex = new RegExp(escapeRegex(q), "i");

    const rows = await Request.aggregate([
      { $match: { asset_no: regex } },
      { $sort: { updated_at: -1 } },
      {
        $group: {
          _id: "$asset_no",
          doc: { $first: "$$ROOT" },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
      {
        $project: {
          _id: 0,
          asset_no: "$_id",
          current_holder_name: "$doc.holder_name",
          last_updated_at: "$doc.updated_at",
          configuration: {
            asset_type: "$doc.asset_type",
            component: "$doc.component",
            department: "$doc.department",
          },
        },
      },
    ]);

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get("/detail", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const assetNo = String(req.query.asset_no ?? "").trim();
    if (!assetNo) {
      return res.status(400).json({ message: "asset_no is required" });
    }

    const items = await Request.find({ asset_no: assetNo })
      .sort({ updated_at: -1 })
      .select(
        "request_id holder_name issue_type status remarks description asset_type component department created_at updated_at"
      )
      .lean();

    if (items.length === 0) {
      return res.status(404).json({ message: "No requests found for this asset" });
    }

    const latest = items[0];

    res.json({
      asset_no: assetNo,
      current_holder_name: latest.holder_name,
      last_updated_at: latest.updated_at,
      configuration: {
        asset_type: latest.asset_type,
        component: latest.component || "—",
        department: latest.department,
      },
      total_requests: items.length,
      history: items.map((r) => ({
        request_id: r.request_id,
        holder_name: r.holder_name,
        issue_type: r.issue_type,
        status: r.status,
        remarks: r.remarks || "",
        description: r.description || "",
        created_at: r.created_at,
        updated_at: r.updated_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
