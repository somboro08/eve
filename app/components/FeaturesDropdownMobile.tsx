"use client";

import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

const FeaturesDropdownMobile = ({ onLinkClick }: { onLinkClick: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const features = [
    { name: "Créer un événement", href: "/events/new" },
    { name: "Envoi de mails groupés", href: "/email" },
    { name: "Paiements groupés", href: "/group-payment" },
  ];

  const isFeaturesPath = features.some(feature => pathname === feature.href) || pathname === '/features';

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex justify-between items-center px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 ${
          isFeaturesPath ? "text-blue-600" : ""
        }`}
      >
        <span>Fonctionnalités</span>
        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      {isOpen && (
        <div className="pl-4">
          {features.map((feature) => (
            <Link
              key={feature.name}
              href={feature.href}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-blue-600 hover:bg-gray-50"
              onClick={onLinkClick}
            >
              {feature.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeaturesDropdownMobile;
