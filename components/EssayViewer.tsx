
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Essay } from '../types';
import { format } from 'date-fns';
import { Loader2, Edit3, Trash2, ArrowLeft, Share2 } from 'lucide-react';

interface EssayViewerProps {
  id: string;
  onEdit: (id: string) => void;
  onDelete: () => void;
}

export const EssayViewer: React.FC<EssayViewerProps> = ({ id, onEdit, onDelete }) => {
  const [essay, setEssay] = useState<Essay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    const fetchEssay = async () => {
      try {
        const { data, error } = await supabase
          .from('essays')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setEssay(data);

        const localTokens = JSON.parse(localStorage.getItem('write_on_tokens') || '{}');
        const token = localTokens[id];
        setIsOwner(!!token && token === data.edit_token);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEssay();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("This story will be erased from history. Proceed?")) return;
    
    setIsDeleting(true);
    try {
      const localTokens = JSON.parse(localStorage.getItem('write_on_tokens') || '{}');
      const token = localTokens[id];
      
      const { error } = await supabase
        .from('essays')
        .delete()
        .eq('id', id)
        .eq('edit_token', token);

      if (error) throw error;

      delete localTokens[id];
      localStorage.setItem('write_on_tokens', JSON.stringify(localTokens));
      onDelete();
    } catch (err: any) {
      alert("Error erasing record: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    // Silent notification is better for Zen apps
    alert("Permalink copied.");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-300 dark:text-zinc-700" />
      </div>
    );
  }

  if (error || !essay) {
    return (
      <div className="text-center py-32 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-900">
        <p className="text-zinc-500 font-serif italic text-lg">This page is currently blank.</p>
        <button 
          onClick={() => window.location.hash = ''}
          className="mt-6 text-xs uppercase tracking-widest font-bold text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Back Home
        </button>
      </div>
    );
  }

  return (
    <article className="pb-32">
      <div className="mb-14">
        <div className="flex justify-between items-center mb-12">
           <button 
            onClick={() => window.location.hash = ''}
            className="flex items-center gap-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors text-xs uppercase tracking-widest font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button 
              onClick={handleShare}
              className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 transition-all active:scale-90"
              title="Copy Permalink"
            >
              <Share2 className="w-4 h-4 text-zinc-400" />
            </button>
            {isOwner && (
              <>
                <button 
                  onClick={() => onEdit(id)}
                  className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 transition-all active:scale-90"
                  title="Edit Manuscript"
                >
                  <Edit3 className="w-4 h-4 text-zinc-400" />
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-950/30 transition-all active:scale-90"
                  title="Erase Forever"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </>
            )}
          </div>
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#171717] dark:text-[#f5f5f5] mb-8 leading-[1.1]">
          {essay.title}
        </h1>
        <div className="flex items-center gap-3 text-zinc-400 dark:text-zinc-500 text-xs uppercase tracking-[0.2em] font-bold">
          <span className="text-[#171717]/80 dark:text-[#f5f5f5]/80">{essay.author_name}</span>
          <span className="text-zinc-200 dark:text-zinc-850">/</span>
          <span>{format(new Date(essay.created_at), 'MMMM d, yyyy')}</span>
        </div>
      </div>

      <div className="prose prose-zinc dark:prose-invert max-w-none">
        <p className="text-xl sm:text-2xl font-serif leading-[1.75] whitespace-pre-wrap text-[#171717]/90 dark:text-[#f5f5f5]/90">
          {essay.body}
        </p>
      </div>
    </article>
  );
};
