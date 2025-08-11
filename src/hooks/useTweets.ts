import { useEffect, useState } from 'react';
import { fetchTweets } from '../services/xClient';
import { Post } from '../types';

const useTweets = () => {
    const [tweets, setTweets] = useState<Post[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadTweets = async () => {
            try {
                const data = await fetchTweets();
                setTweets(data);
            } catch (err) {
                setError('Failed to fetch tweets');
            } finally {
                setLoading(false);
            }
        };

        loadTweets();
    }, []);

    return { tweets, loading, error };
};

export default useTweets;