const mongoose = require("mongoose");
const Project = require("../model/projectSchema");
const Progress = require("../model/progressSchema");
const Bill = require("../model/billSchema");
const Comment = require("../model/commentSchema");

const withErrors = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const findProject = async (id) => {
  if (!mongoose.isValidObjectId(id)) return null;
  return Project.findById(id);
};

const listProgress = withErrors(async (req, res) => {
  const project = await Project.findById(req.params.id).populate({ path: "progresses", options: { sort: { initial_date: -1 } } });
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json({ progress: project.progresses });
});
const createProgress = withErrors(async (req, res) => {
  const project = await findProject(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  const progress = await Progress.create({
    task: req.body.task,
    initial_date: req.body.initialDate,
    final_date: req.body.finalDate,
    percentage: req.body.percentage,
    completed: Boolean(req.body.completed),
    description: req.body.description
  });
  project.progresses.push(progress._id);
  await project.save();
  res.status(201).json({ progress });
});
const updateProgress = withErrors(async (req, res) => {
  const project = await findProject(req.params.id);
  if (!project || !project.progresses.some((id) => id.equals(req.params.progressId))) return res.status(404).json({ message: "Progress entry not found" });
  const progress = await Progress.findByIdAndUpdate(req.params.progressId, {
    task: req.body.task,
    initial_date: req.body.initialDate,
    final_date: req.body.finalDate,
    percentage: req.body.percentage,
    completed: Boolean(req.body.completed),
    description: req.body.description
  }, { new: true, runValidators: true });
  if (!progress) return res.status(404).json({ message: "Progress entry not found" });
  res.json({ progress });
});

const listBills = withErrors(async (req, res) => {
  const project = await Project.findById(req.params.id).populate({ path: "bills", options: { sort: { date: -1 } } });
  if (!project) return res.status(404).json({ message: "Project not found" });
  const bills = project.bills.map((bill, index) => ({ ...bill.toObject(), previous_amount: project.bills[index + 1]?.total_amount || 0 }));
  res.json({ bills });
});
const createBill = withErrors(async (req, res) => {
  const project = await findProject(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  const quantity = Number(req.body.quantity);
  const rate = Number(req.body.rate);
  const amount = quantity * rate;
  const bill = await Bill.create({
    bill_id: project.bills.length + 1,
    Bill_Name: req.body.name,
    date: req.body.date || new Date(),
    status: false,
    items: [{ item_id: 1, name: req.body.itemName, quantity, units: req.body.units || "unit", rate, amount }],
    total_amount: amount,
    created_by: [{ name: req.user.name, role: req.user.role }]
  });
  project.bills.push(bill._id);
  await project.save();
  res.status(201).json({ bill });
});
const updateBill = withErrors(async (req, res) => {
  const project = await findProject(req.params.id);
  if (!project || !project.bills.some((id) => id.equals(req.params.billId))) return res.status(404).json({ message: "Bill not found" });
  const quantity = Number(req.body.quantity);
  const rate = Number(req.body.rate);
  const bill = await Bill.findByIdAndUpdate(req.params.billId, {
    Bill_Name: req.body.name,
    date: req.body.date,
    items: [{ item_id: 1, name: req.body.itemName, quantity, units: req.body.units || "unit", rate, amount: quantity * rate }],
    total_amount: quantity * rate,
    created_by: [{ name: req.user.name, role: req.user.role }]
  }, { new: true, runValidators: true });
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  res.json({ bill });
});
const updateBillStatus = withErrors(async (req, res) => {
  const project = await findProject(req.params.id);
  if (!project || !project.bills.some((id) => id.equals(req.params.billId))) return res.status(404).json({ message: "Bill not found" });
  const bill = await Bill.findByIdAndUpdate(req.params.billId, { status: Boolean(req.body.approved) }, { new: true, runValidators: true });
  if (!bill) return res.status(404).json({ message: "Bill not found" });
  res.json({ bill });
});

const listComments = withErrors(async (req, res) => {
  const project = await Project.findById(req.params.id).populate({ path: "comments", options: { sort: { date: -1 } } });
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json({ comments: project.comments });
});
const createComment = withErrors(async (req, res) => {
  const project = await findProject(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  const comment = await Comment.create({ comment: req.body.comment, user_name: req.user.name, user_role: req.user.role });
  project.comments.push(comment._id);
  await project.save();
  req.app.get("io")?.to(project.id).emit("newComment", {
    projectId: project.id,
    comment: comment.comment,
    date: comment.date,
    user_name: comment.user_name,
    user_role: comment.user_role
  });
  res.status(201).json({ comment });
});

const listDocuments = withErrors(async (req, res) => {
  const project = await Project.findById(req.params.id).select("drawings tenders");
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json({ drawings: project.drawings, tenders: project.tenders });
});
const addDocument = (kind) => withErrors(async (req, res) => {
  const project = await findProject(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  const entry = {
    title: req.body.title,
    link: req.body.link,
    date: new Date(),
    user_id: req.user._id,
    user_name: req.user.name
  };
  if (!entry.title || !entry.link) return res.status(400).json({ message: "A title and link are required" });
  project[kind].push(entry);
  await project.save();
  res.status(201).json({ document: project[kind][project[kind].length - 1] });
});

module.exports = {
  listProgress, createProgress, updateProgress,
  listBills, createBill, updateBill, updateBillStatus,
  listComments, createComment,
  listDocuments, addDrawing: addDocument("drawings"), addTender: addDocument("tenders")
};
