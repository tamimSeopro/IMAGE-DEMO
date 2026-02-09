import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ResultsDisplay from './components/ResultsDisplay';
import HistorySidebar from './components/HistorySidebar';
import { analyzeImage } from './services/geminiService';
import { embedMetadata } from './services/metadataService';
import { AppState, SeoData } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [originalBase64, setOriginalBase64] = useState<string | null>(null);
  const [seoData, setSeoData] = useState<SeoData | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [showSyncSuccess, setShowSyncSuccess] = useState(false);
  
  // History State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [history, setHistory] = useState<SeoData[]>([]);

  const PROJECT_DOC_URL = "https://docs.google.com/document/d/1lMS0PdIGhWdr3Y2gHpy_9dSQ2BeSt8shvNcATf6zB-E/edit?tab=t.0#heading=h.b1s2z9cizyh5";
  const RETENTION_PERIOD_MS = 30 * 24 * 60 * 60 * 1000; // 30 Days

  // Load and Cleanup history on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('seo_history');
      if (saved) {
        const parsed: SeoData[] = JSON.parse(saved);
        const now = Date.now();
        // Filter out items older than 30 days
        const validHistory = parsed.filter(item => {
          if (!item.timestamp) return false;
          return (now - item.timestamp) < RETENTION_PERIOD_MS;
        });
        
        setHistory(validHistory);
        // Sync cleaned history back to storage
        if (validHistory.length !== parsed.length) {
          localStorage.setItem('seo_history', JSON.stringify(validHistory));
        }
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  const saveToHistory = (newItem: SeoData) => {
    setHistory(prev => {
      const now = Date.now();
      // Ensure we only keep items from the last 30 days even when adding new ones
      const updated = [newItem, ...prev].filter(item => {
        if (!item.timestamp) return false;
        return (now - item.timestamp) < RETENTION_PERIOD_MS;
      }).slice(0, 100); // Limit to 100 items max for storage health
      
      localStorage.setItem('seo_history', JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear all history?")) {
      setHistory([]);
      localStorage.removeItem('seo_history');
    }
  };

  const performSyncToDocs = async (data: SeoData) => {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h1 style="color: #0284c7; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 20px;">Image SEO Report: ${data.filename}</h1>
        <p style="color: #64748b; font-size: 14px;"><strong>Generated on:</strong> ${new Date().toLocaleString()}</p>
        
        <h3 style="color: #0f172a; background: #f1f5f9; padding: 8px 12px; border-radius: 4px; margin-top: 25px;">Basic Metadata</h3>
        <p style="margin: 10px 0;"><strong>Title:</strong> ${data.title}</p>
        <p style="margin: 10px 0;"><strong>Subject:</strong> ${data.subject}</p>
        <p style="margin: 10px 0;"><strong>Rating:</strong> ${data.rating} / 5 Stars</p>
        <p style="margin: 10px 0;"><strong>Copyright:</strong> ${data.copyright}</p>

        <h3 style="color: #0f172a; background: #f1f5f9; padding: 8px 12px; border-radius: 4px; margin-top: 25px;">Web Optimization (CMS Fields)</h3>
        <p style="margin: 10px 0;"><strong>Alternative Text (Alt Tag):</strong> ${data.alternativeText}</p>
        <p style="margin: 10px 0;"><strong>Caption:</strong> ${data.caption}</p>
        <p style="margin: 10px 0;"><strong>Description (Comments):</strong> ${data.comments}</p>

        <h3 style="color: #0f172a; background: #f1f5f9; padding: 8px 12px; border-radius: 4px; margin-top: 25px;">SEO Tags (100)</h3>
        <p style="font-size: 11px; line-height: 1.6; color: #334155; background: #fafafa; padding: 15px; border-radius: 4px; border: 1px solid #eee;">${data.tags}</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 40px 0;" />
      </div>
    `;
    const plainText = `SEO Report for ${data.filename}\n\nTitle: ${data.title}\nAlt Text: ${data.alternativeText}\nTags: ${data.tags}`;

    try {
      const blobHtml = new Blob([html], { type: 'text/html' });
      const blobText = new Blob([plainText], { type: 'text/plain' });
      const item = new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText });
      await navigator.clipboard.write([item]);
      
      const win = window.open(PROJECT_DOC_URL, '_blank');
      if (!win || win.closed || typeof win.closed === 'undefined') {
        setShowSyncSuccess(true);
      }
    } catch (err) {
      console.error("Failed auto-sync copy:", err);
      setShowSyncSuccess(true);
    }
  };

  const handleHistorySelect = (item: SeoData) => {
    setSeoData(item);
    setFileName(item.filename);
    setAppState(AppState.SUCCESS);
    setOriginalBase64(null);
    setPreviewUrl(null);
    setIsHistoryOpen(false);
    setShowSyncSuccess(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageSelect = async (base64: string, mimeType: string, file: File) => {
    setAppState(AppState.ANALYZING);
    setPreviewUrl(URL.createObjectURL(file));
    setOriginalBase64(base64);
    setFileName(file.name);
    setSeoData(null);
    setIsHistoryOpen(false);
    setShowSyncSuccess(false);

    try {
      const result = await analyzeImage(base64, mimeType);
      
      const completeData: SeoData = {
        ...result,
        copyright: 'tamimseopro',
        filename: file.name,
        id: crypto.randomUUID(),
        timestamp: Date.now()
      };
      
      setSeoData(completeData);
      saveToHistory(completeData);
      setAppState(AppState.SUCCESS);
      
      // Automatic sync and open
      await performSyncToDocs(completeData);
      
    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
    }
  };

  const handleDownload = async (format: 'json' | 'txt' | 'image' | 'doc') => {
    if (!seoData) return;

    if (format === 'image') {
      if (!originalBase64) {
        alert("Image source missing. Re-upload to embed metadata.");
        return;
      }
      try {
        setIsProcessingImage(true);
        const newImageDataUrl = await embedMetadata(originalBase64, seoData);
        const link = document.createElement('a');
        link.href = newImageDataUrl;
        const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
        link.download = `${nameWithoutExt}-optimized.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (e) {
        console.error("Embed error:", e);
        alert("Failed to embed metadata.");
      } finally {
        setIsProcessingImage(false);
      }
      return;
    }

    let content = '';
    let type = '';
    let extension = '';

    if (format === 'json') {
      content = JSON.stringify(seoData, null, 2);
      type = 'application/json';
      extension = 'json';
    } else if (format === 'doc') {
      content = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'><title>SEO Report</title></head>
        <body style="font-family: Arial;">
          <h1 style="color: #0284c7;">Image SEO Report: ${seoData.filename}</h1>
          <p>Generated: ${new Date().toLocaleString()}</p>
          <hr/>
          <h2>Standard Metadata</h2>
          <p><strong>Title:</strong> ${seoData.title}</p>
          <p><strong>Subject:</strong> ${seoData.subject}</p>
          <p><strong>Rating:</strong> ${seoData.rating} Stars</p>
          <p><strong>Copyright:</strong> ${seoData.copyright}</p>
          <h2>Web & CMS Optimization</h2>
          <p><strong>Alt Text:</strong> ${seoData.alternativeText}</p>
          <p><strong>Caption:</strong> ${seoData.caption}</p>
          <p><strong>Description:</strong> ${seoData.comments}</p>
          <h2>SEO Tags</h2>
          <p style="font-size: 10pt;">${seoData.tags}</p>
        </body>
        </html>
      `.trim();
      type = 'application/msword';
      extension = 'doc';
    } else {
      content = `FILE ANALYSIS REPORT\n====================\nFilename: ${seoData.filename}\n\nTITLE: ${seoData.title}\nALT TEXT: ${seoData.alternativeText}\nCAPTION: ${seoData.caption}\nDESCRIPTION: ${seoData.comments}\n\nTAGS:\n${seoData.tags}`.trim();
      type = 'text/plain';
      extension = 'txt';
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
    link.download = `seo-${nameWithoutExt}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setPreviewUrl(null);
    setSeoData(null);
    setOriginalBase64(null);
    setShowSyncSuccess(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative overflow-x-hidden">
      <Header onHistoryClick={() => setIsHistoryOpen(true)} />

      <HistorySidebar 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={handleHistorySelect}
        onClear={clearHistory}
      />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {appState === AppState.IDLE && (
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4">
              Image SEO & Sync Pro
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Analyze images, generate professional SEO data, and automatically sync everything to your Google Doc.
            </p>
          </div>
        )}

        {showSyncSuccess && (
          <div className="mb-8 p-6 bg-blue-600 rounded-2xl shadow-2xl text-white flex flex-col md:flex-row items-center justify-between gap-6 animate-bounce-in border-4 border-blue-400">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-full">
                <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold uppercase tracking-tight">Data Copied & Ready!</h3>
                <p className="text-blue-100 font-medium">Click to open your Doc and press <kbd className="bg-blue-800 px-2 py-0.5 rounded text-white font-bold">Ctrl+V</kbd> to paste.</p>
              </div>
            </div>
            <a 
              href={PROJECT_DOC_URL} 
              target="_blank" 
              className="bg-white text-blue-700 px-10 py-4 rounded-xl font-black shadow-lg hover:bg-blue-50 transition-all transform active:scale-95 text-center w-full md:w-auto uppercase tracking-wider"
            >
              Open Doc & Paste
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Step 1: Upload Image</h3>
              <ImageUploader 
                onImageSelected={handleImageSelect} 
                isLoading={appState === AppState.ANALYZING} 
              />
              
              {appState === AppState.ANALYZING && (
                <div className="mt-6 flex flex-col items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-brand-600 mb-4"></div>
                  <p className="text-brand-600 font-bold text-lg animate-pulse">Gemini Analysis in Progress...</p>
                  <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">Generating Alt Text & 100 Tags</p>
                </div>
              )}

              {appState === AppState.ERROR && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  <span className="font-bold">Error:</span> Analysis failed. Check API configuration.
                  <button onClick={handleReset} className="block mt-2 underline text-red-800 font-black uppercase text-xs">Try Again</button>
                </div>
              )}
            </div>

            {(previewUrl || (appState === AppState.SUCCESS && !previewUrl)) && (
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3">File Preview</h3>
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-full h-auto rounded-lg object-contain bg-slate-100 max-h-[400px]" />
                ) : (
                  <div className="w-full h-32 bg-slate-100 rounded-lg flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                    <span className="text-sm font-medium text-slate-500">{fileName}</span>
                  </div>
                )}
                {appState === AppState.SUCCESS && (
                    <button onClick={handleReset} className="w-full mt-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium text-sm transition-colors">
                        Process Another Image
                    </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            {appState === AppState.SUCCESS && seoData && (
              <ResultsDisplay 
                data={seoData} 
                onDownload={handleDownload} 
                isProcessingImage={isProcessingImage}
                hasImageSource={!!originalBase64}
              />
            )}
            
            {appState === AppState.IDLE && (
              <div className="hidden lg:flex h-full items-center justify-center p-12 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <div className="text-center text-slate-400">
                  <svg className="w-16 h-16 mx-auto mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 011.414.586l5.414 5.414a1 1 0 01.586 1.414V19a2 2 0 01-2 2z"/></svg>
                  <p className="font-bold">Awaiting Analysis...</p>
                  <p className="text-xs mt-2">Complete SEO data will automatically appear and copy here.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;