const PullRequest = require('../models/PullRequest');
const Comment = require('../models/Comment');
const Review = require('../models/Review');

exports.getOverview = async (req, res, next) => {
  try {
    const prByStatus = await PullRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $project: { status: '$_id', count: 1, _id: 0 } },
    ]);

    const avgCommentsResult = await Comment.aggregate([
      { $match: { parentCommentId: null } },
      { $group: { _id: '$pullRequestId', count: { $sum: 1 } } },
      { $group: { _id: null, avg: { $avg: '$count' } } },
    ]);
    const avgComments = avgCommentsResult[0]?.avg || 0;

    const topReviewers = await Review.aggregate([
      { $group: { _id: '$reviewerId', reviewCount: { $sum: 1 } } },
      { $sort: { reviewCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $project: { _id: 0, name: '$user.name', email: '$user.email', reviewCount: 1 } },
    ]);

    res.json({ prByStatus, avgComments: Math.round(avgComments * 100) / 100, topReviewers });
  } catch (err) { next(err); }
};

exports.getActivity = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activity = await PullRequest.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      {
        $project: {
          _id: 0,
          date: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: {
                $dateFromParts: {
                  year: '$_id.year',
                  month: '$_id.month',
                  day: '$_id.day',
                },
              },
            },
          },
          count: 1,
        },
      },
    ]);

    res.json(activity);
  } catch (err) { next(err); }
};
