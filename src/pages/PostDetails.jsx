import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, ArrowLeft, Calendar, User, MessageSquare, Trash2, Edit2 } from 'lucide-react';

const PostDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentContent, setCommentContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPostAndComments();
  }, [id]);

  const fetchPostAndComments = async () => {
    try {
      setLoading(true);
      
      // Fetch post
      const { data: postData, error: postError } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .single();
        
      if (postError) throw postError;
      setPost(postData);

      // Fetch comments
      const { data: commentsData, error: commentsError } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', id)
        .order('created_at', { ascending: true });
        
      if (commentsError) throw commentsError;
      setComments(commentsData);
      
    } catch (error) {
      console.error('Error fetching data:', error.message);
      setError('Could not load the post.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentContent.trim() || !user) return;
    
    setSubmitting(true);
    
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([{
          post_id: id,
          author_id: user.id,
          content: commentContent.trim()
        }])
        .select();
        
      if (error) throw error;
      
      setComments([...comments, data[0]]);
      setCommentContent('');
    } catch (error) {
      console.error('Error adding comment:', error.message);
      alert('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      navigate('/');
    } catch (error) {
      console.error('Error deleting post:', error.message);
      alert('Failed to delete post');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;
    
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);
        
      if (error) throw error;
      setComments(comments.filter(c => c.id !== commentId));
    } catch (error) {
      console.error('Error deleting comment:', error.message);
      alert('Failed to delete comment');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Post not found'}</h2>
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 font-medium">
          Return to home
        </Link>
      </div>
    );
  }

  const isAuthor = user && post.author_id === user.id;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 mb-8 transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        Back to feed
      </Link>

      <article className="glass rounded-2xl p-8 sm:p-12 shadow-xl mb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <User size={16} />
              <span>Author</span>
            </div>
            <span className="text-gray-300">•</span>
            <div className="flex items-center gap-1.5">
              <Calendar size={16} />
              <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
            </div>
          </div>
          
          {isAuthor && (
            <div className="flex items-center gap-2">
              <Link
                to={`/edit/${post.id}`}
                className="inline-flex items-center p-2 text-gray-500 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 rounded-lg transition-colors"
                title="Edit post"
              >
                <Edit2 size={18} />
              </Link>
              <button
                onClick={handleDeletePost}
                className="inline-flex items-center p-2 text-gray-500 hover:text-red-600 bg-gray-50 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete post"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-8 leading-tight">
          {post.title}
        </h1>

        <div className="prose prose-lg prose-indigo max-w-none text-gray-700 whitespace-pre-wrap">
          {post.content}
        </div>
      </article>

      {/* Comments Section */}
      <div className="glass rounded-2xl p-8 sm:p-10 shadow-lg">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
          <MessageSquare className="text-indigo-600" />
          <h2 className="text-2xl font-bold text-gray-900">
            Comments ({comments.length})
          </h2>
        </div>

        {user ? (
          <form onSubmit={handleAddComment} className="mb-10">
            <label htmlFor="comment" className="sr-only">Add your comment</label>
            <div className="flex gap-4">
              <div className="flex-shrink-0 mt-1">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shadow-sm">
                  {user.email.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="flex-grow">
                <textarea
                  id="comment"
                  rows={3}
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder="What are your thoughts?"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white/50 backdrop-blur-sm transition-all shadow-sm resize-y"
                  required
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !commentContent.trim()}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
                  >
                    {submitting ? 'Posting...' : 'Post Comment'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="bg-gray-50 rounded-xl p-6 text-center mb-10 border border-gray-100">
            <p className="text-gray-600 mb-4">You must be logged in to leave a comment.</p>
            <div className="flex justify-center gap-4">
              <Link to="/login" className="text-indigo-600 font-medium hover:text-indigo-700">Log in</Link>
              <span className="text-gray-300">|</span>
              <Link to="/register" className="text-indigo-600 font-medium hover:text-indigo-700">Sign up</Link>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-4 group">
              <div className="flex-shrink-0 mt-1">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-medium shadow-sm">
                  <User size={18} />
                </div>
              </div>
              <div className="flex-grow bg-white/60 rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">User</span>
                    <span className="text-gray-400 text-sm">•</span>
                    <time dateTime={comment.created_at} className="text-sm text-gray-500">
                      {formatDate(comment.created_at)}
                    </time>
                  </div>
                  {user && user.id === comment.author_id && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                      title="Delete comment"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
              </div>
            </div>
          ))}
          
          {comments.length === 0 && (
            <p className="text-center text-gray-500 py-8 italic">
              No comments yet. Be the first to share your thoughts!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetails;
