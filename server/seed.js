require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Repository = require('./models/Repository');
const PullRequest = require('./models/PullRequest');
const Comment = require('./models/Comment');
const Review = require('./models/Review');

const SAMPLE_CODE_1 = `function fibonacci(n) {
  if (n <= 1) return n;
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    let next = prev + curr;
    prev = curr;
    curr = next;
  }
  return curr;
}

function memoizedFib(n, memo = {}) {
  if (n in memo) return memo[n];
  if (n <= 1) return n;
  memo[n] = memoizedFib(n - 1, memo) + memoizedFib(n - 2, memo);
  return memo[n];
}

module.exports = { fibonacci, memoizedFib };`;

const SAMPLE_CODE_2 = `class UserService {
  constructor(db) {
    this.db = db;
  }

  async findById(id) {
    return this.db.collection('users').findOne({ _id: id });
  }

  async create(userData) {
    const { name, email, password } = userData;
    const existing = await this.db.collection('users').findOne({ email });
    if (existing) throw new Error('Email already in use');
    const hashed = await bcrypt.hash(password, 10);
    return this.db.collection('users').insertOne({ name, email, password: hashed });
  }

  async updateEmail(id, newEmail) {
    return this.db.collection('users').updateOne({ _id: id }, { \$set: { email: newEmail } });
  }
}`;

const SAMPLE_CODE_3 = `import React, { useState, useEffect } from 'react';
import axios from 'axios';

function DataTable({ endpoint }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(endpoint)
      .then(res => setData(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [endpoint]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <table>
      <tbody>
        {data.map((row, i) => (
          <tr key={i}>
            {Object.values(row).map((v, j) => <td key={j}>{v}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default DataTable;`;

const SAMPLE_CODE_4 = `def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] < right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result`;

