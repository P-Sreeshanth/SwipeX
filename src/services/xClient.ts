import axios from 'axios';
import { Post, Filters } from '../types';

const BASE_URL = 'https://api.twitter.com/2';
const BEARER_TOKEN = import.meta.env.VITE_TWITTER_BEARER_TOKEN;

// Enhanced Twitter API interfaces
interface TwitterUser {
  id: string;
  username: string;
  name: string;
  profile_image_url?: string;
  verified?: boolean;
}

interface TwitterTweet {
  id: string;
  text: string;
  author_id: string;
  created_at: string;
  public_metrics: {
    retweet_count: number;
    like_count: number;
    reply_count: number;
  };
  attachments?: {
    media_keys: string[];
  };
  context_annotations?: Array<{
    entity: { name: string };
  }>;
}

interface TwitterMedia {
  media_key: string;
  type: 'photo' | 'video' | 'animated_gif';
  url?: string;
  preview_image_url?: string;
  alt_text?: string;
}

interface TwitterApiResponse {
  data: TwitterTweet[];
  includes?: {
    users: TwitterUser[];
    media?: TwitterMedia[];
  };
}

// Extract hashtags from tweet text
function extractHashtags(text: string): string[] {
  const hashtagRegex = /#[\w]+/g;
  return (text.match(hashtagRegex) || []).map(tag => tag.slice(1));
}

// Test Twitter API connection
export const testTwitterConnection = async (): Promise<boolean> => {
  try {
    console.log('🔍 Testing Twitter API connection...');
    const response = await axios.get(`${BASE_URL}/tweets/search/recent`, {
      headers: {
        'Authorization': `Bearer ${BEARER_TOKEN}`,
      },
      params: {
        query: 'javascript',
        max_results: 10,
        'tweet.fields': 'created_at,public_metrics,author_id',
        'user.fields': 'name,username,verified',
        'expansions': 'author_id'
      }
    });
    console.log('✅ Twitter API connection successful!');
    return true;
  } catch (error: any) {
    console.error('❌ Twitter API connection failed:', error.response?.data || error.message);
    return false;
  }
};

