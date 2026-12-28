import React from "react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { PublicPageBody } from "@/components/layout/PublicPageBody";
import { ContactFormSection } from "@/components/contact/ContactFormSection";

export const metadata: Metadata = {
  title: "Kontakt aufnehmen",
  description: "Starten Sie Ihre Projektanfrage bei der Smairys Netz-Manufaktur.",
};

export default function KontaktPage() {
  return (
    <>
      <Header />
      <PublicPageBody className="bg-background">
        <ContactFormSection
          pageType="contact_page"
          sectionVariant="page-header"
          contactLocation="kontakt"
          kicker="Initiative ergreifen"
          title="Lassen Sie uns über Ihre Architektur sprechen."
          description="Besprechen Sie Ihr Projekt mit uns am Telefon oder schicken Sie uns Ihre Fragen per E-Mail."
          withStandards
          withAvailabilityNote
        />
      </PublicPageBody>
    </>
  );
}
