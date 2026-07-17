const Joi = require('joi');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      error: 'Validation error',
      details: error.details.map((d) => d.message),
    });
  }
  next();
};

const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
  createRepository: Joi.object({
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().max(500).allow('').optional(),
  }),
  createPullRequest: Joi.object({
    title: Joi.string().min(1).max(200).required(),
    description: Joi.string().max(2000).allow('').optional(),
    codeContent: Joi.string().min(1).required(),
  }),
  updateStatus: Joi.object({
    status: Joi.string().valid('open', 'inReview', 'approved', 'rejected').required(),
  }),
  createComment: Joi.object({
    lineNumber: Joi.number().integer().min(1).required(),
    content: Joi.string().min(1).required(),
    parentCommentId: Joi.string().hex().length(24).allow(null).optional(),
  }),
  createReply: Joi.object({
    lineNumber: Joi.number().integer().min(1).required(),
    content: Joi.string().min(1).required(),
  }),
  createReview: Joi.object({
    verdict: Joi.string().valid('approve', 'requestChanges', 'comment').required(),
    summary: Joi.string().max(2000).allow('').optional(),
  }),
};

module.exports = { validate, schemas };
