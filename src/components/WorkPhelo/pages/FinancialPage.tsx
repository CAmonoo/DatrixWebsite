"use client";

import React, { useEffect, useRef, useState } from "react";
import SlickSlider from "./../SlickSlider";
import ParticleField from "./../ParticleField";
import { ClientsSlider } from "./../TestimonialSliders";
import { HOME_CLIENTS, PAYROLL_CLIENTS } from "./../data";

const CHECKLIST = [
  "Rich, flexible features that follow every fund moving in or out of your company within a secure, accurate environment.",
  "Immediate reach into all your financial data, from broad summaries down to single-transaction detail.",
  "Monitor every accounting entry through the general ledger and produce statements, reports and budgets with ease.",
  "Deeply customizable fields, intuitive menus and grids, and built-in advanced search make even complex finance tasks simple for anyone.",
];

const FEATURE_SLIDES = [
  {
    img: "/assets/img/page-financials/screen-accounting.png",
    title: "Accounting",
    blocks: [
      {
        p: "AccountingPhelo brings banking, invoicing and company finances together in one integrated flow.",
      },
      {
        h: "AccountingPhelo puts you firmly in charge!",
        p: "Direct your accounting and payroll* information with live visibility of bank balances, sales, upcoming bills, profitability and KPIs.",
      },
    ],
  },
  {
    img: "/assets/img/page-financials/screen-inventory.png",
    title: "Inventory",
    blocks: [
      {
        p: "Manage procurement, fulfillment, and inventory with AccountingPhelo. Track stock levels, analyze inventory, and control stock costs with ease.",
      },
      {
        h: "Advanced & Always Live!",
        p: "Manage procurement, fulfillment, and inventory with AccountingPhelo. Track stock levels, analyze inventory, and monitor every item in real time while keeping costs under control."      },
    ],
  },
  {
    img: "/assets/img/page-financials/screen-sales-purchase.png",
    title: "Sales & Purchase",
    blocks: [
      {
        p: "Build sales automation workflows in AccountingPhelo and stay ahead of your sales instead of chasing them.",
      },
      {
        h: "Push sales performance further",
        p: "Your sales team can raise quotes from the system’s standard items and pricing, converting them into sales orders and invoices in a click.",
      },
      {
        h: "Measure, Report & Visualise",
        p: "Track operational and financial performance with detailed insights into your business. Create custom reports, dashboards, and visualizations using the metrics that matter most.",
      },
    ],
  },
  {
    img: "/assets/img/page-financials/screen-bi.png",
    title: "Business Intelligence & Productivity",
    blocks: [
      {
        p: "AccountingPhelo offers powerful productivity tools to streamline operations and improve business profitability.",
      },
      {
        h: "Powerful, Personalised Dashboards",
        p: "Get real-time business insights with AccountingPhelo. Monitor bank balances, sales, upcoming bills, profitability, and key performance indicators from one platform.",
      },
      {
        h: "Insights That Add Value",
        p: "Gain instant insights into business trends, issues, and opportunities. Explore transaction details and make informed decisions with confidence.",
      },
    ],
  },
];

const REPORTS = [
  {
    img: "features-accounting.svg",
    title: "Project Accounting",
    text: "Deliver projects on schedule, watch project costs and revenue closely, and keep every project productive and profitable.",
  },
  {
    img: "features-multi-curr.svg",
    title: "Multi Currency",
    text: "Manage multiple currencies with ease. Invoice, reconcile, and receive payments in your preferred currency.",
  },
  {
    img: "features-approval-work.svg",
    title: "Approval Workflow",
    text: "Straightforward multi-level approvals for any transaction, triggered automatically by transaction value.",
  },
  {
    img: "features-multi-comp.svg",
    title: "Multi Companies / Group Consolidation",
    text: "Simplify financial management across multiple entities, whether your business operates locally or globally, with AccountingPhelo.",
  },
  {
    img: "features-profit-cntr.svg",
    title: "Cost / Profit Centre",
    text: "Dimensions give AccountingPhelo users remarkable flexibility: keep a very simple chart of accounts while still reporting and analysing data across many levels and criteria.",
  },
  {
    img: "features-bank-reconcile.svg",
    title: "Bank Reconciliation",
    text: "Match your bank statement against your account register in a few clicks and keep your AccountingPhelo books spot on.",
  },
  {
    img: "features-budget-wth-variance.svg",
    title: "Budgets with Variance Analysis",
    text: "Budgeting stops being a chore thanks to AccountingPhelo’s powerful, intuitive budgeting feature.",
  },
  {
    img: "features-depreciation.svg",
    title: "Fixed Assets",
    text: "Manage your business assets with AccountingPhelo, track depreciation, and monitor related expenses for better financial control.",
  },
];

