import { Link } from 'react-router-dom';
// src/pages/public/MethodWorldOSPage.tsx
export default function MethodWorldOSPage() {
  return (
    <main>
      <section className="ibs-page-hero">
        <p className="ibs-eyebrow">Method / WorldOS</p>
        <div>
          <h1>Identity becomes choice. Choice becomes a world.</h1>
          <p>WorldOS is the Institute’s method for moving from imagination to lived reality—from the person you are becoming to the systems we build together.</p>
        </div>
      </section>
      <section className="ibs-section">
        <div className="ibs-section-head"><h2>From identity to reality.</h2><p>WorldOS connects Identity, Choices and Speed: who you want to be, the decisions that make it real, and turning intention into action. Start with YourOS—four simple questions to discover an identity you can use.</p></div>
      <Link className="light-button" to="/youros">Explore YourOS</Link></section>
    </main>
  );
}
