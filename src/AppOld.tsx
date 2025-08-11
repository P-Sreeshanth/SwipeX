import React, { useState, useEffect } from 'react';
import { Post } from './types';
import { fetchTweets } from './services/xClient';

const App: React.FC = () => {
  console.log('App component is loading!');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Load tweets on component mount
  useEffect(() => {
    const loadTweets = async () => {
      setLoading(true);
      try {
        const fetchedPosts = await fetchTweets();
        setPosts(fetchedPosts);
      } catch (error) {
        console.error('Failed to load tweets:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadTweets();
  }, []);

  const handleSwipe = (direction: 'left' | 'right') => {
    console.log(`Swiped ${direction} on post ${currentPost?.id}`);
    setCurrentIndex(prev => prev + 1);
  };

  const currentPost = posts[currentIndex];

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold mb-2">Loading SwipeX...</h2>
          <p className="text-lg opacity-90">Fetching the latest posts</p>
        </div>
      </div>
    );
  }

  if (!currentPost) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="text-center text-white">
          <h2 className="text-3xl font-bold mb-4">No more posts!</h2>
          <p className="text-xl mb-6">You've seen all available posts.</p>
          <button 
            onClick={() => setCurrentIndex(0)}
            className="px-8 py-3 bg-white text-purple-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold mr-4"
          >
            Start Over
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold"
          >
            Load New Posts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="mb-8 text-center text-white">
        <h1 className="text-5xl font-bold mb-2">SwipeX</h1>
        <p className="text-xl opacity-90">Swipe left to pass, right to save</p>
        <p className="text-sm opacity-75 mt-2">Post {currentIndex + 1} of {posts.length}</p>
        <p className="text-xs opacity-60 mt-1">
          {posts.length > 0 ? '🔴 Live Twitter Data' : '📱 Demo Data'}
        </p>
      </div>
      
      {/* Card */}
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full">
        {/* User info */}
        <div className="flex items-center mb-4">
          <img 
            src={currentPost.author.profileImageUrl} 
            alt={currentPost.author.displayName}
            className="w-12 h-12 rounded-full mr-3 object-cover"
          />
          <div>
            <h3 className="font-bold text-gray-900">{currentPost.author.displayName}</h3>
            <p className="text-gray-600 text-sm">@{currentPost.author.username}</p>
          </div>
        </div>

        {/* Post content */}
        <div className="mb-6">
          <p className="text-gray-800 text-lg leading-relaxed">
            {currentPost.content}
          </p>
        </div>

        {/* Post stats */}
        <div className="flex justify-between text-gray-500 text-sm mb-4">
          <span className="flex items-center">
            <span className="mr-1">💬</span>
            {currentPost.comments}
          </span>
          <span className="flex items-center">
            <span className="mr-1">🔄</span>
            {currentPost.retweets}
          </span>
          <span className="flex items-center">
            <span className="mr-1">❤️</span>
            {currentPost.likes}
          </span>
        </div>

        {/* Timestamp */}
        <div className="text-gray-400 text-xs">
          {currentPost.createdAt.toLocaleDateString()} at {currentPost.createdAt.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </div>
      </div>
      
      {/* Action buttons */}
      <div className="mt-8 flex justify-center space-x-6">
        <button 
          onClick={() => handleSwipe('left')}
          className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white text-2xl hover:bg-red-600 transition-colors shadow-lg"
        >
          ✕
        </button>
        <button 
          onClick={() => handleSwipe('right')}
          className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl hover:bg-green-600 transition-colors shadow-lg"
        >
          ♥
        </button>
      </div>
    </div>
  );
};

export default App;