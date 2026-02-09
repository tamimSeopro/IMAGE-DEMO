import React, { useState } from 'react';
import { SeoData } from '../types';

interface ResultsDisplayProps {
  data: SeoData;
  onDownload: (format: 'json' | 'txt' | 'image' | 'doc') => void;
  isProcessingImage: boolean;
  hasImageSource: boolean;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ data, onDownload, isProcessingImage, hasImageSource }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const PROJECT_DOC_URL = "https://docs.google.com/document/d/1lMS0PdIGhWdr3Y2gHpy_9dSQ2BeSt8shvNcATf6zB-E/edit?tab=t.0#heading=h.b1s2z9cizyh5";

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const copyAllAnalysis = () => {
    const text = `ANALYSIS RESULTS FOR ${data.filename}\n\nTitle: ${data.title}\nSubject: ${data.subject}\nRating: ${data.rating}/5\nCopyright: ${data.copyright}\n\nTAGS (100):\n${data.tags}`;
    copyToClipboard(text, "AnalysisSection");
  };

  const copyAllWebMetadata = () => {
    const text = `WEB OPTIMIZATION METADATA\n\nAlt Text: ${data.alternativeText}\nImage Title: ${data.title}\nCaption: ${data.caption}\nDescription: ${data.comments}`;
    copyToClipboard(text, "WebSection");
  };

  const getFormattedHtml = () => {
    return `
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
  };

  const copyFormattedForDocs = async (shouldOpen = false) => {
    const html = getFormattedHtml();
    const plainText = `SEO Report for ${data.filename}\n\nTitle: ${data.title}\nAlt Text: ${data.alternativeText}\nTags: ${data.tags}`;

    try {
      const blobHtml = new Blob([html], { type: 'text/html' });
      const blobText = new Blob([plainText], { type: 'text/plain' });
      const item = new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText });
      await navigator.clipboard.write([item]);
      
      setCopiedField(shouldOpen ? "Syncing..." : "Formatted Docs");
      if (shouldOpen) window.open(PROJECT_DOC_URL, '_blank');
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Clipboard error:', err);
      copyToClipboard(plainText, "Formatted Docs");
      if (shouldOpen) window.open(PROJECT_DOC_URL, '_blank');
    }
  };

  const renderStarRating = (rating: number) => (
    <div className="flex text-yellow-400 gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} className={`w-6 h-6 ${star <= rating ? "fill-current" : "text-slate-300 fill-current"}`} viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );

  const InfoBlock = ({ label, value, large = false }: { label: string, value: string | number, large?: boolean }) => (
    <div className="mb-6 relative group">
      <div className="flex justify-between items-end mb-2">
        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">{label}</label>
        <button onClick={() => copyToClipboard(String(value), label)} className="text-xs text-brand-600 font-semibold px-2 py-1 bg-brand-50 rounded opacity-0 group-hover:opacity-100 transition-opacity">
          {copiedField === label ? "Copied!" : "Copy"}
        </button>
      </div>
      <div className={`p-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 ${large ? "text-sm leading-relaxed" : "font-medium"}`}>
        {value}
      </div>
    </div>
  );

  const FormRow = ({ label, value, rows = 1 }: { label: string, value: string, rows?: number }) => (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-start border-b border-slate-100 pb-4 last:border-0 last:pb-0">
      <div className="md:col-span-3 text-right">
        <label className="text-sm font-semibold text-slate-500 mt-2 block">
          {label}
        </label>
      </div>
      <div className="md:col-span-9 relative">
         {rows > 1 ? (
            <textarea 
              readOnly 
              className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-sm text-slate-800 focus:outline-none focus:border-brand-300 transition-colors"
              rows={rows}
              value={value}
            />
         ) : (
            <input 
              readOnly 
              type="text" 
              className="w-full bg-slate-50 border border-slate-200 rounded p-2 text-sm text-slate-800 focus:outline-none focus:border-brand-300 transition-colors"
              value={value}
            />
         )}
         <button
            onClick={() => copyToClipboard(value, label)}
            className="absolute top-2 right-2 text-xs text-brand-600 bg-white border border-brand-100 px-2 py-0.5 rounded shadow-sm hover:bg-brand-50 transition-all active:scale-95"
         >
            {copiedField === label ? "Copied" : "Copy"}
         </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Analysis Results Card */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-6 md:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
            <div className="flex flex-col gap-3">
              <h2 className="text-2xl font-bold text-slate-900">Analysis Results</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={copyAllAnalysis}
                  className={`flex items-center gap-2 text-xs font-black px-4 py-2 rounded-full border transition-all transform active:scale-95 ${
                    copiedField === "AnalysisSection" 
                    ? "bg-green-100 border-green-200 text-green-700" 
                    : "bg-brand-600 border-brand-700 text-white hover:bg-brand-700 shadow-md"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                  {copiedField === "AnalysisSection" ? "ALL INFO COPIED!" : "ONE-TAP COPY ALL"}
                </button>
                <button
                  onClick={() => copyFormattedForDocs(true)}
                  className="flex items-center gap-2 text-xs font-bold text-blue-700 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-full border border-blue-100 transition-all hover:shadow-md transform active:scale-95"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
                  {copiedField === "Syncing..." ? "OPENING DOC..." : "MANUAL SYNC TO DOC"}
                </button>
              </div>
            </div>
            <div className="flex flex-col items-end shrink-0">
               <div className="text-xs text-slate-500 mb-1 font-bold uppercase tracking-wider">SEO Rating</div>
               {renderStarRating(data.rating)}
            </div>
          </div>

          <InfoBlock label="SEO Title" value={data.title} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoBlock label="Subject" value={data.subject} />
            <InfoBlock label="Copyright" value={data.copyright} />
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-end mb-2">
               <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">SEO Tags (100)</label>
               <button onClick={() => copyToClipboard(data.tags, "Tags")} className="text-xs bg-brand-100 text-brand-700 px-3 py-1 rounded-full font-bold hover:bg-brand-200 transition-colors">
                  {copiedField === "Tags" ? "Copied!" : "Copy Tags"}
               </button>
            </div>
            <div className="p-4 rounded-lg border border-brand-100 bg-brand-50/50 text-slate-700 text-xs font-mono leading-relaxed break-words h-40 overflow-y-auto">
               {data.tags}
            </div>
          </div>
        </div>
      </div>

      {/* Web Optimization Card */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
         <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
               <h3 className="text-lg font-bold text-slate-800">Web Optimization Metadata</h3>
               <p className="text-sm text-slate-500">Essential fields for CMS, WordPress, and Shopify</p>
            </div>
            <button
               onClick={copyAllWebMetadata}
               className={`flex items-center gap-2 text-xs font-black px-4 py-2 rounded-full border transition-all transform active:scale-95 ${
                 copiedField === "WebSection" 
                 ? "bg-green-100 border-green-200 text-green-700" 
                 : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm"
               }`}
            >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
               {copiedField === "WebSection" ? "WEB INFO COPIED!" : "COPY ALL WEB INFO"}
            </button>
         </div>
         <div className="p-6 md:p-8 space-y-4">
            <FormRow label="Alt Text (Accessibility)" value={data.alternativeText} rows={2} />
            <FormRow label="Image Title" value={data.title} />
            <FormRow label="Caption" value={data.caption} rows={2} />
            <FormRow label="Description (Comments)" value={data.comments} rows={4} />
         </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 p-6 md:p-8">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Export Options</h3>
          {hasImageSource ? (
            <button
              onClick={() => onDownload('image')}
              disabled={isProcessingImage}
              className={`w-full bg-brand-600 hover:bg-brand-700 text-white px-6 py-4 rounded-xl font-black text-lg shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-3 mb-6 ${isProcessingImage ? 'opacity-75 cursor-wait' : ''}`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              {isProcessingImage ? 'Processing Metadata...' : 'Download Image with SEO Embedded'}
            </button>
          ) : (
             <div className="w-full bg-slate-50 border border-slate-200 text-slate-500 px-6 py-4 rounded-xl font-medium text-center mb-6 text-sm">
                Metadata embedding requires a fresh upload.
             </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button onClick={() => onDownload('doc')} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-3 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
              Save as .DOC
            </button>
            <button onClick={() => onDownload('json')} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-3 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
              Save as JSON
            </button>
            <button onClick={() => onDownload('txt')} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-3 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
              Save as TXT
            </button>
          </div>
      </div>
    </div>
  );
};

export default ResultsDisplay;