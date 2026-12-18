/**
 * Capital Forum page content, from the client's Capital Forum deck (9 December 2026).
 *
 * The deck is a plan: keep its future tense ("will publish", "proposed", "intend to explore").
 * Never say anything has already been published, held or won. Collaborators are "college
 * societies and student organisations"; the organisation itself is never called student-led.
 * Do not add facts, numbers, dates, names or claims that are not in the deck.
 */

export type CfCard = { title: string; text: string };
export type CfFact = { label: string; value: string };
export type CfAnchor = { id: string; label: string };

export type CapitalForumContent = {
  hero: { eyebrow: string; title: string; tagline: string; status: string };
  anchors: CfAnchor[];
  about: { heading: string; paragraphs: string[]; pullLine: string };
  atAGlance: { heading: string; facts: CfFact[] };
  unseenCapital: {
    heading: string;
    label: string;
    paragraph: string;
    pullLine: string;
    questions: { heading: string; label: string; cards: CfCard[] };
    closing: string;
    closingPullLine: string;
  };
  monthly: {
    heading: string;
    label: string;
    intro: string;
    sectionsIntro: string;
    sections: CfCard[];
    annual: string[];
    pullLine: string;
  };
  collaborate: {
    heading: string;
    label: string;
    paragraphs: string[];
    network: { heading: string; text: string; framework: string; cards: CfCard[] };
    vision: string;
    boldLine: string;
    closing: string;
    pullLine: string;
    cta: { label: string; href: string };
  };
  reports: { heading: string; empty: string };
  importantInformation: { heading: string };
  contact: {
    heading: string;
    label: string;
    text: string[];
    enquiriesHeading: string;
    email: string;
    instagramHandle: string;
    linkedinName: string;
    finalLine: string;
  };
  /**
   * "Our work so far". TODO(content): past events, competitions, editions, if any. The section is
   * hidden while this is empty; never fill it with planned work.
   */
  workSoFar: CfCard[];
};

