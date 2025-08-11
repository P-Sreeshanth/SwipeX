import React from 'react';
import { useSwipe } from '../hooks/useSwipe';
import { Post } from '../types';

interface SwipeCardProps {
  post: Post;
  onSwipe: (direction: 'left' | 'right') => void;
}

const SwipeCard: React.FC<SwipeCardProps> = ({ post, onSwipe }) => {
  const { ref, isSwiping, swipeDirection } = useSwipe(onSwipe);

  return (
    <div
      ref={ref}
      className={`relative bg-white rounded-xl shadow-xl p-6 cursor-grab active:cursor-grabbing select-none transition-transform duration-200 ${
        isSwiping ? (swipeDirection === 'left' ? '-rotate-6' : 'rotate-6') : ''
      }`}
      style={{
        minHeight: '400px',
        maxWidth: '350px',
        width: '100%'
      }}
    >
      {/* Swipe indicators */}
      {isSwiping && swipeDirection === 'right' && (
        <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full font-bold transform rotate-12 z-10">
          LIKE ❤️
        </div>
      )}
      {isSwiping && swipeDirection === 'left' && (
        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full font-bold transform -rotate-12 z-10">
          PASS ✕
        </div>
      )}

      {/* User info */}
      <div className="flex items-center mb-4">
        <img 
          src={post.author.profileImageUrl} 
          alt={post.author.displayName}
          className="w-12 h-12 rounded-full mr-3 object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/50/6366f1/ffffff?text=' + post.author.displayName.charAt(0);
          }}
        />
        <div>
          <h3 className="font-bold text-gray-900">{post.author.displayName}</h3>
          <p className="text-gray-600 text-sm">@{post.author.username}</p>
        </div>
      </div>

      {/* Post content */}
      <div className="mb-6">
        <p className="text-gray-800 text-lg leading-relaxed">
          {post.content}
        </p>
      </div>

      {/* Post stats */}
      <div className="flex justify-between text-gray-500 text-sm mb-4">
        <span className="flex items-center">
          <span className="mr-1">💬</span>
          {post.comments}
        </span>
        <span className="flex items-center">
          <span className="mr-1">🔄</span>
          {post.retweets}
        </span>
        <span className="flex items-center">
          <span className="mr-1">❤️</span>
          {post.likes}
        </span>
      </div>

      {/* Timestamp */}
      <div className="text-gray-400 text-xs">
        {post.createdAt.toLocaleDateString()} at {post.createdAt.toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit' 
        })}
      </div>

      {/* Instructions */}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-gray-400 text-xs">
        Drag or use buttons below
      </div>
    </div>
  );
};

export default SwipeCard;