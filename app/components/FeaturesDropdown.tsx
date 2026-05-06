"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

const FeaturesDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const features = [
    { name: "Créer un événement", href: "/events/new" },
    { name: "Envoi de mails groupés", href: "/email" },
    { name: "Paiements groupés", href: "/group-payment" }, // Placeholder
  ];

  const isFeaturesPath = features.some(feature => pathname === feature.href) || pathname === '/features';

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <Link
        href="/features"
        className={`flex items-center text-gray-600 hover:text-blue-600 font-medium transition-colors ${
          isFeaturesPath ? "text-blue-600 border-b-2 border-blue-600" : ""
        }`}
      >
        Fonctionnalités
        <ChevronDown className="h-4 w-4 ml-1" />
      </Link>
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-md shadow-lg z-10">
          <ul className="py-1">
            {features.map((feature) => (
              <li key={feature.name}>
                <Link
                  href={feature.href}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                >
                  {feature.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default FeaturesDropdown;