const TABLE_ROWS = [
  "Accounts & Inventory",
  "Budgets",
  "Full Fixed Assets Coverage",
  "Project Accounting",
  "Multi-Level Approvals, Including by Email",
  "Analytics / BI Reports",
  "Identical Features on Desktop & Web",
  "Handles Huge Data Volumes & Hundreds of Users at Speed",
  "Seamless Multi-Company / Group Consolidation",
  "Reconcile Bank Accounts in a Few Clicks",
];

const COMPARE: { name: string; ticks: boolean[] }[] = [
  { name: "AccountingPhelo", ticks: [true, true, true, true, true, true, true, true, true, true] },
  { name: "Tally", ticks: [true, true, false, false, true, false, true, true, false, false] },
  { name: "Troyee", ticks: [true, false, false, false, true, false, true, true, false, false] },
  { name: "Quickbooks", ticks: [true, false, true, true, false, false, true, true, false, false] },
];

const INDUSTRIES = [
  ["industries-Construction.svg", "Construction"],
  ["industries-Credit-Soc.svg", "Credit Society"],
  ["industries-Education.svg", "Educational Institutions"],
  ["industries-Manufacturing.svg", "Manufacturing"],
  ["industries-NGO.svg", "NGO"],
  ["industries-Oil-Gas.svg", "Oil & Gas"],
  ["industries-Retail.svg", "Retail / Trading"],
  ["industries-Transport.svg", "Transport / Rental"],
];

const SIDEBAR_LINKS = [
  ["#clients", "Clients"],
  ["#industries", "Industries"],
  ["#features", "Features"],
];