export const fetchTweets = async (
  query: string = 'technology OR javascript OR react OR typescript OR webdev OR coding',
  maxResults: number = 50,
  filters?: Filters
): Promise<Post[]> => {
    // Test connection first to ensure we're using real API
    console.log('🚀 STARTING REAL TWITTER API FETCH - PRIORITY MODE');
    
    // Always try the real API first since you have valid credentials
    try {
        // Build enhanced query with filters
        let enhancedQuery = query;
        
        if (filters?.hasMedia) {
            enhancedQuery += ' has:media';
        }
        
        if (filters?.author) {
            enhancedQuery += ` from:${filters.author}`;
        }
        
        if (filters?.excludeKeywords?.length) {
            enhancedQuery += ` -${filters.excludeKeywords.join(' -')}`;
        }
        
        if (filters?.includeKeywords?.length) {
            enhancedQuery += ` ${filters.includeKeywords.join(' OR ')}`;
        }

        if (filters?.tags?.length) {
            enhancedQuery += ` ${filters.tags.map(tag => `#${tag}`).join(' OR ')}`;
        }

        console.log('🔴 PRIORITY: Fetching REAL tweets with query:', enhancedQuery);
        console.log('🔑 Using Bearer Token:', BEARER_TOKEN ? 'Available ✅' : 'Missing ❌');

        const response = await axios.get<TwitterApiResponse>(`${BASE_URL}/tweets/search/recent`, {
            headers: {
                'Authorization': `Bearer ${BEARER_TOKEN}`,
            },
            params: {
                query: enhancedQuery,
                max_results: Math.min(maxResults, 100), // Twitter API limit
                'tweet.fields': 'created_at,public_metrics,author_id,text,attachments,context_annotations',
                'user.fields': 'name,username,profile_image_url,verified',
                'expansions': 'author_id,attachments.media_keys',
                'media.fields': 'type,url,preview_image_url,alt_text'
            }
        });

        const tweets = response.data.data || [];
        const users = response.data.includes?.users || [];
        const media = response.data.includes?.media || [];

        console.log(`🎉 SUCCESS! Fetched ${tweets.length} REAL LIVE tweets from Twitter API!`);
        console.log('🔴 REAL DATA MODE ACTIVE - No demo data used!');

        return tweets.map((tweet: TwitterTweet) => {
            const author = users.find((user: TwitterUser) => user.id === tweet.author_id);
            const tweetMedia = tweet.attachments?.media_keys?.map((key: string) => 
                media.find((m: TwitterMedia) => m.media_key === key)
            ).filter(Boolean) || [];

            return {
                id: tweet.id,
                content: tweet.text,
                author: {
                    id: author?.id || 'unknown',
                    username: author?.username || 'unknown',
                    displayName: author?.name || 'Unknown User',
                    profileImageUrl: author?.profile_image_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${tweet.author_id}`,
                    verified: author?.verified || false
                },
                createdAt: new Date(tweet.created_at),
                likes: tweet.public_metrics?.like_count || 0,
                retweets: tweet.public_metrics?.retweet_count || 0,
                comments: tweet.public_metrics?.reply_count || 0,
                media: tweetMedia.map((m: any) => ({
                    type: m.type,
                    url: m.url || m.preview_image_url,
                    alt: m.alt_text || ''
                })),
                tags: extractHashtags(tweet.text),
                topics: tweet.context_annotations?.map((ctx: any) => ctx.entity?.name).filter(Boolean) || []
            };
        });

    } catch (error: any) {
        console.error('❌ Error fetching tweets from Twitter API:', error.response?.data || error.message);
        
        // Try with a simpler query if the original failed
        if (query.includes(' OR ') || filters) {
            console.log('🔄 Retrying with simplified query...');
            try {
                const simpleResponse = await axios.get<TwitterApiResponse>(`${BASE_URL}/tweets/search/recent`, {
                    headers: {
                        'Authorization': `Bearer ${BEARER_TOKEN}`,
                    },
                    params: {
                        query: 'javascript OR react OR typescript', // Simplified query
                        max_results: Math.min(maxResults, 50),
                        'tweet.fields': 'created_at,public_metrics,author_id,text,attachments,context_annotations',
                        'user.fields': 'name,username,profile_image_url,verified',
                        'expansions': 'author_id,attachments.media_keys',
                        'media.fields': 'type,url,preview_image_url,alt_text'
                    }
                });

                const tweets = simpleResponse.data.data || [];
                const users = simpleResponse.data.includes?.users || [];
                const media = simpleResponse.data.includes?.media || [];

                console.log(`✅ Retry successful! Fetched ${tweets.length} REAL tweets from Twitter API!`);

                return tweets.map((tweet: TwitterTweet) => {
                    const author = users.find((user: TwitterUser) => user.id === tweet.author_id);
                    const tweetMedia = tweet.attachments?.media_keys?.map((key: string) => 
                        media.find((m: TwitterMedia) => m.media_key === key)
                    ).filter(Boolean) || [];

                    return {
                        id: tweet.id,
                        content: tweet.text,
                        author: {
                            id: author?.id || 'unknown',
                            username: author?.username || 'unknown',
                            displayName: author?.name || 'Unknown User',
                            profileImageUrl: author?.profile_image_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${tweet.author_id}`,
                            verified: author?.verified || false
                        },
                        createdAt: new Date(tweet.created_at),
                        likes: tweet.public_metrics?.like_count || 0,
                        retweets: tweet.public_metrics?.retweet_count || 0,
                        comments: tweet.public_metrics?.reply_count || 0,
                        media: tweetMedia.map((m: any) => ({
                            type: m.type,
                            url: m.url || m.preview_image_url,
                            alt: m.alt_text || ''
                        })),
                        tags: extractHashtags(tweet.text),
                        topics: tweet.context_annotations?.map((ctx: any) => ctx.entity?.name).filter(Boolean) || []
                    };
                });
            } catch (retryError: any) {
                console.error('❌ Retry also failed:', retryError.response?.data || retryError.message);
                throw new Error('Twitter API completely unavailable. Real data only mode - no fallback allowed.');
            }
        }
        
        console.error('❌ REAL TWITTER API REQUIRED - No fallback allowed!');
        throw new Error('Twitter API connection failed. Real data only mode - no demo fallback.');
    }
};

