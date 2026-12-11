import React, { useState } from 'react';
import { withPortal } from './withPortal';
import type { MinistryPost, MinistryPostComment } from '../types';

interface MinistryPostCommentModalProps {
  post: MinistryPost | null;
  onClose: () => void;
  onAddComment: (postId: string, commentText: string) => void;
}

const MinistryPostCommentModalBase: React.FC<MinistryPostCommentModalProps> = ({
  post,
  onClose,
  onAddComment
}) => {
  const [newComment, setNewComment] = useState('');

  if (!post) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    onAddComment(post.id, newComment.trim());
    setNewComment('');
  };

  return (
    <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[80vh] border border-stone-200">
        
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2">
            <span className="text-xl">{post.ministryIcon}</span>
            <div>
              <h3 className="font-bold text-stone-900 text-sm">{post.ministryName}</h3>
              <p className="text-[10px] text-stone-500">Citizen Comments & Feedback • {post.district} District</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-200 text-stone-600 font-bold hover:bg-stone-300 flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>

        {/* Post Preview Teaser */}
        <div className="p-3 bg-teal-50/50 border-b border-teal-100/60 flex items-center gap-3">
          <img src={post.mediaUrl} alt="Thumbnail" className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
          <p className="text-xs font-semibold text-stone-800 line-clamp-2">{post.headline}</p>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {(!post.comments || post.comments.length === 0) ? (
            <div className="text-center py-8 text-stone-400 text-xs">
              💬 No comments yet. Be the first native citizen to comment or ask a question!
            </div>
          ) : (
            post.comments.map(c => (
              <div key={c.id} className="space-y-2 border-b border-stone-100 pb-3">
                <div className="flex items-start gap-3">
                  <img src={c.userAvatar} alt={c.userName} className="w-8 h-8 rounded-full object-cover ring-2 ring-primary-500/30 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-stone-900">{c.userName}</span>
                      <span className="text-[9px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded font-medium">📍 {c.userDistrict}</span>
                      <span className="text-[10px] text-stone-400 ml-auto">{c.timestamp}</span>
                    </div>
                    <p className="text-xs text-stone-700 mt-1 leading-relaxed">{c.text}</p>
                  </div>
                </div>

                {/* Official Response if present */}
                {c.officialReply && (
                  <div className="ml-11 bg-brand-50 border border-brand-200/80 p-2.5 rounded-2xl space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-crimson-800">
                      <span>✓ Official Response</span>
                      <span>•</span>
                      <span className="text-[10px] font-medium text-crimson-600">{c.officialReply.officialName}</span>
                    </div>
                    <p className="text-xs text-stone-800 font-medium">{c.officialReply.text}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Add Comment Input */}
        <form onSubmit={handleSubmit} className="p-3 border-t border-stone-200 bg-stone-50 flex items-center gap-2">
          <input
            type="text"
            placeholder="Write a comment or query to Ministry..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 px-4 py-2.5 text-xs rounded-full bg-white border border-stone-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-primary-700 hover:bg-primary-800 text-white font-bold text-xs rounded-full transition-all shadow-sm flex-shrink-0"
          >
            Post
          </button>
        </form>

      </div>
    </div>
  );
};

export const MinistryPostCommentModal = withPortal(MinistryPostCommentModalBase);
