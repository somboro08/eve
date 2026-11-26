'use client';

import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Tag } from 'lucide-react';
import Link from 'next/link';

function AccordionItem({ question, answer }: { question: string; answer: string; }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-primary)' }}>
      <button
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          padding: '1rem 1.5rem',
          fontSize: '14px',
          fontWeight: 500,
          color: 'var(--color-text-primary)',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          transition: 'background 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-background-secondary)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{question}</span>
        {isOpen ? (
          <ChevronUp size={16} color="var(--color-text-secondary)" />
        ) : (
          <ChevronDown size={16} color="var(--color-text-secondary)" />
        )}
      </button>
      {isOpen && (
        <div style={{ padding: '1rem 1.5rem', borderTop: '0.5px solid var(--color-border-tertiary)', color: 'var(--color-text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
          {answer}
        </div>
      )}
    </div>
  );
}

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('annually');

  const plans = [
    {
      name: 'Gratuit',
      price: 0,
      features: [
        '1 événement actif',
        'Jusqu à 100 participants',
        'Fonctionnalités de base',
        'Support communautaire',
      ],
      cta: 'Commencer gratuitement',
      ctaHref: '/auth/signup',
      isFree: true,
    },
    {
      name: 'Pro',
      priceMonthly: 49,
      priceAnnually: 49 * 10, // 2 months free
      features: [
        '5 événements actifs',
        'Jusqu à 1000 participants',
        'Toutes les fonctionnalités de base',
        'Gestion avancée du staff',
        'Billetterie personnalisée',
        'Emailing intégré',
        'Support prioritaire',
      ],
      cta: 'Choisir le plan Pro',
      ctaHref: '/auth/signup',
      isPopular: true,
    },
    {
      name: 'Entreprise',
      priceMonthly: 199,
      priceAnnually: 199 * 10, // 2 months free
      features: [
        'Événements illimités',
        'Participants illimités',
        'Toutes les fonctionnalités Pro',
        'Facturation personnalisée',
        'Intégrations API',
        'Gestion de comptes dédiée',
        'SLA garanti',
      ],
      cta: 'Contactez-nous',
      ctaHref: '/contact',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)', padding: '4rem 0' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '38px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>
          Des plans adaptés à chaque événement
        </h1>
        <p style={{ fontSize: '18px', color: 'var(--color-text-secondary)', marginBottom: '3rem', maxWidth: '800px', margin: '0 auto 3rem auto', lineHeight: '1.6' }}>
          Choisissez le plan qui correspond le mieux à vos besoins et à la taille de vos événements.
        </p>

        {/* Cycle de facturation */}
        <div style={{ display: 'inline-flex', padding: '4px', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', marginBottom: '3rem' }}>
          <button
            onClick={() => setBillingCycle('monthly')}
            style={{
              padding: '10px 20px',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
              background: billingCycle === 'monthly' ? 'var(--color-background-primary)' : 'transparent',
              color: billingCycle === 'monthly' ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
              transition: 'all 0.2s'
            }}
          >
            Facturation mensuelle
          </button>
          <button
            onClick={() => setBillingCycle('annually')}
            style={{
              padding: '10px 20px',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
              background: billingCycle === 'annually' ? 'var(--color-background-primary)' : 'transparent',
              color: billingCycle === 'annually' ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
              transition: 'all 0.2s',
              position: 'relative'
            }}
          >
            Facturation annuelle
            <span style={{ 
              position: 'absolute', 
              top: '-12px', 
              right: '-12px', 
              background: 'var(--c-teal-600)', 
              color: '#ffffff', 
              fontSize: '10px', 
              padding: '4px 8px', 
              borderRadius: '4px', 
              fontWeight: 500,
              whiteSpace: 'nowrap'
            }}>
              -17%
            </span>
          </button>
        </div>

        {/* Cartes de plans */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '2rem' }}>
          {plans.map((plan) => (
            <div
              key={plan.name}
              style={{
                background: 'var(--color-background-primary)',
                border: plan.isPopular ? '2px solid var(--color-border-info)' : '0.5px solid var(--color-border-tertiary)',
                borderRadius: 'var(--border-radius-lg)',
                padding: '2.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s'
              }}
            >
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>
                  {plan.name}
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
                  {plan.isFree ? (
                    <span style={{ fontSize: '38px', fontWeight: 500, color: 'var(--color-text-success)' }}>Gratuit</span>
                  ) : (
                    <>
                      <span style={{ fontSize: '38px', fontWeight: 500, color: 'var(--color-text-info)' }}>
                        {billingCycle === 'monthly' ? plan.priceMonthly : plan.priceAnnually}€
                      </span>
                      <span style={{ fontSize: '18px', color: 'var(--color-text-secondary)' }}>
                        /{billingCycle === 'monthly' ? 'mois' : 'an'}
                      </span>
                    </>
                  )}
                </p>
                <ul style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '2rem' }}>
                  {plan.features.map((feature, index) => (
                    <li key={index} style={{ display: 'flex', alignItems: 'center', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                      <Check size={18} color="var(--color-text-success)" style={{ marginRight: '12px', flexShrink: 0 }} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={plan.ctaHref}
                style={{
                  width: '100%',
                  padding: '12px 24px',
                  borderRadius: 'var(--border-radius-md)',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: 500,
                  textDecoration: 'none',
                  background: plan.isPopular ? 'var(--c-purple-600)' : 'var(--color-text-info)', // Using Info for non-popular
                  transition: 'background 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div style={{ marginTop: '5rem' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '2.5rem' }}>
            Foire aux questions
          </h2>
          <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
            <AccordionItem
              question="Puis-je changer de plan à tout moment ?"
              answer="Oui, vous pouvez passer à un plan supérieur ou inférieur à tout moment depuis votre tableau de bord. Les modifications prendront effet lors de votre prochain cycle de facturation."
            />
            <AccordionItem
              question="Qu'arrive-t-il si j'ai plus de participants que mon plan le permet ?"
              answer="Si vous dépassez le nombre de participants inclus dans votre plan, nous vous contacterons pour discuter d'une mise à niveau vers un plan supérieur. Pas de soucis, vos événements ne seront pas interrompus."
            />
            <AccordionItem
              question="Offrez-vous des réductions pour les organisations à but non lucratif ?"
              answer="Nous sommes heureux de soutenir les organisations à but non lucratif. Veuillez nous contacter directement pour discuter des options de tarification spéciales."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
