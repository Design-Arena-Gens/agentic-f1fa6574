'use client';

import { useState } from 'react';

interface AnalysisResult {
  problematicWords: string[];
  suggestions: string[];
  cleanedPrompt: string;
  severity: 'low' | 'medium' | 'high';
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const analyzePrompt = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      setAnalysis(data);
    } catch (error) {
      console.error('Error analyzing prompt:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            AI Prompt Analyzer
          </h1>
          <p className="text-gray-300 text-lg">
            Identify problematic words that cause image generation errors
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-6 md:p-8 border border-white/20">
          <div className="mb-6">
            <label htmlFor="prompt" className="block text-white font-medium mb-2">
              Paste Your Prompt
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your image generation prompt here..."
              className="w-full h-40 p-4 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            />
          </div>

          <button
            onClick={analyzePrompt}
            disabled={loading || !prompt.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Analyzing...' : 'Analyze Prompt'}
          </button>

          {analysis && (
            <div className="mt-8 space-y-6">
              <div className="bg-white/5 border border-white/20 rounded-lg p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-semibold text-white">Analysis Results</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    analysis.severity === 'high' ? 'bg-red-500/20 text-red-300' :
                    analysis.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                    'bg-green-500/20 text-green-300'
                  }`}>
                    {analysis.severity.toUpperCase()} RISK
                  </span>
                </div>

                {analysis.problematicWords.length > 0 ? (
                  <div className="mb-4">
                    <h4 className="text-white font-medium mb-2">Problematic Words/Phrases:</h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.problematicWords.map((word, index) => (
                        <span
                          key={index}
                          className="bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-sm border border-red-500/30"
                        >
                          {word}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-green-300 mb-4">✓ No problematic words detected!</p>
                )}

                {analysis.suggestions.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-white font-medium mb-2">Suggestions:</h4>
                    <ul className="space-y-2">
                      {analysis.suggestions.map((suggestion, index) => (
                        <li key={index} className="text-gray-300 text-sm flex items-start">
                          <span className="text-blue-400 mr-2">•</span>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.cleanedPrompt && analysis.cleanedPrompt !== prompt && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-medium">Cleaned Prompt:</h4>
                      <button
                        onClick={() => copyToClipboard(analysis.cleanedPrompt)}
                        className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="bg-white/5 border border-white/20 rounded p-4 text-gray-300 text-sm">
                      {analysis.cleanedPrompt}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-400 text-sm">
            This tool helps identify words that may cause issues with AI image generation models
          </p>
        </div>
      </div>
    </div>
  );
}
