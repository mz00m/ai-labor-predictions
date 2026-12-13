import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import MainWrapper, { FooterWrapper } from "@/components/MainWrapper";
import Chatbot from "@/components/Chatbot";
import ChatbotBuddy from "@/components/ChatbotBuddy";
import KonamiEasterEgg from "@/components/KonamiEasterEgg";
import { getSourceCount } from "@/lib/search-sources";
import { SOURCE_COUNT_DISPLAY, CHART_COUNT } from "@/lib/constants";
import SiteAnalytics from "@/components/SiteAnalytics";
import DelightsWrapper from "@/components/delights/DelightsWrapper";

export const metadata: Metadata = {
  title: {
    default: "Early Signals of AI Impact | jobsdata.ai",
    template: "%s | jobsdata.ai",
  },
  description:
    `See where jobs and pay are changing, and which tasks AI could help you do.`,
  metadataBase: new URL("https://jobsdata.ai"),
  openGraph: {
    title: "Early Signals of AI Impact",
    description:
      `${SOURCE_COUNT_DISPLAY} sources. Read the evidence on how AI is changing work.`,
    type: "website",
    siteName: "Early Signals of AI Impact",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: "@mattzieger",
    creator: "@mattzieger",
    title: "Early Signals of AI Impact",
    description:
      `${SOURCE_COUNT_DISPLAY} sources. Read the evidence on how AI is changing work.`,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sourceCount = getSourceCount();
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Early Signals of AI Impact",
              url: "https://jobsdata.ai",
              description:
                `Explore ${CHART_COUNT} research charts and ${SOURCE_COUNT_DISPLAY} source records on AI, jobs, wages and technology use.`,
              author: {
                "@type": "Person",
                name: "Matt Zieger",
                url: "https://www.linkedin.com/in/mattzieger",
              },
              mainEntity: {
                "@type": "Dataset",
                name: "JobsData research on AI and work",
                description:
                  "An index of observations and forecasts about AI and work, sourced from peer-reviewed research, government data, think tanks, corporate filings, and journalism.",
                url: "https://jobsdata.ai",
                license: "https://creativecommons.org/licenses/by/4.0/",
                keywords: [
                  "artificial intelligence",
                  "labor market",
                  "job displacement",
                  "wages",
                  "AI adoption",
                  "workforce",
                  "economic impact",
                  "automation",
                ],
                variableMeasured: [
                  "Job displacement rate",
                  "Wage impact",
                  "AI adoption rate",
                  "Earnings call AI mentions",
                  "Workforce AI exposure",
                ],
                spatialCoverage: ["United States", "International"],
              },
            }),
          }}
        />
      </head>
      <body className="min-h-screen bg-white text-[var(--foreground)] antialiased">
        <DelightsWrapper>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <Navbar />
          <MainWrapper>
            {children}
          </MainWrapper>
          <Chatbot sourceCount={sourceCount} />
          <ChatbotBuddy sourceCount={sourceCount} />
          <KonamiEasterEgg />
          <SiteAnalytics />
          <FooterWrapper>
            <footer className="max-w-6xl mx-auto px-6 sm:px-10 pb-16">
              <div className="pt-10 border-t border-card flex flex-wrap justify-end items-center gap-x-6 gap-y-2 text-base text-[var(--muted)]">
                <a href="/about#analytics" className="hover:text-[var(--foreground)] transition-colors">Site analytics</a>
                <a href="/about" className="hover:text-[var(--foreground)] transition-colors">About</a>
                <a href="/methodology" className="hover:text-[var(--foreground)] transition-colors">How we use the data</a>
                <a href="/learn/reading-list" className="hover:text-[var(--foreground)] transition-colors">Reading list</a>
                <a href="/research" className="hover:text-[var(--foreground)] transition-colors">Research library</a>
                <a href="/data-sources" className="hover:underline">Sources and updates</a>
                <a href="/suggest" className="hover:text-[var(--foreground)] transition-colors">Suggest a source</a>
              </div>
            </footer>
          </FooterWrapper>
        </DelightsWrapper>
      </body>
    </html>
  );
}