const SAMPLE_CODE_5 = `package main

import (
    "fmt"
    "net/http"
    "encoding/json"
)

type Response struct {
    Message string \`json:"message"\`
    Status  int    \`json:"status"\`
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(Response{Message: "OK", Status: 200})
}

func main() {
    http.HandleFunc("/health", healthHandler)
    fmt.Println("Server starting on :8080")
    http.ListenAndServe(":8080", nil)
}`;

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}),
    Repository.deleteMany({}),
    PullRequest.deleteMany({}),
    Comment.deleteMany({}),
    Review.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  const hashedPassword = await bcrypt.hash('password123', 10);

  const [alice, bob, carol] = await User.insertMany([
    { name: 'Alice Johnson', email: 'alice@example.com', password: hashedPassword },
    { name: 'Bob Smith', email: 'bob@example.com', password: hashedPassword },
    { name: 'Carol Williams', email: 'carol@example.com', password: hashedPassword },
  ]);
  console.log('Created 3 users');

  const [repo1, repo2] = await Repository.insertMany([
    { name: 'algorithm-utils', description: 'Common algorithm utilities and data structures', owner: alice._id, members: [bob._id, carol._id] },
    { name: 'web-app-frontend', description: 'React frontend for the main web application', owner: bob._id, members: [alice._id, carol._id] },
  ]);
  console.log('Created 2 repositories');

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const fifteenDaysAgo = new Date();
  fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [pr1, pr2, pr3, pr4, pr5] = await PullRequest.insertMany([
    { title: 'Add memoized Fibonacci implementation', description: 'Adds a memoized version of Fibonacci for better performance on large inputs', codeContent: SAMPLE_CODE_1, repositoryId: repo1._id, authorId: alice._id, status: 'approved', createdAt: thirtyDaysAgo },
    { title: 'Refactor UserService with proper error handling', description: 'Adds validation and error handling to all UserService methods', codeContent: SAMPLE_CODE_2, repositoryId: repo1._id, authorId: bob._id, status: 'inReview', createdAt: fifteenDaysAgo },
    { title: 'Add DataTable component with loading states', description: 'New reusable DataTable component with error and loading states', codeContent: SAMPLE_CODE_3, repositoryId: repo2._id, authorId: carol._id, status: 'open', createdAt: sevenDaysAgo },
    { title: 'Implement quicksort and merge sort in Python', description: 'Clean Python implementations of common sorting algorithms', codeContent: SAMPLE_CODE_4, repositoryId: repo1._id, authorId: alice._id, status: 'rejected', createdAt: fifteenDaysAgo },
    { title: 'Add Go HTTP health check endpoint', description: 'Simple health check endpoint for monitoring', codeContent: SAMPLE_CODE_5, repositoryId: repo2._id, authorId: bob._id, status: 'open', createdAt: new Date() },
  ]);
  console.log('Created 5 pull requests');

  const [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10] = await Comment.insertMany([
    { pullRequestId: pr1._id, authorId: bob._id, lineNumber: 2, content: 'Should we add input validation for negative numbers here?', status: 'resolved' },
    { pullRequestId: pr1._id, authorId: carol._id, lineNumber: 11, content: 'Good use of memoization. Consider adding a note about thread safety if this is used in async contexts.', status: 'open' },
    { pullRequestId: pr1._id, authorId: alice._id, lineNumber: 14, content: 'This recursive approach could hit stack limits for very large n values.', status: 'open' },
    { pullRequestId: pr2._id, authorId: alice._id, lineNumber: 7, content: 'findById should handle invalid ObjectId formats gracefully.', status: 'open' },
    { pullRequestId: pr2._id, authorId: carol._id, lineNumber: 12, content: 'Consider using a unique index on email instead of a manual check to avoid race conditions.', status: 'open' },
    { pullRequestId: pr2._id, authorId: bob._id, lineNumber: 19, content: 'The \$set is correct but consider validating the email format before updating.', status: 'resolved' },
    { pullRequestId: pr3._id, authorId: alice._id, lineNumber: 10, content: 'Should add cleanup in useEffect to cancel the request if the component unmounts.', status: 'open' },
    { pullRequestId: pr3._id, authorId: bob._id, lineNumber: 23, content: 'Missing key prop on rows should use a stable id, not the index.', status: 'open' },
    { pullRequestId: pr4._id, authorId: carol._id, lineNumber: 3, content: 'Pivot selection could be improved — choosing median of three prevents worst-case O(n²).', status: 'open' },
    { pullRequestId: pr5._id, authorId: alice._id, lineNumber: 22, content: 'Should add graceful shutdown handling for production use.', status: 'open' },
  ]);
  console.log('Created 10 top-level comments');

  await Comment.insertMany([
    { pullRequestId: pr1._id, authorId: carol._id, lineNumber: 2, content: 'Agreed, should validate n >= 0.', parentCommentId: c1._id },
    { pullRequestId: pr1._id, authorId: alice._id, lineNumber: 2, content: 'Good point, will add validation in the next commit.', parentCommentId: c1._id },
    { pullRequestId: pr1._id, authorId: bob._id, lineNumber: 14, content: 'We could add a max depth parameter to handle this.', parentCommentId: c3._id },
    { pullRequestId: pr2._id, authorId: carol._id, lineNumber: 7, content: 'We can use mongoose ObjectId validation for this.', parentCommentId: c4._id },
    { pullRequestId: pr2._id, authorId: alice._id, lineNumber: 12, content: 'Totally agree, a unique index is much safer. Will update.', parentCommentId: c5._id },
    { pullRequestId: pr3._id, authorId: carol._id, lineNumber: 10, content: 'Yes, axios has a CancelToken API we can use here.', parentCommentId: c7._id },
    { pullRequestId: pr4._id, authorId: alice._id, lineNumber: 3, content: 'Good call, will add median-of-three pivot selection.', parentCommentId: c9._id },
  ]);
  console.log('Created 7 reply comments');

  await Review.insertMany([
    { pullRequestId: pr1._id, reviewerId: bob._id, verdict: 'approve', summary: 'Great implementation. Memoization significantly improves performance. Clean and readable code.' },
    { pullRequestId: pr1._id, reviewerId: carol._id, verdict: 'approve', summary: 'LGTM! Well-structured solution with clear variable names.' },
    { pullRequestId: pr2._id, reviewerId: alice._id, verdict: 'requestChanges', summary: 'The logic is correct but needs better error handling for edge cases like invalid IDs.' },
    { pullRequestId: pr2._id, reviewerId: carol._id, verdict: 'comment', summary: 'Generally looks good, left some comments about race conditions in the email uniqueness check.' },
    { pullRequestId: pr4._id, reviewerId: bob._id, verdict: 'requestChanges', summary: 'Pivot selection in quicksort needs improvement for sorted input. Otherwise algorithm is correct.' },
    { pullRequestId: pr3._id, reviewerId: alice._id, verdict: 'comment', summary: 'Good start on the component, left a few comments about cleanup and key props.' },
    { pullRequestId: pr5._id, reviewerId: carol._id, verdict: 'approve', summary: 'Clean Go code, but should add graceful shutdown for production readiness.' },
  ]);
  console.log('Created 7 reviews');

  console.log('\n=== Seed Complete ===');
  console.log('Users (password: password123):');
  console.log('  alice@example.com');
  console.log('  bob@example.com');
  console.log('  carol@example.com');
  mongoose.connection.close();
}

seed().catch(err => { console.error(err); process.exit(1); });
