import React from "react";
import PublicNavBar from "../components/navigation/PublicNavBar";
import Footer from "../components/Footer";

interface IChildren {
  children: React.ReactNode;
}

const ClientLayout = ({ children }: IChildren) => {
  return (
    <div className="flex min-h-screen flex-col app-bg">
      <PublicNavBar />
      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default ClientLayout;
