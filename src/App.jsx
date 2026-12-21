import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "../assets/hogwarts-theme.css";
import { commonDescription, institution } from "./constants.js";
import { Footer, Header, PageEffects } from "./components/SiteLayout.jsx";
import SmoothScroll from "./components/SmoothScroll.jsx";
import HomePage from "./pages/HomePage.jsx";

const HarryBroomRider3D = lazy(() => import("./components/HarryBroomRider3D.jsx"));

const EnquiryPage = lazy(() => import("./pages/EnquiryPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const SignupPage = lazy(() => import("./pages/SignupPage.jsx"));
const PortalPage = lazy(() => import("./pages/PortalPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));
const DepartmentsPage = lazy(() => import("./pages/DepartmentsPage.jsx"));
const FacultyPage = lazy(() => import("./pages/FacultyPage.jsx"));
const FaqPage = lazy(() => import("./pages/FaqPage.jsx"));
const GalleryPage = lazy(() => import("./pages/GalleryPage.jsx"));
const PlacementsPage = lazy(() => import("./pages/PlacementsPage.jsx"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage.jsx"));
const TermsPage = lazy(() => import("./pages/TermsPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

const routes = {
  "/": { title: "Home", description: commonDescription, bodyClass: "home-page", Component: HomePage },
  "/about": { title: "About Us", description: commonDescription, Component: AboutPage },
  "/about-us": { title: "About Us", description: commonDescription, Component: AboutPage },
  "/achievements": { title: "Achievements", description: commonDescription, Component: AchievementsPage },
  "/honors": { title: "Achievements", description: commonDescription, Component: AchievementsPage },
  "/admin": { title: "Admissions Office", description: "Staff dashboard for the Hogwarts School admissions office.", Component: AdminPage },
  "/contact": { title: "Contact Us", description: commonDescription, Component: ContactPage },
  "/contact-us": { title: "Contact Us", description: commonDescription, Component: ContactPage },
  "/departments": { title: "Departments", description: commonDescription, Component: DepartmentsPage },
  "/curriculum": { title: "Departments", description: commonDescription, Component: DepartmentsPage },
  "/faculty": { title: "Faculties", description: commonDescription, Component: FacultyPage },
  "/faq": { title: "FAQs", description: commonDescription, Component: FaqPage },
  "/faqs": { title: "FAQs", description: commonDescription, Component: FaqPage },
  "/gallery": { title: "Learning & Student Life Gallery", description: commonDescription, bodyClass: "gallery-page", Component: GalleryPage },
  "/login": { title: "Login", description: commonDescription, bodyClass: "auth-page login-page", Component: LoginPage },
  "/placements": { title: "Placements", description: commonDescription, Component: PlacementsPage },
  "/careers": { title: "Placements", description: commonDescription, Component: PlacementsPage },
  "/portal": { title: "Student Portal", description: "Access your Hogwarts School student account and House services.", Component: PortalPage },
  "/student-portal": { title: "Student Portal", description: "Access your Hogwarts School student account and House services.", Component: PortalPage },
  "/privacy": { title: "Privacy Policy", description: commonDescription, Component: PrivacyPage },
  "/quick-enquiry": { title: "Quick Enquiry Form", description: commonDescription, Component: EnquiryPage },
  "/owl-post": { title: "Quick Enquiry Form", description: commonDescription, Component: EnquiryPage },
  "/signup": { title: "Signup", description: commonDescription, bodyClass: "auth-page signup-page", Component: SignupPage },
  "/terms": { title: "Terms and Conditions", description: commonDescription, Component: TermsPage },
  "/castle-charter": { title: "Terms and Conditions", description: commonDescription, Component: TermsPage },
};

export default function App() {
  const location = useLocation();
  const rawPath = location.pathname || "/";
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, "").toLowerCase() : rawPath;
  const page = routes[path] || { title: "Page not found", description: commonDescription, Component: NotFoundPage };
  const Page = page.Component;
  const isOffice = path === "/admin";
  const [showBroomCursor, setShowBroomCursor] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 768px) and (pointer: fine)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const sync = (event) => setShowBroomCursor(event.matches);
    sync(mq);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    document.title = `${page.title} | ${institution}`;
    document.body.className = page.bodyClass || "";
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description);
  }, [page.bodyClass, page.description, page.title]);

  return (
    <>
      <SmoothScroll />
      <Header path={path} isOffice={isOffice} />
      <Suspense fallback={<main className="section-shell route-loading" aria-busy="true"><p>Loading castle hall…</p></main>}>
        <Page />
      </Suspense>
      <Footer isOffice={isOffice} />
      {showBroomCursor && (
        <Suspense fallback={null}>
          <HarryBroomRider3D />
        </Suspense>
      )}
      <PageEffects key={path} />
    </>
  );
}
