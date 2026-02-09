# TamimSEOPro Image Analyzer

A professional AI-powered tool for generating Image SEO metadata (Alt Text, 100 Tags, Titles, Captions) and automatically syncing it with Google Docs.

## Features
- **AI Analysis**: Powered by Gemini 3 Flash for deep image understanding.
- **Bulk Tags**: Generates exactly 100 SEO-optimized keywords.
- **Web Optimization**: Ready-to-use fields for WordPress, Shopify, and CMS.
- **Auto-Sync**: Automatically copies data and opens your project Google Doc.
- **Embedded Metadata**: Download images with SEO data written directly into the file (IPTC/Exif).
- **30-Day Backup**: Local history retention for your past 30 days of work.

## Vercel Deployment Instructions

1. **Push to GitHub**: Upload all project files to a GitHub repository.
2. **Import to Vercel**: Connect your GitHub account to Vercel and import the repo.
3. **Set Environment Variable**:
   - Go to **Settings > Environment Variables**.
   - Add `API_KEY`.
   - Paste your **Google Gemini API Key**.
4. **Build Settings**: Vercel will auto-detect the Vite configuration. No changes needed.
5. **Redeploy**: Once the environment variable is saved, redeploy the app.

## Project Google Doc
The app is configured to sync with the following document:
[https://docs.google.com/document/d/1lMS0PdIGhWdr3Y2gHpy_9dSQ2BeSt8shvNcATf6zB-E/edit](https://docs.google.com/document/d/1lMS0PdIGhWdr3Y2gHpy_9dSQ2BeSt8shvNcATf6zB-E/edit)