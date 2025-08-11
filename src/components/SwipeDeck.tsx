import React, { useState, useEffect } from 'react';
import SwipeCard from './SwipeCard';
import { Post } from '../types';
import { usePosts } from '../context/PostsContext';

const SwipeDeck: React.FC = () => {
  const { posts } = usePosts();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [samplePosts, setSamplePosts] = useState<Post[]>([]);

  useEffect(() => {
    // Create some sample posts for demo
    const samples: Post[] = [
      {
        id: '1',
        content: 'Just shipped a new feature! 🚀 Excited to see how users will interact with it.',
        author: {
          id: 'user1',
          username: 'developer_jane',
          displayName: 'Jane Dev',
          profileImageUrl: 'https://via.placeholder.com/50'
        },
        createdAt: new Date(),
        likes: 42,
        retweets: 8,
        comments: 12
      },
      {
        id: '2',
        content: 'Beautiful sunset today! Sometimes you need to step away from the screen and enjoy nature. 🌅',
        author: {
          id: 'user2',
          username: 'nature_lover',
          displayName: 'Alex Nature',
          profileImageUrl: 'https://via.placeholder.com/50'
        },
        createdAt: new Date(),
        likes: 156,
        retweets: 23,
        comments: 31
      },
      {
        id: '3',
        content: 'Hot take: TypeScript makes JavaScript development so much more enjoyable. The type safety is worth the extra setup time.',
        author: {
          id: 'user3',
          username: 'ts_advocate',
          displayName: 'TypeScript Fan',
          profileImageUrl: 'https://via.placeholder.com/50'
        },
        createdAt: new Date(),
        likes: 89,
        retweets: 15,
        comments: 45
      }
    ];
    setSamplePosts(samples);
  }, []);

  const handleSwipe = (direction: 'left' | 'right') => {
    console.log(`Swiped ${direction} on post ${samplePosts[currentIndex]?.id}`);
    setCurrentIndex(prev => prev + 1);
  };

  const currentPost = samplePosts[currentIndex];

  if (!currentPost) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center text-white">
          <h2 className="text-2xl font-bold mb-4">No more posts!</h2>
          <p className="text-lg">You've seen all available posts.</p>
          <button 
            onClick={() => setCurrentIndex(0)}
            className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="swipe-deck w-full max-w-md mx-auto">
      <div className="mb-4 text-center text-white">
        <h1 className="text-3xl font-bold mb-2">SwipeX</h1>
        <p className="text-lg opacity-90">Swipe left to pass, right to save</p>
      </div>
      
      <SwipeCard 
        post={currentPost} 
        onSwipe={handleSwipe}
      />
      
      <div className="mt-4 flex justify-center space-x-4">
        <button 
          onClick={() => handleSwipe('left')}
          className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white text-2xl hover:bg-red-600 transition-colors"
        >
          ✕
        </button>
        <button 
          onClick={() => handleSwipe('right')}
          className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl hover:bg-green-600 transition-colors"
        >
          ♥
        </button>
      </div>
    </div>
  );
};

export default SwipeDeck;