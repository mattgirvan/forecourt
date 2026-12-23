import { SITE_URL, type EmailDoc } from "./layout.tsx";

const img = (file: string, alt: string, width: number, height: number) => ({
  src: `${SITE_URL}/email/${file}`,
  alt,
  width,
  height,
});
const SHOWCASE = `${SITE_URL}/#showcase`;

const STOCK = img(
  "stock.png",
  "Forecourt stock list: six cars, each with a location tag such as Showroom, Bodyshop or Workshop and a key box number.",
  1200,
  997,
);
const CUSTOMER = img(
  "customer.png",
  "Forecourt customer view: a Kia EV3 order with the car locator showing it on the boat to the UK.",
  1200,
  693,
);
const CHASE = img(
  "chase.png",
  "Forecourt to-do list: a PX V5 to collect, one waiting, with the customer and due date.",
  1200,
  548,
);
const OVERVIEW = img(
  "overview.png",
  "Forecourt overview: 18 of 24 cars delivered in August 2026, counted by salesperson.",
  1200,
  924,
);

export const EMAILS: EmailDoc[] = [
  {
    name: "welcome",
    subject: "Forecourt: A quick hello from Matt",
    preview:
      "I’m Matt. I sell cars in Aberdeen and I’m the person behind Forecourt. Thanks for signing up.",
    eyebrow: "Welcome",
    title: "Why I built Forecourt",
    hero: CUSTOMER,
    blocks: [
      {
        t: "p",
        text: "Hello,",
      },
      {
        t: "p",
        text: "I’m Matt. I sell cars in Aberdeen and I’m the person behind Forecourt. Thanks for signing up.",
      },
      {
        t: "p",
        text: "A sale can take an afternoon. Getting the car to the customer can take months. I wanted a way to pick up an order after a few days off and know exactly what I’d promised.",
      },
      {
        t: "p",
        text: "I’ll send four short examples over the next fortnight, then a monthly update. If there’s a part of your job you’d like me to cover, you can reply to this email.",
      },
      {
        t: "cta",
        label: "Explore the sample dealership",
        href: `${SITE_URL}/#showcase`,
      },
      {
        t: "sign",
        lines: ["Matt Girvan", "Forecourt"],
      },
    ],
  },
  {
    name: "launch-2a",
    subject: "Forecourt: Planning the next photo session",
    preview:
      "If you’ve got time to photograph three cars this afternoon, which three would you pick?",
    eyebrow: "Used cars",
    title: "Choosing which cars to photograph first",
    hero: STOCK,
    blocks: [
      {
        t: "p",
        text: "Hello,",
      },
      {
        t: "p",
        text: "If you’ve got time to photograph three cars this afternoon, which three would you pick?",
      },
      {
        t: "p",
        text: "I’d start with the oldest cars still waiting for pictures, then check which ones are actually ready. A car waiting for a wheel repair can look overdue on paper.",
      },
      {
        t: "p",
        text: "I’ve put four sample cars on the website. Select the waiting list and change a car’s status to see which ones are left.",
      },
      {
        t: "cta",
        label: "Try the sample list",
        href: `${SITE_URL}/for/photo-status`,
      },
      {
        t: "sign",
        lines: ["Matt Girvan", "Forecourt"],
      },
    ],
  },
  {
    name: "launch-2b",
    subject: "Forecourt: What a buyer sees after ordering",
    preview:
      "A customer arranging time off for collection needs a date they can rely on. Sometimes all I can confirm is that the car has reached the UK.",
    eyebrow: "Customer orders",
    title: "When the car has arrived at port",
    hero: CUSTOMER,
    blocks: [
      {
        t: "p",
        text: "Hello,",
      },
      {
        t: "p",
        text: "A customer arranging time off for collection needs a date they can rely on. Sometimes all I can confirm is that the car has reached the UK.",
      },
      {
        t: "p",
        text: "The customer view shows the latest stage on their order. That gives them something useful to check while we wait for transport to the dealership.",
      },
      {
        t: "p",
        text: "I’ve put an example online so you can see the order from the buyer’s side.",
      },
      {
        t: "cta",
        label: "See a customer order",
        href: `${SITE_URL}/for/customer-live-track`,
      },
      {
        t: "sign",
        lines: ["Matt Girvan", "Forecourt"],
      },
    ],
  },
  {
    name: "launch-2c",
    subject: "Forecourt: Following up after collection",
    preview:
      "Sometimes a customer agrees to drop off the logbook for their part-exchange a few days after collecting their new car.",
    eyebrow: "Part-exchanges",
    title: "A V5C still to come",
    hero: CHASE,
    blocks: [
      {
        t: "p",
        text: "Hello,",
      },
      {
        t: "p",
        text: "Sometimes a customer agrees to drop off the logbook for their part-exchange a few days after collecting their new car.",
      },
      {
        t: "p",
        text: "You can leave that job open in Forecourt. It appears in the morning summary until someone records that the V5C has arrived.",
      },
      {
        t: "p",
        text: "Which jobs do you still need to keep an eye on after a handover? I’d be interested to hear how you handle them.",
      },
      {
        t: "cta",
        label: "Browse the examples",
        href: `${SITE_URL}/#showcase`,
      },
      {
        t: "sign",
        lines: ["Matt Girvan", "Forecourt"],
      },
    ],
  },
  {
    name: "launch-2d",
    subject: "Forecourt: What a 60-day pilot costs",
    preview:
      "The invitation-only Site pilot costs £1,500 up front. Your 60 days start when you confirm access, stock and staff roles. Once setup starts, the fee is non-refundable.",
    eyebrow: "Site pricing",
    title: "Trying Forecourt at one dealership",
    hero: OVERVIEW,
    blocks: [
      {
        t: "p",
        text: "Hello,",
      },
      {
        t: "p",
        text: "The invitation-only Site pilot costs £1,500 up front. Your 60 days start when you confirm access, stock and staff roles. Once setup starts, the fee is non-refundable.",
      },
      {
        t: "p",
        text: "If you continue during the pilot, we credit £1,500 towards the £4,500 setup fee, leaving £3,000. The subscription is £399 a month. If you stop, there’s no monthly charge.",
      },
      {
        t: "p",
        text: "If your desk is already live when you continue, the first month is due then. Otherwise it starts at go-live or 180 days after payment, whichever comes first. Forecourt is not VAT registered. No VAT is charged.",
      },
      {
        t: "cta",
        label: "Compare the plans",
        href: `${SITE_URL}/pricing`,
      },
      {
        t: "sign",
        lines: ["Matt Girvan", "Forecourt"],
      },
    ],
  },
  {
    name: "monthly",
    subject: "Forecourt: {{MONTH}} on the floor",
    preview: "{{PREVIEW_TEXT}}",
    eyebrow: "Monthly note",
    title: "{{MONTH}} on the floor",
    hero: STOCK,
    blocks: [
      { t: "p", text: "Hello," },
      { t: "p", text: "{{INTRO_PARAGRAPH}}" },
      { t: "h2", text: "What's new in Forecourt" },
      { t: "p", text: "{{PRODUCT_UPDATE}}" },
      { t: "h2", text: "One thing for the desk" },
      { t: "p", text: "{{DESK_TIP}}" },
      { t: "h2", text: "From the floor" },
      { t: "p", text: "{{CUSTOMER_STORY_OR_OBSERVATION}}" },
      { t: "h2", text: "Worth a read" },
      {
        t: "links",
        items: [
          { label: "{{LINK_1_TITLE}}", href: "{{LINK_1_URL}}", why: "{{ONE_LINE_WHY}}" },
          { label: "{{LINK_2_TITLE}}", href: "{{LINK_2_URL}}", why: "{{ONE_LINE_WHY}}" },
          { label: "{{LINK_3_TITLE}}", href: "{{LINK_3_URL}}", why: "{{ONE_LINE_WHY}}" },
        ],
      },
      { t: "h2", text: "{{CTA_SECTION_HEADING}}" },
      { t: "p", text: "{{CTA_LEAD_IN}}" },
      { t: "cta", label: "{{CTA_LABEL}}", href: "{{CTA_URL}}" },
      { t: "sign", lines: ["{{SIGN_OFF_NAME}}", "The Forecourt team"] },
    ],
  },
  {
    name: "confirm",
    subject: "Forecourt: confirm your subscription",
    preview: "Please confirm your email address within 48 hours.",
    eyebrow: "Newsletter",
    title: "Confirm your subscription.",
    footer: "confirm",
    blocks: [
      { t: "p", text: "Hello," },
      {
        t: "p",
        text: "Please confirm that you’d like to receive Forecourt updates at this address.",
      },
      { t: "cta", label: "Confirm my subscription", href: "{{CONFIRM_URL}}" },
      {
        t: "small",
        text: "The link works for 48 hours. If this was not you, ignore this email and nothing happens. We will not add you.",
      },
      { t: "p", text: "Forecourt, hello@forecourt.me" },
    ],
  },
];
