import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export const SitemapPage = () => {
  const [xmlContent, setXmlContent] = useState('');

  useEffect(() => {
    generateSitemap();
  }, []);

  const generateSitemap = async () => {
    try {
      const [projectsRes, developersRes, resaleRes] = await Promise.all([
        supabase.from('projects').select('id, updated_at').eq('status', 'active'),
        supabase.from('developers').select('id, updated_at'),
        supabase.from('resale_listings').select('id, updated_at').eq('status', 'available'),
      ]);

      const baseUrl = window.location.origin;
      const now = new Date().toISOString();

      let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">

  <!-- Homepage -->
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>

  <!-- Static Pages -->
  <url>
    <loc>${baseUrl}/primary</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>

  <url>
    <loc>${baseUrl}/resale</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>

  <url>
    <loc>${baseUrl}/about</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>

  <url>
    <loc>${baseUrl}/contact</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>

  <!-- Projects -->
`;

      projectsRes.data?.forEach((project) => {
        xml += `  <url>
    <loc>${baseUrl}/project/${project.id}</loc>
    <lastmod>${project.updated_at || now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
`;
      });

      xml += `
  <!-- Developers -->
`;

      developersRes.data?.forEach((developer) => {
        xml += `  <url>
    <loc>${baseUrl}/developer/${developer.id}</loc>
    <lastmod>${developer.updated_at || now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
`;
      });

      xml += `
  <!-- Resale Listings -->
`;

      resaleRes.data?.forEach((listing) => {
        xml += `  <url>
    <loc>${baseUrl}/resale/${listing.id}</loc>
    <lastmod>${listing.updated_at || now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
`;
      });

      xml += `
</urlset>`;

      setXmlContent(xml);
    } catch (error) {
      console.error('Error generating sitemap:', error);
    }
  };

  useEffect(() => {
    if (xmlContent) {
      document.getElementById('sitemap-content')!.textContent = xmlContent;
    }
  }, [xmlContent]);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Sitemap XML</h1>
      <pre
        id="sitemap-content"
        style={{
          background: '#f5f5f5',
          padding: '20px',
          border: '1px solid #ddd',
          borderRadius: '5px',
          overflow: 'auto',
        }}
      >
        Loading...
      </pre>
    </div>
  );
};
