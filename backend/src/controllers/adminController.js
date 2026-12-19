const User = require("../model/userSchema");

const withErrors = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const listUsers = withErrors(async (req, res) => {
  const users = await User.find({ role: { $ne: "admin" } }).select("name email role approved").sort({ name: 1 });
  res.json({ users });
});
const setApproval = withErrors(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { approved: Boolean(req.body.approved) }, { new: true }).select("name email role approved");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});
const removeUser = withErrors(async (req, res) => {
  const user = await User.findOneAndDelete({ _id: req.params.id, role: { $ne: "admin" } });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User removed" });
});

module.exports = { listUsers, setApproval, removeUser };
