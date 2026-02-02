import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  structuredData?: object;
}

export function SEOHead({
  title = "Kyro 360 - CCTV Installation & Maintenance Services in Tamil Nadu",
  description = "Connect with trusted CCTV service providers across Tamil Nadu. Professional installation, maintenance, and NVR support for residential, commercial, and industrial properties.",
  keywords = "CCTV installation, CCTV maintenance, security cameras, NVR, DVR, Tamil Nadu, surveillance, home security, commercial security, Kyro 360",
  canonical,
  ogImage = "https://www.kyro360.com/og-image.png",
  ogType = "website",
  structuredData
}: SEOHeadProps) {
  const fullTitle = title.includes("Kyro 360") ? title : `${title} | Kyro 360`;
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      
      {canonical && <link rel="canonical" href={canonical} />}
      
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      {canonical && <meta property="og:url" content={canonical} />}
      
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
}
