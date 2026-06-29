import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Calendar, User, ArrowRight, Loader2 } from 'lucide-react';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          id,
          title,
          content,
          created_at,
          author_id
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Fetch user emails for the authors (since we can't join auth.users directly via select sometimes due to RLS, but we can try. Actually in Supabase, joining auth.users requires a secure function or exposing it. For simplicity, we just show a placeholder or if we had a profiles table. Since the user asked for "Author snippet", and we only have auth.users, we might not get email without an admin function. We will show author_id or a generic user).
      // Wait, let's just display the ID or "User" for now if we don't have a public profiles table.
      
      setPosts(data);
    } catch (error) {
      console.error('Error fetching posts:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const truncate = (text, length) => {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
          The BlogSpace Journal
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Insights, thoughts, and stories from our community of writers and thinkers.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-12 glass rounded-2xl">
          <h3 className="text-lg font-medium text-gray-900">No posts yet</h3>
          <p className="mt-2 text-gray-500">Be the first to write a post!</p>
          <Link
            to="/create"
            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Create Post
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="glass rounded-2xl overflow-hidden flex flex-col transition-transform hover:-translate-y-1 hover:shadow-2xl duration-300">
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={16} />
                    <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
                  </div>
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-3 line-clamp-2">
                  {post.title}
                </h2>
                
                <p className="text-gray-600 mb-6 flex-1 line-clamp-3">
                  {post.content}
                </p>
                
                <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium">
                      <User size={16} />
                    </div>
                    <span className="text-sm font-medium text-gray-900">Author</span>
                  </div>
                  
                  <Link 
                    to={`/post/${post.id}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    Read more
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
