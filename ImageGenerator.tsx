
import React, { useState } from 'react';
import { generateMarketImage } from '../services/geminiService';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    try {
      const url = await generateMarketImage(prompt, aspectRatio);
      setImgUrl(url);
    } catch (err) {
      console.error(err);
      alert("Image generation failed. Try a different prompt.");
    } finally {
      setLoading(false);
    }
  };

  const ratios = ['1:1', '3:4', '4:3', '9:16', '16:9'];

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-2xl border border-slate-700">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <span className="text-orange-400">🎨</span> Market Visualizer
      </h2>
      <p className="text-slate-400 text-sm mb-4">Generate custom educational diagrams or market psychology visuals.</p>
      
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Visual Prompt</label>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            rows={3}
            placeholder="e.g., A stylized diagram showing a liquidity sweep at the previous daily high"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Aspect Ratio</label>
          <div className="flex flex-wrap gap-2">
            {ratios.map(r => (
              <button
                key={r}
                onClick={() => setAspectRatio(r)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  aspectRatio === r ? 'bg-orange-600 text-white' : 'bg-slate-900 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? 'Designing...' : 'Generate Visualization'}
        </button>

        {imgUrl && (
          <div className="mt-4 rounded-lg overflow-hidden border border-slate-700 shadow-inner">
            <img src={imgUrl} alt="Generated" className="w-full h-auto" />
            <a 
              href={imgUrl} 
              download="market-visual.png" 
              className="block w-full text-center py-2 bg-slate-900 text-slate-400 text-xs hover:text-white"
            >
              Download Image
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