function FinancialFeatureScroller({ onRequestDemo }: { onRequestDemo: () => void }) {
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeImg, setActiveImg] = useState(FEATURE_SLIDES[0].img);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const src = (entry.target as HTMLElement).dataset.src;
            if (src) setActiveImg(src);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    contentRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <section className="features sectionPadding" id="features">
      <div className="container">
        <h2 className="text-center">Features</h2>
        <div className="row position-relative" id="feature1">
          <div className="col-xs-12 col-sm-12 col-md-6 pl-4">
            <div
              className="summary row align-items-center height100"
              id="panImage"
            >
              <div className="col">
                <div className="desktop-screen desktop-img">
                  <img src={activeImg} alt="Feature screenshot" id="featureImg" />
                </div>
              </div>
            </div>
          </div>
          <div className="col-xs-12 col-sm-12 col-md-5 offset-md-1">
            {FEATURE_SLIDES.map((slide, idx) => (
              <div
                key={slide.title}
                ref={(el) => {
                  contentRefs.current[idx] = el;
                }}
                className="easyToMigratePadding row align-items-center feature-content height100"
                data-src={slide.img}
              >
                <div className="col">
                  <div className="desktop-screen mobile-img">
                    <img src={slide.img} alt={slide.title} />
                  </div>
                  <h3>{slide.title}</h3>
                  {slide.blocks.map((b, i) => (
                    <React.Fragment key={i}>
                      {b.h ? <h4>{b.h}</h4> : null}
                      <p>{b.p}</p>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function FinancialPage({
  onRequestDemo,
}: {
  onRequestDemo: () => void;
}) {
  const scrollTo = (hash: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(hash.replace("#", ""));
    if (el) window.scrollTo({ top: el.offsetTop, behavior: "smooth" });
  };

  return (
    <div className="wrapper">
      <div className="sidebar-navbar">
        <ul className="nav">
          {SIDEBAR_LINKS.map(([hash, label]) => (
            <li key={hash}>
              <a href={hash} onClick={scrollTo(hash)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <section className="financial-banner topBannerSection vibe-hero vibe-hero--navy">
        <ParticleField interactive />
        <div className="container vibe-hero-inner">
          <div className="WorkPhelo-intro">
            <span className="vibe-kicker">Datrix Tech Solutions</span>
            <h1>
              AccountingPhelo – Simplified online accounting.
              <br />
              built for your business.
            </h1>
            <span className="vibe-divider" aria-hidden="true" />
<p className="paragraph2">
              Discover why SMEs love AccountingPhelo.
            </p>
            <a
              href="#"
              className="request-btn ghost big"
              onClick={(e) => {
                e.preventDefault();
                onRequestDemo();
              }}
            >
              Book a Demo
            </a>
          </div>
        </div>
      </section>

      <section className="overview sectionPadding bgGray">
        <div className="container">
          <div className="row mb-5">
            <div className="col-sm-12 col-md-12">
              <h2 className="text-center">Why AccountingPhelo?</h2>
              <p className="text-justify">
                Run every finance process automatically with AccountingPhelo. 
                Its broad and flexible financial management toolkit lets you track money moving in and out of your company in a secure and accurate environment. 
                Advanced features simplify transactions and give you instant access to all your financial data, from high-level summaries to individual transactions. 
                Monitor every accounting entry through AccountingPhelo’s general ledger and easily generate statements, budgets, and advanced financial reports. 
                With customizable fields, intuitive menus, and grids with built-in advanced search, AccountingPhelo makes complex financial tasks manageable for anyone who can use a computer. 
                Access meaningful insights with just one click and give your business a strategic edge over the competition.
              </p>
            </div>
          </div>
        </div>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-4">
              <img src="/assets/img/page-financials/automate-finance.svg" alt="Automate Finance" />
            </div>
            <div className="col-md-7 ml-auto">
              <h2>Let AccountingPhelo Automate Your Finance</h2>
              <ul className="checklist">
                {CHECKLIST.map((c, i) => (
                  <li key={i}>
                    <span className="color fa-check-circle"></span>
                    {c}
                  </li>
                ))}
                <li>
                  <span className="color fa-check-circle"></span>
                  <p style={{ display: "inline" }}>
                    Access meaningful business insights with just one click, giving you the clarity and strategic advantage to stay ahead of the competition.
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <FinancialFeatureScroller onRequestDemo={onRequestDemo} />

      <section className="financial-features-points mb80 features-points">
        <div className="container">
          <h2 className="text-center">
            More than 150+ reports, extensively customisable
          </h2>
          <div className="financial-report-grid mb-5 mt5">
            {REPORTS.map((r) => (
              <article className="financial-report-card" key={r.title}>
                <img
                  src={`/assets/img/page-financials/${r.img}`}
                  alt={r.title}
                  className="mb-4"
                />
                <h3 className="mainHeading3">{r.title}</h3>
                <p>{r.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="financial-table-section height100">
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="position-relative financial-table">
                <table className="financial-comparison-table">
                  <thead>
                    <tr>
                      <th scope="col">Feature</th>
                      {COMPARE.map((col) => (
                        <th
                          className={col.name === "AccountingPhelo" ? "active" : ""}
                          scope="col"
                          key={col.name}
                        >
                          {col.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {TABLE_ROWS.map((row, rowIndex) => (
                      <tr key={row}>
                        <th scope="row">{row}</th>
                        {COMPARE.map((col) => {
                          const tick = col.ticks[rowIndex];
                          return (
                            <td key={col.name}>
                              <img
                                src={`/assets/img/${tick ? "tick" : "cross"}.svg`}
                                alt={tick ? "Yes" : "No"}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="clients bgGray" id="industries">
        <h2 className="text-center mb-4">Industries</h2>
        <div className="container">
          <div className="row align-items-center">
            <div className="col">
              <SlickSlider
                className="industies-slider"
                settings={{
                  slidesToShow: 7,
                  dots: true,
                  autoplay: true,
                  autoplaySpeed: 2000,
                }}
                responsive={[
                  { breakpoint: 1024, settings: { slidesToShow: 6 } },
                  { breakpoint: 768, settings: { slidesToShow: 4 } },
                  { breakpoint: 480, settings: { slidesToShow: 2 } },
                ]}
              >
                {INDUSTRIES.map(([img, label]) => (
                  <div key={label}>
                    <a href="" className="industries-icon" onClick={(e) => e.preventDefault()}>
                      <img src={`/assets/img/page-financials/${img}`} alt={label} />
                    </a>
                    <p>{label}</p>
                  </div>
                ))}
              </SlickSlider>
            </div>
          </div>
        </div>
      </section>


      <section className="clients" id="clients">
        <h2 className="text-center mb-4">Trusted By</h2>
        <div className="container-fluid">
          <div className="row align-items-center">
            <div className="col">
              <ClientsSlider logos={PAYROLL_CLIENTS} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
