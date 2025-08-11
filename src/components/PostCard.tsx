import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Post } from '../types';

const PostCard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // This would normally fetch the post by ID from your data source
  const samplePost: Post = {
    id: id || '1',
    content: 'This is a detailed view of the post. In a real app, this would be fetched based on the ID parameter.',
    author: {
      id: 'user1',
      username: 'sample_user',
      displayName: 'Sample User',
      profileImageUrl: 'https://via.placeholder.com/50'
    },
    createdAt: new Date(),
    likes: 42,
    retweets: 8,
    comments: 12
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-4">
        <button 
          onClick={() => navigate('/')}
          className="text-blue-500 hover:text-blue-700 font-medium"
        >
          ← Back to SwipeX
        </button>
      </div>

      {/* User info */}
      <div className="flex items-center mb-6">
        <img 
          src={samplePost.author.profileImageUrl} 
          alt={samplePost.author.displayName}
          className="w-16 h-16 rounded-full mr-4"
        />
        <div>
          <h2 className="text-xl font-bold text-gray-900">{samplePost.author.displayName}</h2>
          <p className="text-gray-600">@{samplePost.author.username}</p>
        </div>
      </div>

      {/* Post content */}
      <div className="mb-6">
        <p className="text-gray-800 text-lg leading-relaxed">
          {samplePost.content}
        </p>
      </div>

      {/* Post stats */}
      <div className="flex justify-between text-gray-500 border-t pt-4">
        <span className="flex items-center">
          <span className="mr-2">💬</span>
          {samplePost.comments} Comments
        </span>
        <span className="flex items-center">
          <span className="mr-2">🔄</span>
          {samplePost.retweets} Retweets
        </span>
        <span className="flex items-center">
          <span className="mr-2">❤️</span>
          {samplePost.likes} Likes
        </span>
      </div>

      {/* Timestamp */}
      <div className="mt-4 text-gray-400 text-sm">
        Posted on {samplePost.createdAt.toLocaleDateString()} at {samplePost.createdAt.toLocaleTimeString()}
      </div>
    </div>
  );
};

export default PostCard;