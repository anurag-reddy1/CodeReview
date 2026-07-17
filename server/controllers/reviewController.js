const Review = require('../models/Review');
const PullRequest = require('../models/PullRequest');
const { getIO } = require('../config/socketInstance');

exports.getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ pullRequestId: req.params.prId })
      .populate('reviewerId', 'name email').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) { next(err); }
};

exports.createReview = async (req, res, next) => {
  try {
    const pr = await PullRequest.findById(req.params.prId);
    if (!pr) return res.status(404).json({ error: 'Pull request not found' });
    const { verdict, summary } = req.body;
    const review = await Review.create({
      pullRequestId: req.params.prId,
      reviewerId: req.user.id,
      verdict,
      summary: summary || '',
    });
    if (verdict === 'approve') {
      const approvalCount = await Review.countDocuments({ pullRequestId: pr._id, verdict: 'approve' });
      if (approvalCount >= 2) {
        pr.status = 'approved';
        await pr.save();
      } else if (pr.status === 'open') {
        pr.status = 'inReview';
        await pr.save();
      }
    }
    await review.populate('reviewerId', 'name email');
    res.status(201).json(review);
    getIO().to(`pr:${req.params.prId}`).emit('reviewAdded', { review });
    if (pr.status === 'approved' || pr.status === 'inReview') {
      getIO().to(`pr:${req.params.prId}`).emit('prStatusChanged', { prId: req.params.prId, status: pr.status });
    }
  } catch (err) { next(err); }
};
