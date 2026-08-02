import React, { useState } from 'react';
import { LoadingSplash } from './components/LoadingSplash';
import { HeroSection } from './components/HeroSection';
import { AutomateWorkspace } from './components/AutomateWorkspace';
import { BannersSection } from './components/BannersSection';
import { FeatureGrid } from './components/FeatureGrid';
import { PricingSection } from './components/PricingSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { CallToAction } from './components/CallToAction';
import { AuthModal } from './components/AuthModal';
import { CheckoutFlow } from './components/CheckoutFlow';
import { WorkspaceDashboard } from './components/WorkspaceDashboard';
import { AuthMode } from './types';

export default function App() {
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | undefined>('Growth');
  const [showCheckoutFlow, setShowCheckoutFlow] = useState(false);
  const [activeCompany, setActiveCompany] = useState<string | null>(null);

  const handleOpenAuth = (mode: AuthMode) => {
    if (mode === 'signup') {
      setShowCheckoutFlow(true);
      setAuthMode(null);
    } else {
      setAuthMode(mode);
    }
  };

  const handleSelectPlan = (planName: string) => {
    setSelectedPlan(planName);
    setShowCheckoutFlow(true);
  };

  const handleCloseAuth = () => {
    setAuthMode(null);
  };

  // Called when AuthModal login/register succeeds — enters the dashboard
  const handleLoginSuccess = (companyName: string) => {
    setAuthMode(null);
    setActiveCompany(companyName || 'Lead Inc.');
  };

  const handleCheckoutSuccess = (companyName: string) => {
    setShowCheckoutFlow(false);
    setActiveCompany(companyName || 'Acme Technologies');
  };

  const handleExitDashboard = () => {
    setActiveCompany(null);
  };

  if (activeCompany) {
    return (
      <WorkspaceDashboard
        companyName={activeCompany}
        onLogout={handleExitDashboard}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-highlight selection:text-highlight-foreground">
      {/* Initial loading splash screen */}
      <LoadingSplash />

      {/* Hero Header & Floating Widgets */}
      <HeroSection onOpenAuth={handleOpenAuth} />

      {/* Capabilities Section */}
      <AutomateWorkspace />

      {/* Highlighting Banners */}
      <BannersSection />

      {/* Feature Grid Overview */}
      <FeatureGrid />

      {/* Pricing Section */}
      <PricingSection onSelectPlan={(plan) => handleSelectPlan(plan)} />

      {/* Testimonials Section */}
      <TestimonialsSection />

      {/* Call to Action Banner & Footer */}
      <CallToAction onOpenAuth={handleOpenAuth} />

      {/* Auth Modal for Sign In — now wired to real MySQL login */}
      <AuthModal
        mode={authMode}
        selectedPlan={selectedPlan}
        onClose={handleCloseAuth}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Full Onboarding & Pro Payment Checkout Flow */}
      {showCheckoutFlow && (
        <CheckoutFlow
          initialPlan={selectedPlan}
          onClose={() => setShowCheckoutFlow(false)}
          onCompleteSuccess={handleCheckoutSuccess}
        />
      )}
    </div>
  );
}
