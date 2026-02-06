
import React, { useState, useEffect, useRef } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { supabase } from '../supabase';
import { Loader2, Check, ArrowLeft } from 'lucide-react';

interface EditorProps {
  id?: string;
  onPublish: (id: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ id, onPublish }) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const [error, setError] = useState<string | null>(null);
  
  const titleRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (id) {
      const fetchEssay = async () => {
        try {
          const { data, error } = await supabase
            .from('essays')
            .select('*')
            .eq('id', id)
            .single();

          if (error) throw error;
          setTitle(data.title);
          setAuthor(data.author_name);
          setBody(data.body);
        } catch (err: any) {
          setError("Failed to load essay for editing.");
        } finally {
          setFetching(false);
        }
      };
      fetchEssay();
    } else {
      setTimeout(() => titleRef.current?.focus(), 100);
    }
  }, [id]);

  const handlePublish = async () => {
    if (!title.trim() || !body.trim()) {
      setError("Every story needs a title and a voice.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const essayData = {
        title,
        body,
        author_name: author.trim() || "Anonymous",
      };

      let response;
      if (id) {
        const localTokens = JSON.parse(localStorage.getItem('write_on_tokens') || '{}');
        const token = localTokens[id];
        
        if (!token) throw new Error("Permission denied: Original draft ownership not verified.");

        response = await supabase
          .from('essays')
          .update(essayData)
          .eq('id', id)
          .eq('edit_token', token)
          .select()
          .single();
      } else {
        response = await supabase
          .from('essays')
          .insert([essayData])
          .select()
          .single();
      }

      const { data, error: supError } = response;
      if (supError) throw supError;

      if (data.edit_token) {
        const localTokens = JSON.parse(localStorage.getItem('write_on_tokens') || '{}');
        localTokens[data.id] = data.edit_token;
        localStorage.setItem('write_on_tokens', JSON.stringify(localTokens));
      }

      onPublish(data.id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-300 dark:text-zinc-700" />
      </div>
    );
  }

  return (
    <div className="max-w-none mx-auto pb-32">
      <div className="mb-12">
        <button 
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors mb-12 text-xs uppercase tracking-widest font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Discard</span>
        </button>
        
        <TextareaAutosize
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="A compelling title..."
          className="w-full bg-transparent text-4xl sm:text-5xl font-bold tracking-tight outline-none placeholder:text-zinc-200 dark:placeholder:text-zinc-850 resize-none border-none leading-[1.1]"
        />
        
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Anonymous"
          className="w-full bg-transparent mt-6 text-zinc-400 font-bold text-xs uppercase tracking-[0.2em] outline-none border-none"
        />
      </div>

      <TextareaAutosize
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Begin your narrative..."
        className="w-full bg-transparent text-xl sm:text-2xl font-serif leading-relaxed outline-none placeholder:text-zinc-200 dark:placeholder:text-zinc-850 resize-none min-h-[400px] border-none text-[#171717]/90 dark:text-[#f5f5f5]/90"
      />

      <div className="fixed bottom-10 left-0 right-0 px-6 z-40 pointer-events-none">
        <div className="max-w-[680px] mx-auto flex flex-col items-center gap-4">
          {error && (
            <div className="bg-red-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-xl animate-in slide-in-from-bottom-2 pointer-events-auto">
              {error}
            </div>
          )}
          
          <button
            onClick={handlePublish}
            disabled={loading}
            className="pointer-events-auto group flex items-center gap-2 bg-[#171717] dark:bg-[#f5f5f5] text-white dark:text-[#171717] px-8 py-4 rounded-full font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Check className="w-5 h-5" />
            )}
            <span className="text-sm uppercase tracking-widest">{id ? 'Save Changes' : 'Publish Story'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