export const CAPITAL_FORUM: CapitalForumContent = {
  hero: {
    eyebrow: 'An initiative by The Future Question Xplained',
    title: 'Capital Forum',
    tagline: 'Perspectives that inform. Insights that shape the future.',
    status: 'Initiative in progress',
  },

  anchors: [
    { id: 'about', label: 'About' },
    { id: 'unseen-capital', label: 'The Unseen Capital' },
    { id: 'monthly', label: 'The Monthly' },
    { id: 'collaborate', label: 'Collaborate' },
    { id: 'reports', label: 'Reports' },
    { id: 'important-information', label: 'Important information' },
    { id: 'contact', label: 'Contact' },
  ],

  about: {
    heading: 'About Capital Forum',
    paragraphs: [
      'Capital Forum is a knowledge, research and industry engagement initiative by TFQX – The Future Question Xplained, built to bridge the gap between academic learning, industry perspectives and real-world business intelligence.',
      'Throughout the year, Capital Forum brings together students, industry professionals, entrepreneurs, finance experts and thought leaders through expert-led sessions, interactive discussions and case competitions. These engagements encourage students to understand industry developments, examine real-world business challenges and develop evidence-backed perspectives.',
      'Beyond industry interactions, Capital Forum will also house original research initiatives in Venture Capital and Alternative Investment Intelligence, moving beyond conventional funding updates and startup coverage. Through our research vertical, The Unseen Capital, we aim to investigate overlooked investment opportunities, emerging market signals, funding inefficiencies, founder-market fit and the underlying economics of growing businesses. Our objective is not merely to report what is happening in the business and investment ecosystem, but to question what is being overlooked, identify emerging patterns and develop independent, data-backed perspectives.',
      'Capital Forum will be published monthly, bringing together original research reports, industry insights, speaker interactions, case competition highlights and contributions from our growing student and institutional network.',
      'At the end of each year, these monthly editions will form the foundation of our annual publication, documenting the ideas, research, conversations and competitions undertaken throughout the year.',
    ],
    pullLine: 'Conversations. Competitions. Research. Perspectives.',
  },

  atAGlance: {
    heading: 'At a glance',
    facts: [
      { label: 'Status', value: 'Initiative in progress' },
      { label: 'Publication', value: 'Monthly edition (planned)' },
      { label: 'Annual publication', value: 'Capital Forum Annual Magazine' },
      { label: 'Research vertical', value: 'The Unseen Capital' },
    ],
  },

  unseenCapital: {
    heading: 'Beyond the headlines. Into the analysis.',
    label: 'A new perspective on capital and investment research',
    paragraph:
      "Capital Forum seeks to develop a more analytical perspective on the investment ecosystem, moving beyond conventional financial reporting to examine the underlying drivers of capital allocation, emerging opportunities and evolving market dynamics. Through The Unseen Capital, its dedicated Venture Capital and Alternative Investment Intelligence research vertical, the initiative will focus on independent, evidence-led analysis of India's startup and investment landscape. The objective is not merely to document where capital is being deployed, but to understand the rationale behind those decisions, identify areas that warrant greater attention and evaluate where sustainable value may emerge.",
    pullLine: 'The questions behind the investments.',
    questions: {
      heading: 'The questions we intend to explore',
      label: 'Proposed research',
      cards: [
        {
          title: 'Invisible Startup Index',
          text: 'Examines early-stage businesses through signals such as hiring, product adoption and market traction.',
        },
        {
          title: 'Capital Blind Spot',
          text: 'Investigates underserved industries and overlooked investment opportunities.',
        },
        {
          title: 'Funding Illusion',
          text: 'Assesses whether capital raised translates into sustainable growth, operational efficiency and stronger business fundamentals.',
        },
        {
          title: 'VC Contrarian Thesis',
          text: 'Challenges prevailing investment narratives through financial and market analysis.',
        },
        {
          title: 'The Startup Graveyard',
          text: 'Examines failed ventures, unsuccessful pivots and business model limitations to derive relevant insights.',
        },
        {
          title: 'The Next Problem Worth Billions',
          text: 'Identifies significant, unresolved market problems that may create opportunities for future businesses.',
        },
      ],
    },
    closing:
      'Understanding capital requires more than tracking its movement. It requires examining the reasoning behind investment decisions, recognising what markets overlook and evaluating where sustainable opportunities may emerge.',
    closingPullLine: 'Researching what others overlook.',
  },

  monthly: {
    heading: 'The Capital Forum Monthly',
    label: 'One edition. Multiple perspectives. A deeper understanding.',
    intro:
      'Capital Forum will publish a monthly magazine bringing together original research, industry insights and analytical perspectives across the business and financial landscape. Each edition will present a curated collection of contributions developed through independent research, industry engagements and institutional collaborations, offering readers a considered view of evolving markets and business developments.',
    sectionsIntro: 'The publication will be organised around five core sections',
    sections: [
      {
        title: 'The Unseen Capital',
        text: 'Research on Venture Capital, alternative investments, emerging opportunities and startup fundamentals.',
      },
      {
        title: 'Industry Voices',
        text: 'Perspectives and insights from professionals, entrepreneurs, investors and industry experts.',
      },
      {
        title: 'The Case Room',
        text: 'Selected case challenges, analytical approaches and proposed business solutions.',
      },
      {
        title: 'Market & Business Intelligence',
        text: 'Industry developments, changing business models, economic trends and market dynamics.',
      },
      {
        title: 'The Editorial Perspective',
        text: 'A platform for independent commentary and contributions from students and collaborating institutions.',
      },
    ],
    annual: [
      "At the end of each year, the monthly editions will be consolidated into the Capital Forum Annual Magazine, bringing together the year's research, expert interactions, case competitions and notable contributions. This publication will serve as a record of the ideas, analysis and industry perspectives developed throughout the year.",
      'Our aim is to create a consistent body of work that values analytical depth, diverse perspectives and informed discussion.',
    ],
    pullLine: 'Published monthly. Built throughout the year.',
  },

  collaborate: {
    heading: 'Be part of Capital Forum',
    label: 'Building a collaborative platform',
    paragraphs: [
      'Capital Forum is being developed as a collaborative initiative that brings together students, college societies and institutional communities around a shared interest in research, industry engagement and applied learning. We aim to create a platform where individuals and organisations can contribute to meaningful research, publications and industry-oriented initiatives.',
      'We invite students from diverse academic backgrounds to contribute to our monthly publication across research, finance, venture capital, market intelligence, business analysis, editorial, content development and design. Each contribution will help examine industry developments, present informed perspectives and bring greater depth to business and financial discussions.',
      'Alongside individual participation, we seek to establish collaborations with college societies and student organisations through joint research, expert interactions, case competitions and knowledge-sharing initiatives. These partnerships will encourage cross-institutional participation and bring diverse academic and professional perspectives into the publication.',
    ],
    network: {
      heading: 'Building beyond institutional boundaries',
      text: 'Capital Forum seeks to establish a collaborative network of college societies, academic communities and institutional organisations, bringing together diverse perspectives and areas of expertise. The objective is to extend institutional engagement beyond conventional event partnerships and create opportunities for meaningful participation in research, knowledge development and industry-oriented initiatives.',
      framework: 'Our collaboration framework',
      cards: [
        {
          title: 'Research & Editorial Contributions',
          text: 'Institutions can take part in original research, industry analysis and thematic publications.',
        },
        {
          title: 'Speaker & Industry Engagements',
          text: 'Expert-led discussions and interactions with professionals, entrepreneurs and investors.',
        },
        {
          title: 'Case Competitions & Knowledge Initiatives',
          text: 'Collaborative problem-solving through business-oriented challenges.',
        },
        {
          title: 'Cross-Institutional Participation',
          text: 'Students from different academic backgrounds contribute to a shared body of work and exchange perspectives.',
        },
        {
          title: 'Publication & Outreach',
          text: 'Strengthens the circulation of research and ideas through institutional networks and collaborative distribution.',
        },
      ],
    },
    vision:
      'We envision a platform where participating institutions contribute not only to individual events, but also to the research, perspectives and knowledge developed through Capital Forum. By bringing together people and organisations with different areas of expertise, we aim to build a publication shaped by collective intellectual contribution.',
    boldLine: 'One Publication. Multiple Institutions. Diverse Perspectives.',
    closing:
      'We welcome individuals and organisations who value independent thinking, intellectual curiosity and collaborative execution to be part of this initiative.',
    pullLine: 'Collaboration without boundaries.',
    cta: { label: 'Get in touch', href: '/contact' },
  },

  reports: {
    heading: 'Reports',
    empty: 'The first edition has not been published yet. Reports will appear here once they are.',
  },

  importantInformation: { heading: 'Important information' },

  contact: {
    heading: 'The conversation starts here',
    label: 'Building ideas. Connecting institutions. Developing perspectives.',
    text: [
      'Capital Forum is an initiative in progress, shaped by the contributions of students, institutions and industry professionals. We look forward to connecting with individuals and organisations interested in research, industry engagement and collaborative knowledge development.',
      'We invite students, college societies and institutional communities to engage with us and explore opportunities to contribute to this initiative.',
    ],
    enquiriesHeading: 'For collaborations and enquiries',
    // From the deck; the team is confirming it (content document, item 16)
    email: 'thfuturequestionx@gmail.com',
    instagramHandle: '@thefuturequestionx',
    linkedinName: 'TFQX – The Future Question Xplained',
    finalLine: 'Independent ideas. Collective perspectives.',
  },

  workSoFar: [],
};
