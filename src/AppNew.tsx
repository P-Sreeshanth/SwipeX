import React, { useState, useEffect, useCallback } from 'react';
import { fetchTweets } from './services/xClient';
import { Post, Filters } from './types';

function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [dailyCount, setDailyCount] = useState(0);
  const [filters, setFilters] = useState<Filters>({
    hasMedia: false,
    author: '',
    excludeKeywords: [],
    includeKeywords: [],
    tags: []
  });

  const DAILY_LIMIT = 50;

  useEffect(() => {
    loadPosts();
    loadDailyCount();
    loadSavedPosts();
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        handleSwipe('left');
      } else if (event.key === 'ArrowRight') {
        handleSwipe('right');
      } else if (event.key === 'Enter') {
        // Open original post
        if (currentPost) {
          window.open(`https://twitter.com/i/status/${currentPost.id}`, '_blank');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const fetchedPosts = await fetchTweets(
        'technology OR javascript OR react OR typescript OR webdev OR coding OR css OR html OR nodejs',
        50,
        filters
      );
      setPosts(fetchedPosts);
      setCurrentIndex(0);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDailyCount = () => {
    const today = new Date().toDateString();
    const stored = localStorage.getItem('swipeX_daily_count');
    if (stored) {
      const { date, count } = JSON.parse(stored);
      if (date === today) {
        setDailyCount(count);
      } else {
        setDailyCount(0);
        localStorage.setItem('swipeX_daily_count', JSON.stringify({ date: today, count: 0 }));
      }
    }
  };

  const loadSavedPosts = () => {
    const saved = localStorage.getItem('swipeX_saved_posts');
    if (saved) {
      setSavedPosts(JSON.parse(saved));
    }
  };

  const updateDailyCount = () => {
    const today = new Date().toDateString();
    const newCount = dailyCount + 1;
    setDailyCount(newCount);
    localStorage.setItem('swipeX_daily_count', JSON.stringify({ date: today, count: newCount }));
  };

  const handleSwipe = useCallback((direction: 'left' | 'right') => {
    if (dailyCount >= DAILY_LIMIT) {
      alert(`Daily limit of ${DAILY_LIMIT} swipes reached! Come back tomorrow.`);
      return;
    }

    const currentPost = posts[currentIndex];
    
    if (direction === 'right' && currentPost) {
      const newSaved = [...savedPosts, currentPost];
      setSavedPosts(newSaved);
      localStorage.setItem('swipeX_saved_posts', JSON.stringify(newSaved));
    }
    
    setCurrentIndex(prev => prev + 1);
    updateDailyCount();
  }, [currentIndex, posts, savedPosts, dailyCount]);

  const addFilter = (type: keyof Filters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [type]: Array.isArray(prev[type]) 
        ? [...(prev[type] as string[]), value]
        : value
    }));
  };

  const removeFilter = (type: keyof Filters, value?: string) => {
    setFilters(prev => ({
      ...prev,
      [type]: Array.isArray(prev[type])
        ? (prev[type] as string[]).filter(item => item !== value)
        : Array.isArray(prev[type]) ? [] : ''
    }));
  };

  const exportData = () => {
    const data = {
      saved: savedPosts,
      exported: new Date().toISOString(),
      app: 'SwipeX',
      version: '1.0.0'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swipeX_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const sharePost = async (post: Post) => {
    const shareData = {
      title: `Tweet by ${post.author.displayName}`,
      text: post.content,
      url: `https://twitter.com/i/status/${post.id}`
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Share failed:', error);
      }
    } else {
      // Fallback to copy link
      navigator.clipboard.writeText(shareData.url);
      alert('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-white text-lg">Loading SwipeX...</div>
          <div className="text-white text-sm opacity-75 mt-2">Fetching the latest posts</div>
        </div>
      </div>
    );
  }

  if (showSaved) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-white">Saved Posts ({savedPosts.length})</h1>
            <button
              onClick={() => setShowSaved(false)}
              className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-lg hover:bg-opacity-30 transition-all"
            >
              ← Back
            </button>
          </div>
          
          <div className="flex gap-2 mb-4">
            <button
              onClick={exportData}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all"
            >
              📥 Export Data
            </button>
            <button
              onClick={() => {
                setSavedPosts([]);
                localStorage.setItem('swipeX_saved_posts', JSON.stringify([]));
              }}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-all"
            >
              🗑️ Clear All
            </button>
          </div>

          <div className="space-y-4">
            {savedPosts.map(post => (
              <div key={post.id} className="bg-white rounded-xl p-4 shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={post.author.profileImageUrl}
                    alt={post.author.displayName}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <div className="font-semibold flex items-center gap-2">
                      {post.author.displayName}
                      {post.author.verified && <span className="text-blue-500">✓</span>}
                    </div>
                    <div className="text-gray-500 text-sm">@{post.author.username}</div>
                  </div>
                </div>
                <p className="text-gray-800 mb-3">{post.content}</p>
                
                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {post.tags.map(tag => (
                      <span key={tag} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex justify-between items-center text-sm text-gray-500">
                  <div className="flex gap-4">
                    <span>💬 {post.comments}</span>
                    <span>🔄 {post.retweets}</span>
                    <span>❤️ {post.likes}</span>
                  </div>
                  <button
                    onClick={() => sharePost(post)}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    📤 Share
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const currentPost = posts[currentIndex];
  const isLastPost = currentIndex >= posts.length;

  if (isLastPost) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold text-white mb-4">You've seen all posts!</h2>
          <p className="text-white mb-6">Daily swipes: {dailyCount}/{DAILY_LIMIT}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setShowSaved(true)}
              className="bg-green-500 text-white px-6 py-3 rounded-xl hover:bg-green-600 transition-all font-semibold"
            >
              📚 View Saved ({savedPosts.length})
            </button>
            <button
              onClick={loadPosts}
              className="bg-blue-500 text-white px-6 py-3 rounded-xl hover:bg-blue-600 transition-all font-semibold"
            >
              🔄 Load More Posts
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">SwipeX</h1>
          <p className="text-white text-opacity-90">Swipe left to pass, right to save</p>
          <div className="text-white text-sm mt-2">
            Post {currentIndex + 1} of {posts.length} • Daily: {dailyCount}/{DAILY_LIMIT}
          </div>
          <div className="text-red-300 text-xs">🔴 Live Twitter Data</div>
        </div>

        {/* Filter Bar */}
        <div className="mb-4 flex gap-2 justify-center flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-lg text-sm hover:bg-opacity-30 transition-all"
          >
            🔍 Filters
          </button>
          <button
            onClick={() => setShowSaved(true)}
            className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-lg text-sm hover:bg-opacity-30 transition-all"
          >
            💾 Saved ({savedPosts.length})
          </button>
          <button
            onClick={loadPosts}
            className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-lg text-sm hover:bg-opacity-30 transition-all"
          >
            🔄 Refresh
          </button>
          {currentPost && (
            <button
              onClick={() => sharePost(currentPost)}
              className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-lg text-sm hover:bg-opacity-30 transition-all"
            >
              📤 Share
            </button>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white bg-opacity-90 rounded-xl p-4 mb-4">
            <h3 className="font-semibold mb-3">Filters</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.hasMedia}
                  onChange={(e) => setFilters(prev => ({ ...prev, hasMedia: e.target.checked }))}
                />
                <span>Has Media</span>
              </label>
              <input
                type="text"
                placeholder="Author username..."
                value={filters.author}
                onChange={(e) => setFilters(prev => ({ ...prev, author: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg"
              />
              <button
                onClick={() => {
                  loadPosts();
                  setShowFilters(false);
                }}
                className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Card */}
        {currentPost && (
          <div className="bg-white rounded-xl p-6 shadow-2xl mb-8 min-h-[300px]">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={currentPost.author.profileImageUrl}
                alt={currentPost.author.displayName}
                className="w-12 h-12 rounded-full"
              />
              <div>
                <div className="font-semibold flex items-center gap-2">
                  {currentPost.author.displayName}
                  {currentPost.author.verified && <span className="text-blue-500">✓</span>}
                </div>
                <div className="text-gray-500 text-sm">@{currentPost.author.username}</div>
              </div>
            </div>

            <p className="text-gray-800 text-lg mb-4 leading-relaxed">{currentPost.content}</p>

            {/* Media */}
            {currentPost.media && currentPost.media.length > 0 && (
              <div className="mb-4">
                {currentPost.media.map((media, index) => (
                  <img
                    key={index}
                    src={media.url}
                    alt={media.alt || 'Media'}
                    className="w-full rounded-lg"
                  />
                ))}
              </div>
            )}

            {/* Tags */}
            {currentPost.tags && currentPost.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {currentPost.tags.map(tag => (
                  <span key={tag} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex justify-between text-gray-500 text-sm mb-4">
              <span className="flex items-center gap-1">💬 {currentPost.comments}</span>
              <span className="flex items-center gap-1">🔄 {currentPost.retweets}</span>
              <span className="flex items-center gap-1">❤️ {currentPost.likes}</span>
            </div>

            <div className="text-xs text-gray-400">
              {currentPost.createdAt.toLocaleString()}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center gap-6">
          <button
            onClick={() => handleSwipe('left')}
            className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white text-2xl hover:bg-red-600 transform hover:scale-110 transition-all duration-200 shadow-lg"
            disabled={dailyCount >= DAILY_LIMIT}
          >
            ✕
          </button>
          <button
            onClick={() => handleSwipe('right')}
            className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl hover:bg-green-600 transform hover:scale-110 transition-all duration-200 shadow-lg"
            disabled={dailyCount >= DAILY_LIMIT}
          >
            ♥
          </button>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="text-center mt-6 text-white text-opacity-70 text-xs">
          ← → to swipe • Enter to open original • 🔴 Real Twitter data
        </div>
      </div>
    </div>
  );
}

export default App;
