const PullRequest = require('../models/PullRequest');
const Repository = require('../models/Repository');
const Review = require('../models/Review');
const { getIO } = require('../config/socketInstance');

const hasAccess = async (repoId) => {
  const repo = await Repository.findById(repoId);
  return !!repo;
};

exports.getPullRequests = async (req, res, next) => {
  try {
    if (!await hasAccess(req.params.repoId))
      return res.status(403).json({ error: 'Access denied' });
    const prs = await PullRequest.find({ repositoryId: req.params.repoId })
      .populate('authorId', 'name email').sort({ createdAt: -1 });
    res.json(prs);
  } catch (err) { next(err); }
};

exports.createPullRequest = async (req, res, next) => {
  try {
    if (!await hasAccess(req.params.repoId))
      return res.status(403).json({ error: 'Access denied' });
    const { title, description, codeContent } = req.body;
    const pr = await PullRequest.create({
      title, description, codeContent,
      repositoryId: req.params.repoId,
      authorId: req.user.id,
    });
    await pr.populate('authorId', 'name email');
    res.status(201).json(pr);
  } catch (err) { next(err); }
};

exports.getPullRequest = async (req, res, next) => {
  try {
    if (!await hasAccess(req.params.repoId))
      return res.status(403).json({ error: 'Access denied' });
    const pr = await PullRequest.findOne({
      _id: req.params.prId, repositoryId: req.params.repoId,
    }).populate('authorId', 'name email');
    if (!pr) return res.status(404).json({ error: 'Pull request not found' });
    res.json(pr);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    if (!await hasAccess(req.params.repoId))
      return res.status(403).json({ error: 'Access denied' });
    const pr = await PullRequest.findOne({
      _id: req.params.prId, repositoryId: req.params.repoId,
    });
    if (!pr) return res.status(404).json({ error: 'Pull request not found' });
    let { status } = req.body;
    if (status === 'approved') {
      const approvals = await Review.countDocuments({ pullRequestId: pr._id, verdict: 'approve' });
      if (approvals < 2) return res.status(400).json({ error: 'At least 2 approvals required' });
    }
    pr.status = status;
    await pr.save();
    res.json(pr);
    getIO().to(`pr:${req.params.prId}`).emit('prStatusChanged', { prId: req.params.prId, status });
  } catch (err) { next(err); }
};
