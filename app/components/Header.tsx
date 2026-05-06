"use client";

import NextLink from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  ChevronDown, 
  Menu, 
  X, 
  Globe, 
  Users, 
  Star, 
  FileText, 
  Trophy, 
  ShieldCheck, 
  CreditCard, 
  BarChart3,
  Bell,
  Sparkles
} from "lucide-react";
import AuthButtons from "./AuthButtons";

const Header = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveCategory] = useState<string | null>(null);

  const services = [
    { name: "Gestion d'événements", href: "/events", icon: Globe, desc: "Logistique et planification complète" },
    { name: "Marketplace talents", href: "/recruitment/marketplace", icon: Users, desc: "Recrutez pour vos événements" },
    { name: "Mon espace pro", href: "/recruitment/profile", icon: Star, desc: "Gérez votre visibilité marketplace" },
    { name: "Créateur de formulaires", href: "/formbuilder", icon: FileText, desc: "Logique avancée et glisser-déposer" },
  ];

  const solutions = [
    { name: "Gestion de programmes", href: "/programs", icon: Trophy, desc: "Concours et appels à projets" },
    { name: "Campagnes de recrutement", href: "/recruitment/campaigns", icon: ShieldCheck, desc: "Tests et sélection automatisée" },
    { name: "Paiements & billetterie", href: "/payements/shared", icon: CreditCard, desc: "Facturation et ventes en ligne" },
    { name: "Tableaux de bord", href: "/programs", icon: BarChart3, desc: "Rapports et métriques en temps réel" },
  ];

  const NavItem = ({ item }: { item: any }) => (
    <NextLink 
      href={item.href}
      style={{
        display: 'flex',
        alignItems: 'start',
        gap: '12px',
        padding: '12px',
        borderRadius: 'var(--border-radius-md)',
        textDecoration: 'none',
        transition: 'background 0.2s ease'
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-background-secondary)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ 
        padding: '6px', 
        background: 'var(--color-background-secondary)', 
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <item.icon size={16} strokeWidth={1.5} color="var(--color-text-secondary)" />
      </div>
      <div>
        <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)' }}>{item.name}</div>
        <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', margin: '2px 0 0 0' }}>{item.desc}</p>
      </div>
    </NextLink>
  );

  return (
    <header style={{ 
      position: 'sticky', 
      top: 0, 
      zIndex: 50, 
      background: 'var(--color-background-primary)', 
      borderBottom: '0.5px solid var(--color-border-tertiary)',
      height: '64px',
      display: 'flex',
      alignItems: 'center'
    }}>
      <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
          <NextLink href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{ 
              padding: '6px', 
              background: 'var(--color-text-info)', 
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Sparkles size={18} color="#ffffff" />
            </div>
            <span style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
              Eventflow <span style={{ color: 'var(--color-text-info)' }}>pro</span>
            </span>
          </NextLink>
          
          <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="hidden lg:flex">
            <div 
              style={{ position: 'relative' }}
              onMouseEnter={() => setActiveCategory('services')}
              onMouseLeave={() => setActiveCategory(null)}
            >
              <button style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                padding: '8px 12px', 
                fontSize: '14px', 
                fontWeight: 500, 
                color: activeDropdown === 'services' ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
                background: activeDropdown === 'services' ? 'var(--color-background-info)' : 'transparent',
                border: 'none',
                borderRadius: 'var(--border-radius-md)',
                cursor: 'pointer'
              }}>
                Services <ChevronDown size={14} style={{ transform: activeDropdown === 'services' ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {activeDropdown === 'services' && (
                <div style={{ 
                  position: 'absolute', 
                  top: '100%', 
                  left: 0, 
                  width: '320px', 
                  background: 'var(--color-background-primary)', 
                  border: '0.5px solid var(--color-border-tertiary)', 
                  borderRadius: 'var(--border-radius-lg)', 
                  padding: '8px',
                  marginTop: '4px'
                }}>
                  {services.map(s => <NavItem key={s.name} item={s} />)}
                </div>
              )}
            </div>

            <div 
              style={{ position: 'relative' }}
              onMouseEnter={() => setActiveCategory('solutions')}
              onMouseLeave={() => setActiveCategory(null)}
            >
              <button style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                padding: '8px 12px', 
                fontSize: '14px', 
                fontWeight: 500, 
                color: activeDropdown === 'solutions' ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
                background: activeDropdown === 'solutions' ? 'var(--color-background-info)' : 'transparent',
                border: 'none',
                borderRadius: 'var(--border-radius-md)',
                cursor: 'pointer'
              }}>
                Solutions <ChevronDown size={14} style={{ transform: activeDropdown === 'solutions' ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {activeDropdown === 'solutions' && (
                <div style={{ 
                  position: 'absolute', 
                  top: '100%', 
                  left: 0, 
                  width: '320px', 
                  background: 'var(--color-background-primary)', 
                  border: '0.5px solid var(--color-border-tertiary)', 
                  borderRadius: 'var(--border-radius-lg)', 
                  padding: '8px',
                  marginTop: '4px'
                }}>
                  {solutions.map(s => <NavItem key={s.name} item={s} />)}
                </div>
              )}
            </div>

            <NextLink href="/pricing" style={{ 
              padding: '8px 12px', 
              fontSize: '14px', 
              fontWeight: 500, 
              color: 'var(--color-text-secondary)', 
              textDecoration: 'none' 
            }}>Tarifs</NextLink>
            <NextLink href="/docs" style={{ 
              padding: '8px 12px', 
              fontSize: '14px', 
              fontWeight: 500, 
              color: 'var(--color-text-secondary)', 
              textDecoration: 'none' 
            }}>Docs</NextLink>
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {session && (
            <NextLink 
              href="/notifications" 
              style={{ 
                padding: '8px', 
                color: 'var(--color-text-secondary)', 
                display: 'flex', 
                alignItems: 'center', 
                position: 'relative',
                textDecoration: 'none'
              }}
            >
              <Bell size={20} strokeWidth={1.5} />
              <span style={{ 
                position: 'absolute', 
                top: '6px', 
                right: '6px', 
                width: '6px', 
                height: '6px', 
                background: 'var(--color-border-danger)', 
                borderRadius: '50%' 
              }}></span>
            </NextLink>
          )}
          <AuthButtons />
          <button 
            style={{ 
              display: 'none', 
              padding: '8px', 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--color-text-secondary)',
              cursor: 'pointer'
            }}
            className="lg:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
