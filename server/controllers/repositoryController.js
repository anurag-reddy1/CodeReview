const Repository = require('../models/Repository');

exports.getRepositories = async (req, res, next) => {
  try {
    const repos = await Repository.find({})
      .populate('owner', 'name email').populate('members', 'name email');
    res.json(repos);
  } catch (err) { next(err); }
};

exports.createRepository = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const repo = await Repository.create({ name, description, owner: req.user.id, members: [] });
    await repo.populate('owner', 'name email');
    res.status(201).json(repo);
  } catch (err) { next(err); }
};

exports.getRepository = async (req, res, next) => {
  try {
    const repo = await Repository.findById(req.params.id)
      .populate('owner', 'name email').populate('members', 'name email');
    if (!repo) return res.status(404).json({ error: 'Repository not found' });
    res.json(repo);
  } catch (err) { next(err); }
};

exports.deleteRepository = async (req, res, next) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ error: 'Repository not found' });
    if (repo.owner.toString() !== req.user.id) return res.status(403).json({ error: 'Only owner can delete' });
    await repo.deleteOne();
    res.json({ message: 'Repository deleted' });
  } catch (err) { next(err); }
};