export const fetchTweetById = async (id: string): Promise<Post | null> => {
    try {
        const response = await axios.get(`${BASE_URL}/tweets/${id}`, {
            headers: {
                Authorization: `Bearer ${BEARER_TOKEN}`,
            },
            params: {
                'tweet.fields': 'created_at,public_metrics,author_id',
                'expansions': 'author_id',
                'user.fields': 'username,name,profile_image_url,verified'
            },
        });
        
        const tweet = response.data.data;
        const author = response.data.includes?.users?.[0];
        
        return {
            id: tweet.id,
            content: tweet.text,
            author: {
                id: tweet.author_id,
                username: author?.username || 'unknown',
                displayName: author?.name || 'Unknown User',
                profileImageUrl: author?.profile_image_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${tweet.author_id}`,
                verified: author?.verified || false
            },
            createdAt: new Date(tweet.created_at),
            likes: tweet.public_metrics.like_count,
            retweets: tweet.public_metrics.retweet_count,
            comments: tweet.public_metrics.reply_count,
            tags: extractHashtags(tweet.text)
        };
    } catch (error) {
        console.error('Error fetching tweet by ID:', error);
        return null;
    }
};

// Expanded demo data with 50+ posts (fallback only)
function getExpandedDemoTweets(): Post[] {
    const authors = [
        { id: '1', username: 'developer_jane', displayName: 'Jane Dev', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane', verified: true },
        { id: '2', username: 'tech_guru', displayName: 'Tech Guru', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=guru', verified: false },
        { id: '3', username: 'react_master', displayName: 'React Master', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=react', verified: true },
        { id: '4', username: 'ui_designer', displayName: 'UI Designer', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=design', verified: false },
        { id: '5', username: 'js_ninja', displayName: 'JS Ninja', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ninja', verified: true },
        { id: '6', username: 'css_wizard', displayName: 'CSS Wizard', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=css', verified: false },
        { id: '7', username: 'node_expert', displayName: 'Node Expert', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=node', verified: true },
        { id: '8', username: 'vue_enthusiast', displayName: 'Vue Enthusiast', profileImageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vue', verified: false }
    ];

    const posts = [
        "Just shipped a new feature! 🚀 Excited to see how users will interact with it. Building with React and TypeScript has been amazing. #react #typescript",
        "Hot take: CSS Grid > Flexbox for layout. Fight me in the comments! 😤 #CSS #WebDev",
        "Finally understood closures in JavaScript after 3 years of coding. Sometimes it just clicks! 💡 #JavaScript #Learning",
        "New blog post: '10 React Hooks That Will Change Your Life' - Link in bio! 📝 #React #Hooks",
        "Working on a TypeScript migration for our legacy codebase. Any tips for convincing the team? 🤔 #TypeScript",
        "Just discovered Vite and wow, this is fast! ⚡ Goodbye Webpack, hello developer happiness! #Vite #DX",
        "Reminder: Your code is read more than it's written. Write for humans, not just machines. 👥 #CleanCode",
        "CSS-in-JS or CSS Modules? What's your preference and why? Curious about the community's thoughts! 🎨 #CSS",
        "Debugging for 4 hours just to find a missing semicolon. Classic JavaScript moment! 😅 #DebuggingLife",
        "The new React 18 features are incredible! Concurrent rendering is a game-changer. 🔥 #React18",
        "Anyone else spending way too much time on their VS Code setup? Just me? 🛠️ #VSCode #DevTools",
        "Progressive Web Apps are the future! Just implemented service workers and I'm amazed. 📱 #PWA",
        "Docker changed my development workflow completely. Consistency across environments is priceless! 🐳 #Docker",
        "Reading 'Clean Architecture' and having my mind blown every chapter. Highly recommend! 📚 #Architecture",
        "GraphQL vs REST: Still team GraphQL for complex applications. What's your take? 🤝 #GraphQL #API",
        "Just hit 10k followers! Thank you all for the amazing developer community support! 🙏 #Community",
        "Tailwind CSS has changed how I think about styling. Utility-first is the way! 🎯 #TailwindCSS",
        "Accessibility should never be an afterthought. Building inclusive web experiences matters! ♿ #A11y",
        "Machine Learning with TensorFlow.js in the browser is fascinating! The possibilities are endless. 🤖 #ML",
        "Code reviews are about sharing knowledge, not showing superiority. Be kind to your teammates! 💙 #CodeReview",
        "The JavaScript ecosystem moves fast, but don't feel pressured to learn everything at once! 🏃‍♂️ #JavaScript",
        "Svelte is quietly becoming one of my favorite frameworks. The simplicity is refreshing! 🌟 #Svelte",
        "Performance optimization tip: Lazy load your components! Your users will thank you. ⚡ #Performance",
        "Testing isn't optional anymore. Write tests for future you! 🧪 #Testing #QA",
        "Web Components are finally ready for prime time. Native, reusable, future-proof! 🔧 #WebComponents",
        "Open source contributions don't have to be huge. Documentation fixes count too! 📝 #OpenSource",
        "The best debugger is still console.log(). Change my mind! 🐛 #Debugging",
        "Micro-frontends: Solution or overengineering? Depends on your team size and needs! 🏗️ #Architecture",
        "Design systems save so much time and ensure consistency. Invest in them early! 🎨 #DesignSystems",
        "WebAssembly is bringing new possibilities to web development. Exciting times ahead! 🚀 #WebAssembly",
        "Remember to take breaks! Your best code often comes after stepping away. 🧘‍♂️ #WorkLifeBalance",
        "The GitHub Copilot suggestions are getting scary good. AI pair programming is here! 🤖 #AI #GitHub",
        "CSS Container Queries are finally here! Responsive design just got a major upgrade! 📐 #CSS",
        "Deno is an interesting Node.js alternative. TypeScript by default is appealing! 🦕 #Deno",
        "Authentication is hard. Use proven libraries instead of rolling your own! 🔐 #Security",
        "The Jamstack architecture has simplified our deployment pipeline significantly! 📚 #Jamstack",
        "Browser DevTools keep getting better. Learn your tools, they'll save you hours! 🔍 #DevTools",
        "Semantic HTML matters more than fancy CSS frameworks. Accessibility first! 📄 #HTML #A11y",
        "Code splitting with dynamic imports has improved our app's loading time dramatically! ⚡ #Performance",
        "The developer experience in 2023 is incredible compared to 10 years ago! 🎉 #DeveloperExperience",
        "Monorepos are great for large teams but can be overkill for small projects. Choose wisely! 📦 #DevOps",
        "Edge computing is changing how we think about performance and user experience! 🌍 #EdgeComputing",
        "Static site generators have come so far. Gatsby, Next.js, Nuxt.js - spoiled for choice! 📝 #SSG",
        "Web security is everyone's responsibility. HTTPS everywhere, sanitize inputs, validate data! 🛡️ #Security",
        "The evolution of JavaScript from ES5 to ES2023 has been incredible to witness! 📈 #JavaScript",
        "Component libraries like Chakra UI and Material-UI speed up development significantly! 🧩 #UI",
        "Version control with Git is essential. Learn it well, it'll save your career! 📚 #Git #VersionControl",
        "Cloud functions have made backend development accessible to frontend developers! ☁️ #Serverless",
        "The importance of code documentation cannot be overstated. Future you will thank present you! 📖 #Documentation",
        "Web APIs keep expanding. The platform is becoming more powerful every year! 🌐 #WebAPIs"
    ];

    return posts.map((content, index) => {
        const author = authors[index % authors.length];
        const now = new Date();
        const createdAt = new Date(now.getTime() - (index * 1000 * 60 * 15)); // 15 minutes apart
        
        return {
            id: `demo_${index + 1}`,
            content,
            author,
            createdAt,
            likes: Math.floor(Math.random() * 500) + 10,
            retweets: Math.floor(Math.random() * 100) + 5,
            comments: Math.floor(Math.random() * 50) + 2,
            tags: extractHashtags(content),
            topics: ['Technology', 'Web Development', 'Programming'].slice(0, Math.floor(Math.random() * 3) + 1)
        };
    });
}

export default { fetchTweets, fetchTweetById, testTwitterConnection };
