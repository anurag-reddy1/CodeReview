const Comment = require('../models/Comment');
const PullRequest = require('../models/PullRequest');
const { getIO } = require('../config/socketInstance');

exports.getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ pullRequestId: req.params.prId })
      .populate('authorId', 'name email').sort({ lineNumber: 1, createdAt: 1 });
    res.json(comments);
  } catch (err) { next(err); }
};

exports.createComment = async (req, res, next) => {
  try {
    const { lineNumber, content, parentCommentId } = req.body;
    const pr = await PullRequest.findById(req.params.prId);
    if (!pr) return res.status(404).json({ error: 'Pull request not found' });
    const comment = await Comment.create({
      pullRequestId: req.params.prId,
      authorId: req.user.id,
      lineNumber,
      content,
      parentCommentId: parentCommentId || null,
    });
    await comment.populate('authorId', 'name email');
    res.status(201).json(comment);
    getIO().to(`pr:${req.params.prId}`).emit('commentAdded', { comment });
  } catch (err) { next(err); }
};

exports.resolveComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.authorId.toString() !== req.user.id)
      return res.status(403).json({ error: 'Only comment author can resolve' });
    comment.status = 'resolved';
    await comment.save();
    res.json(comment);
    getIO().to(`pr:${comment.pullRequestId}`).emit('commentResolved', { commentId: comment._id, status: 'resolved' });
  } catch (err) { next(err); }
};

exports.replyToComment = async (req, res, next) => {
  try {
    const parent = await Comment.findById(req.params.commentId);
    if (!parent) return res.status(404).json({ error: 'Parent comment not found' });
    const { content } = req.body;
    const reply = await Comment.create({
      pullRequestId: parent.pullRequestId,
      authorId: req.user.id,
      lineNumber: parent.lineNumber,
      content,
      parentCommentId: parent._id,
    });
    await reply.populate('authorId', 'name email');
    res.status(201).json(reply);
    getIO().to(`pr:${parent.pullRequestId}`).emit('replyAdded', { parentCommentId: parent._id, reply });
  } catch (err) { next(err); }
};
