const projects = require("../services/projectService");

const list = async (req, res, next) => {
  try { res.json({ projects: await projects.listProjects() }); } catch (error) { next(error); }
};
const get = async (req, res, next) => {
  try {
    const project = await projects.getProject(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ project });
  } catch (error) { next(error); }
};
const create = async (req, res, next) => {
  try { res.status(201).json({ project: await projects.createProject(req.body) }); } catch (error) { next(error); }
};
const update = async (req, res, next) => {
  try {
    const project = await projects.updateProject(req.params.id, req.body);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ project });
  } catch (error) { next(error); }
};
const remove = async (req, res, next) => {
  try {
    const project = await projects.deleteProject(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted" });
  } catch (error) { next(error); }
};

module.exports = { list, get, create, update, remove };
