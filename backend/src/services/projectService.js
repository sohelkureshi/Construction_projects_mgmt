const Project = require("../model/projectSchema");

const listProjects = () => Project.find({}).sort({ startDate: 1 });
const getProject = (id) => Project.findById(id);
const createProject = (data) => Project.create(data);
const updateProject = (id, data) => Project.findByIdAndUpdate(id, data, { new: true, runValidators: true });
const deleteProject = (id) => Project.findByIdAndDelete(id);

module.exports = { listProjects, getProject, createProject, updateProject, deleteProject };
