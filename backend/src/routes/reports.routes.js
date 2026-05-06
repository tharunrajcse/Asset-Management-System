import { Router } from "express";
import * as XLSX from "xlsx";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Request } from "../models/Request.js";

const router = Router();

router.get("/admin/summary", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const [total, pending, completed, departmentsAgg] = await Promise.all([
      Request.countDocuments({}),
      Request.countDocuments({ status: { $ne: "Completed" } }),
      Request.countDocuments({ status: "Completed" }),
      Request.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);
    res.json({
      total,
      pending,
      completed,
      departments: departmentsAgg.length,
      departmentCounts: departmentsAgg.map((d) => ({ department: d._id, count: d.count })),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/charts", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const [deptAgg, statusAgg] = await Promise.all([
      Request.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Request.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);
    const statusMap = Object.fromEntries(statusAgg.map((s) => [s._id, s.count]));
    res.json({
      byDepartment: deptAgg.map((d) => ({ department: d._id, count: d.count })),
      status: {
        pending: (statusMap["Pending"] ?? 0) + (statusMap["In Progress"] ?? 0),
        completed: statusMap["Completed"] ?? 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/monthly", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const items = await Request.aggregate([
      {
        $group: {
          _id: { y: { $year: "$created_at" }, m: { $month: "$created_at" } },
          count: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
          },
        },
      },
      { $sort: { "_id.y": 1, "_id.m": 1 } },
    ]);

    res.json(
      items.map((x) => ({
        year: x._id.y,
        month: x._id.m,
        count: x.count,
        completed: x.completed,
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.get("/admin/export.xlsx", requireAuth(), requireRole("admin"), async (req, res, next) => {
  try {
    const items = await Request.find({}).sort({ created_at: -1 }).lean();
    const rows = items.map((r) => ({
      "Request ID": r.request_id,
      Department: r.department,
      "Asset No": r.asset_no,
      "Holder Name": r.holder_name,
      Issue: r.issue_type,
      Date: new Date(r.created_at).toLocaleString(),
      Status: r.status,
      Remarks: r.remarks || "",
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Requests");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="asset-requests-${Date.now()}.xlsx"`
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.send(buf);
  } catch (err) {
    next(err);
  }
});

export default router;

