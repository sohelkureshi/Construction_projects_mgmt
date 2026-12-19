const express = require("express");
const router = express.Router();
const authorize = require("../middleware/authorize");
const controller = require("../controllers/projectController");
const workspace = require("../controllers/workspaceController");
const admin = require("../controllers/adminController");
const allRoles = ["guest", "engineer", "contractor", "manager", "senior-manager", "admin"];

router.get("/auth/me", authorize(allRoles), (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } });
});
router.get("/projects", authorize(allRoles), controller.list);
router.get("/projects/:id/progress", authorize(allRoles), workspace.listProgress);
router.post("/projects/:id/progress", authorize(["engineer", "contractor", "admin"]), workspace.createProgress);
router.patch("/projects/:id/progress/:progressId", authorize(["engineer", "contractor", "admin"]), workspace.updateProgress);
router.get("/projects/:id/bills", authorize(allRoles), workspace.listBills);
router.post("/projects/:id/bills", authorize(["engineer", "contractor", "admin"]), workspace.createBill);
router.patch("/projects/:id/bills/:billId", authorize(["contractor", "senior-manager", "manager", "admin"]), workspace.updateBill);
router.patch("/projects/:id/bills/:billId/approval", authorize(["senior-manager", "admin"]), workspace.updateBillStatus);
router.get("/projects/:id/comments", authorize(allRoles), workspace.listComments);
router.post("/projects/:id/comments", authorize(["engineer", "contractor", "senior-manager", "manager", "admin"]), workspace.createComment);
router.get("/projects/:id/documents", authorize(allRoles), workspace.listDocuments);
router.post("/projects/:id/documents/drawings", authorize(["engineer", "contractor", "senior-manager", "manager", "admin"]), workspace.addDrawing);
router.post("/projects/:id/documents/tenders", authorize(["engineer", "contractor", "senior-manager", "manager", "admin"]), workspace.addTender);
router.get("/projects/:id", authorize(allRoles), controller.get);
router.post("/projects", authorize(["contractor", "manager", "admin"]), controller.create);
router.patch("/projects/:id", authorize(["contractor", "manager", "admin"]), controller.update);
router.delete("/projects/:id", authorize(["manager", "admin"]), controller.remove);
router.get("/admin/users", authorize(["admin"]), admin.listUsers);
router.patch("/admin/users/:id/approval", authorize(["admin"]), admin.setApproval);
router.delete("/admin/users/:id", authorize(["admin"]), admin.removeUser);

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.name === "ValidationError" ? 400 : error.name === "CastError" ? 400 : 500;
  res.status(status).json({ message: status === 500 ? "Server error" : error.message });
});

module.exports = router;
