export interface Post {
    id: string;
    content: string;
    author: User;
    createdAt: Date;
    likes: number;
    retweets: number;
    comments: number;
    tags?: string[];
    topics?: string[];
    media?: MediaItem[];
    threadId?: string;
}

export interface User {
    id: string;
    username: string;
    displayName: string;
    profileImageUrl: string;
    verified?: boolean;
}

export interface MediaItem {
    type: 'photo' | 'video' | 'gif';
    url: string;
    alt?: string;
}

export interface Filters {
    hasMedia: boolean;
    author: string;
    excludeKeywords: string[];
    includeKeywords: string[];
    tags: string[];
}

export interface Collection {
    id: string;
    name: string;
    posts: Post[];
    created: Date;
    isPublic: boolean;
}