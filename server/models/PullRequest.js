const mongoose = require('mongoose');

const pullRequestSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  codeContent: { type: String, required: true },
  repositoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository', required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['open', 'inReview', 'approved', 'rejected'],
    default: 'open',
  },
}, { timestamps: true });

module.exports = mongoose.model('PullRequest', pullRequestSchema);
