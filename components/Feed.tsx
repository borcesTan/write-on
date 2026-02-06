
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Essay } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { Loader2 } from 'lucide-react';

interface FeedProps {
  onEssayClick: (id: string) => void;
}

export const Feed: React.FC<FeedProps> = ({ onEssayClick }) => {
  const [essays, setEssays] = useState<Essay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEssays = async () => {
      try {
        const { data, error } = await supabase
          .from('essays')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setEssays(data || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEssays();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-300 dark:text-zinc-700" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 bg-red-50/50 dark:bg-red-950/10 rounded-2xl border border-red-100 dark:border-red-900/30">
        <p className="text-red-500 font-medium">Unable to connect to the library.</p>
        <p className="text-zinc-500 text-sm mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {essays.length === 0 ? (
        <div className="text-center py-32">
          <p className="text-zinc-400 text-lg font-serif italic">The shelves are currently empty.</p>
          <p className="text-zinc-500 text-sm mt-2 uppercase tracking-widest font-bold">Start writing</p>
        </div>
      ) : (
        essays.map((essay) => (
          <article 
            key={essay.id}
            onClick={() => onEssayClick(essay.id)}
            className="group cursor-pointer space-y-3 transition-all duration-300 hover:translate-x-1"
          >
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] dark:text-[#f5f5f5] group-hover:opacity-60 transition-opacity">
              {essay.title}
            </h2>
            <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 text-xs uppercase tracking-widest font-bold">
              <span className="text-zinc-600 dark:text-zinc-300">{essay.author_name}</span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <span>{formatDistanceToNow(new Date(essay.created_at))} ago</span>
            </div>
            <div className="h-px w-12 bg-zinc-200 dark:bg-zinc-850 group-hover:w-full transition-all duration-500"></div>
          </article>
        ))
      )}
    </div>
  );
};
