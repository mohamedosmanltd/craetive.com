import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  structuredData?: object | object[];
  canonical?: string;
}

export const SEOHead = ({
  title,
  description,
  keywords,
  image,
  type = 'website',
  structuredData,
  canonical,
}: SEOHeadProps) => {
  const location = useLocation();
  const siteUrl = 'https://creativerealestateltd.com';
  const currentUrl = canonical || `${siteUrl}${location.pathname}`;
  const defaultImage = `${siteUrl}/WhatsApp Image 2025-10-30 at 18.15.43_7fb68b3a.jpg`;
  const ogImage = image || defaultImage;

  useEffect(() => {
    document.title = title;

    const updateMetaTag = (selector: string, attribute: string, value: string) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        const [attrName, attrValue] = selector.match(/\[(.+?)="(.+?)"\]/)?.slice(1) || [];
        if (attrName && attrValue) {
          element.setAttribute(attrName, attrValue);
        }
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, value);
    };

    updateMetaTag('meta[name="description"]', 'content', description);
    if (keywords) {
      updateMetaTag('meta[name="keywords"]', 'content', keywords);
    }

    updateMetaTag('meta[property="og:title"]', 'content', title);
    updateMetaTag('meta[property="og:description"]', 'content', description);
    updateMetaTag('meta[property="og:url"]', 'content', currentUrl);
    updateMetaTag('meta[property="og:image"]', 'content', ogImage);
    updateMetaTag('meta[property="og:type"]', 'content', type);
    updateMetaTag('meta[property="og:site_name"]', 'content', 'Creative Real Estate');

    updateMetaTag('meta[name="twitter:card"]', 'content', 'summary_large_image');
    updateMetaTag('meta[name="twitter:title"]', 'content', title);
    updateMetaTag('meta[name="twitter:description"]', 'content', description);
    updateMetaTag('meta[name="twitter:image"]', 'content', ogImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = currentUrl;

    const existingJsonLd = document.querySelectorAll('script[type="application/ld+json"].dynamic-seo');
    existingJsonLd.forEach(script => script.remove());

    if (structuredData) {
      const dataArray = Array.isArray(structuredData) ? structuredData : [structuredData];
      dataArray.forEach(data => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.className = 'dynamic-seo';
        script.textContent = JSON.stringify(data);
        document.head.appendChild(script);
      });
    }
  }, [title, description, keywords, currentUrl, ogImage, type, structuredData]);

  return null;
};

export const generateRealEstateKeywords = (type: 'primary' | 'resale' | 'commercial' | 'rental' = 'primary') => {
  const baseKeywords = [
    'عقارات مصر',
    'عقارات للبيع',
    'شقق للبيع',
    'فيلا للبيع',
    'real estate Egypt',
    'properties for sale Egypt',
    'apartments for sale',
    'villas for sale',
    'New Cairo properties',
    '6th October properties',
    'New Capital properties',
    'القاهرة الجديدة',
    'السادس من أكتوبر',
    'العاصمة الإدارية',
  ];

  const typeKeywords = {
    primary: [
      'عقارات من المطور',
      'مشاريع جديدة',
      'كمبوندات',
      'تقسيط',
      'primary market',
      'new projects',
      'compounds',
      'installments',
      'developer projects',
      'تسليم فوري',
      'ready to move',
    ],
    resale: [
      'ريسيل',
      'إعادة بيع',
      'عقارات مستعملة',
      'resale properties',
      'secondary market',
      'used properties',
      'للبيع من المالك',
      'owner sale',
      'شقق جاهزة',
      'ready apartments',
    ],
    commercial: [
      'عقارات تجارية',
      'محلات للبيع',
      'مكاتب للبيع',
      'commercial properties',
      'shops for sale',
      'offices for sale',
      'commercial units',
      'استثمار عقاري',
      'real estate investment',
      'عوائد استثمارية',
    ],
    rental: [
      'عقارات للإيجار',
      'شقق للإيجار',
      'فيلا للإيجار',
      'apartments for rent',
      'villas for rent',
      'rental properties',
      'للإيجار السنوي',
      'للإيجار الشهري',
      'annual rent',
      'monthly rent',
    ],
  };

  return [...baseKeywords, ...typeKeywords[type]].join(', ');
};

export const generatePropertyStructuredData = (property: any, type: 'project' | 'resale' = 'project') => {
  const baseData = {
    '@context': 'https://schema.org',
    '@type': type === 'project' ? 'RealEstateListing' : 'Product',
    name: property.name_en || property.title_en,
    description: property.description_en,
    image: property.main_image || property.images?.[0],
  };

  if (type === 'project') {
    return {
      ...baseData,
      address: {
        '@type': 'PostalAddress',
        addressLocality: property.city || 'Cairo',
        addressRegion: property.location_en,
        addressCountry: 'EG',
      },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'EGP',
        lowPrice: property.min_price,
        highPrice: property.max_price,
        offerCount: property.units_count || 1,
      },
      ...(property.location_lat && property.location_lng && {
        geo: {
          '@type': 'GeoCoordinates',
          latitude: property.location_lat,
          longitude: property.location_lng,
        },
      }),
    };
  }

  return {
    ...baseData,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EGP',
      price: property.price,
      availability: property.status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Creative Real Estate',
      },
    },
    brand: {
      '@type': 'Brand',
      name: property.compound_name || 'Creative Real Estate',
    },
    ...(property.area && {
      additionalProperty: [
        {
          '@type': 'PropertyValue',
          name: 'Area',
          value: `${property.area} sqm`,
        },
        ...(property.bedrooms ? [{
          '@type': 'PropertyValue',
          name: 'Bedrooms',
          value: property.bedrooms,
        }] : []),
        ...(property.bathrooms ? [{
          '@type': 'PropertyValue',
          name: 'Bathrooms',
          value: property.bathrooms,
        }] : []),
      ],
    }),
  };
};

export const generateBreadcrumbSchema = (items: { name: string; url: string }[]) => {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `https://creativerealestateltd.com${item.url}`,
    })),
  };
};

export const generateOrganizationSchema = () => {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Creative Real Estate',
    alternateName: 'كرييتف للعقارات',
    description: 'Leading real estate company in Egypt specializing in primary market properties, resale listings, commercial properties, and rentals across New Cairo, 6th October, and New Capital',
    url: 'https://creativerealestateltd.com',
    logo: 'https://creativerealestateltd.com/WhatsApp Image 2025-10-30 at 18.15.43_7fb68b3a.jpg',
    image: 'https://creativerealestateltd.com/WhatsApp Image 2025-10-30 at 18.15.43_7fb68b3a.jpg',
    telephone: ['+20-111-164-1118', '+20-111-235-9944'],
    priceRange: 'EGP',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '36 Omar Ibn Al-Khattab Division, Gesr Al Suez',
      addressLocality: 'Cairo',
      addressCountry: 'EG',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 30.0445,
      longitude: 31.3177,
    },
    areaServed: [
      {
        '@type': 'City',
        name: 'New Cairo',
      },
      {
        '@type': 'City',
        name: '6th October',
      },
      {
        '@type': 'City',
        name: 'New Administrative Capital',
      },
    ],
    sameAs: [
      'https://www.facebook.com/creativerealestate',
      'https://www.instagram.com/creativerealestate',
    ],
  };
};

export const generateWebSiteSchema = () => {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Creative Real Estate',
    url: 'https://creativerealestateltd.com',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://creativerealestateltd.com/projects?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };
};
