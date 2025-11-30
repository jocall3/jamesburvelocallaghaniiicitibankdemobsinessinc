import React, { useState, useEffect, useCallback } from 'react';

const ConciergeAnimationStyles = React.memo(() => {
  useEffect(() => {
    const styleId = 'concierge-pulse-animation';
    if (document.getElementById(styleId)) {
      return;
    }

    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `@keyframes pulse { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }`;
    document.head.appendChild(style);

    return () => {
      const styleElement = document.getElementById(styleId);
      if (styleElement) {
        document.head.removeChild(styleElement);
      }
    };
  }, []);

  return null;
});

// --- CORE TYPES & INTERFACES ---
type Category = 'JETS' | 'YACHTS' | 'RESIDENCES' | 'EXPERIENCES' | 'DINING' | 'SECURITY';

interface Asset {
  id: string;
  title: string;
  description: string;
  specs: string[];
  availability: string;
  image: string; // Using colored placeholders for self-containment
  demandIndex: number; // For HFT simulation
}

interface BookingState {
  isBooking: boolean;
  asset: Asset | null;
  step: 'details' | 'comms' | 'auth' | 'confirmed';
  itinerary: {
    pax: string;
    timeline: string;
    requests: string;
  };
}

// --- MOCK DATA ENGINE (EXPANDED & FUTURISTIC) ---
const ASSETS: Record<Category, Asset[]> = {
  JETS: [
    {
      id: 'j1',
      title: 'Gulfstream G800 "Celestial"',
      description: 'The flagship of the Balcony fleet. Ultra-long range with four living areas and a private stateroom.',
      specs: ['Range: 8,000 nm', 'Speed: Mach 0.925', 'Capacity: 19 Pax', 'Ka-Band WiFi'],
      availability: 'Immediate',
      image: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
      demandIndex: 1.12,
    },
    {
      id: 'j2',
      title: 'Bombardier Global 8000 "Apex"',
      description: 'The fastest and longest-range business jet, breaking the sound barrier in tests. A true time machine.',
      specs: ['Range: 8,000 nm', 'Top Speed: Mach 1.015', 'Capacity: 17 Pax', 'Smooth Flĕx Wing'],
      availability: 'In Hangar (London)',
      image: 'linear-gradient(135deg, #2C3E50 0%, #4CA1AF 100%)',
      demandIndex: 1.25,
    },
    {
      id: 'j3',
      title: 'Hermes Hypersonic "Helios"',
      description: 'Sub-orbital point-to-point transport. London to New York in 90 minutes. The ultimate executive edge.',
      specs: ['Range: Global', 'Speed: Mach 5+', 'Capacity: 8 Pax', 'Zero-G Cabin'],
      availability: '24h Pre-Auth',
      image: 'linear-gradient(135deg, #8E0E00 0%, #1F1C18 100%)',
      demandIndex: 3.45,
    },
    {
      id: 'j4',
      title: 'Sikorsky S-92 "Sanctuary"',
      description: 'Executive VTOL for seamless city-to-asset transfers. Fully customized interior with soundproofing.',
      specs: ['Range: 539 nm', 'Twin-Turbine', 'Capacity: 10 Pax', 'Medical Suite'],
      availability: 'On Standby',
      image: 'linear-gradient(135deg, #141E30 0%, #243B55 100%)',
      demandIndex: 0.98,
    }
  ],
  YACHTS: [
    {
      id: 'y1',
      title: 'Lürssen "Leviathan" 150m',
      description: 'A floating private nation with two helipads, a submarine dock, and a full concert hall.',
      specs: ['Length: 150m', 'Crew: 50', 'Guest Cabins: 14', 'Missile Defense System'],
      availability: 'Docked (Monaco)',
      image: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
      demandIndex: 1.88,
    },
    {
      id: 'y2',
      title: 'Oceanco "Nautilus"',
      description: 'Explorer-class submersible yacht. Capable of 2 weeks fully submerged for ultimate privacy and exploration.',
      specs: ['Length: 115m', 'Max Depth: 200m', 'Guests: 12', 'Oceanographic Lab'],
      availability: 'Pacific Traverse',
      image: 'linear-gradient(135deg, #000046 0%, #1CB5E0 100%)',
      demandIndex: 2.15,
    },
    {
      id: 'y3',
      title: 'Sunreef 100 Power Eco "Serenity"',
      description: 'Fully electric luxury catamaran with proprietary solar skin for silent, unlimited-range cruising.',
      specs: ['Solar Skin', 'Zero Emission', 'Guests: 12', 'Hydroponic Garden'],
      availability: 'Immediate (Miami)',
      image: 'linear-gradient(135deg, #134E5E 0%, #71B280 100%)',
      demandIndex: 1.05,
    },
    {
      id: 'y4',
      title: 'Wally "Why200" Space Yacht',
      description: 'Radical design maximizing volume and stability. A true villa on the water with a 37 m² master suite.',
      specs: ['Length: 27m', 'Beam: 7.6m', 'Guests: 8', 'Fold-out Terraces'],
      availability: 'Available',
      image: 'linear-gradient(135deg, #373B44 0%, #4286f4 100%)',
      demandIndex: 0.92,
    }
  ],
  RESIDENCES: [
    {
      id: 'r1',
      title: 'The Sovereign Private Atoll',
      description: 'A self-sufficient private island in the Maldives with full staff, private runway, and marine biology center.',
      specs: ['7 Villas', 'Full Staff (80)', 'Private Runway', 'Submarine Included'],
      availability: 'Immediate',
      image: 'linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)',
      demandIndex: 2.50,
    },
    {
      id: 'r2',
      title: 'Aman Penthouse, Central Park Tower',
      description: 'The highest residence in the western hemisphere. 360-degree views, private chef, and direct Aman spa access.',
      specs: ['Floor: 130', '5 Bedrooms', 'Private Elevator', '24/7 Butler'],
      availability: 'Available',
      image: 'linear-gradient(135deg, #FDFC47 0%, #24FE41 100%)',
      demandIndex: 1.40,
    },
    {
      id: 'r3',
      title: 'Kyoto Imperial Villa "Komorebi"',
      description: 'A historically significant private residence with modern amenities, zen gardens, and a private onsen.',
      specs: ['10 Acres', 'Tea House', 'Michelin Chef', 'Art Collection'],
      availability: 'By Request',
      image: 'linear-gradient(135deg, #D31027 0%, #EA384D 100%)',
      demandIndex: 1.90,
    },
    {
      id: 'r4',
      title: 'Orbital Spire "Ascension"',
      description: 'Private residential module on the first commercial space station. Unparalleled views and zero-gravity recreation.',
      specs: ['LEO', '4 Occupants', 'Full Life Support', 'VR Dock'],
      availability: 'Q4 Launch Window',
      image: 'linear-gradient(135deg, #17233c 0%, #27345d 100%)',
      demandIndex: 4.10,
    }
  ],
  EXPERIENCES: [
    {
      id: 'e1',
      title: 'Monaco GP - Paddock & Yacht',
      description: 'VIP access to the Paddock Club combined with a trackside berth on our "Leviathan" yacht.',
      specs: ['Full Hospitality', 'Pit Lane Walk', 'Driver Meet & Greet', 'Yacht Party Access'],
      availability: 'May 23-26',
      image: 'linear-gradient(135deg, #8E0E00 0%, #1F1C18 100%)',
      demandIndex: 1.75,
    },
    {
      id: 'e2',
      title: 'Deep Dive: Mariana Trench',
      description: 'A piloted descent to the deepest point on Earth in a Triton 36000/2 submersible. A truly unique perspective.',
      specs: ['7-Day Expedition', 'Scientific Crew', 'HD Video Log', 'Personalized Sub'],
      availability: 'Limited Slots',
      image: 'linear-gradient(135deg, #000428 0%, #004e92 100%)',
      demandIndex: 3.20,
    },
    {
      id: 'e3',
      title: 'Antarctic Philharmonic',
      description: 'A private concert by the Vienna Philharmonic in a custom-built acoustic ice cavern in Antarctica.',
      specs: ['Private Charter Flight', 'Luxury Base Camp', 'Climate Gear Provided', 'Post-Concert Gala'],
      availability: 'December',
      image: 'linear-gradient(135deg, #E0EAFC 0%, #CFDEF3 100%)',
      demandIndex: 2.80,
    },
    {
      id: 'e4',
      title: 'Curated Reality Simulation',
      description: 'Bespoke, fully immersive sensory experience. Live any life, any time, any place. Powered by Quantum AI.',
      specs: ['Neural Interface', 'Haptic Suit', 'Custom Scenarios', '48-Hour Max Duration'],
      availability: 'Beta Access',
      image: 'linear-gradient(135deg, #ff00cc 0%, #333399 100%)',
      demandIndex: 4.50,
    }
  ],
  DINING: [
    {
      id: 'd1',
      title: 'Noma, Copenhagen - Full Buyout',
      description: 'Exclusive access to the world\'s most influential restaurant for a private evening curated by René Redzepi.',
      specs: ['20 Guests Max', 'Custom Menu', 'Wine Pairing', 'Kitchen Tour'],
      availability: 'By Arrangement',
      image: 'linear-gradient(135deg, #56ab2f 0%, #a8e063 100%)',
      demandIndex: 1.60,
    },
    {
      id: 'd2',
      title: 'Chef\'s Table at Sukiyabashi Jiro',
      description: 'A guaranteed reservation at the 10-seat counter of the world\'s most famous sushi master.',
      specs: ['Omakase Menu', 'Sake Pairing', 'Private Translator', '2 Guests'],
      availability: '3-Month Lead',
      image: 'linear-gradient(135deg, #3a6186 0%, #89253e 100%)',
      demandIndex: 2.90,
    },
    {
      id: 'd3',
      title: 'Dom Pérignon Vertical Tasting',
      description: 'A private tasting of every vintage of Dom Pérignon ever produced, hosted by the Chef de Cave in Épernay.',
      specs: ['Rare Vintages', 'Cellar Access', 'Gourmet Dinner', 'Overnight at Château'],
      availability: 'Twice Yearly',
      image: 'linear-gradient(135deg, #eacda3 0%, #d6ae7b 100%)',
      demandIndex: 2.10,
    },
    {
      id: 'd4',
      title: 'Zero-G Culinary Lab',
      description: 'A parabolic flight experience where a Michelin-starred chef prepares a meal in zero gravity.',
      specs: ['15 Parabolas', 'Custom Menu', 'Flight Suit', 'Post-Flight Celebration'],
      availability: 'Quarterly',
      image: 'linear-gradient(135deg, #434343 0%, #000000 100%)',
      demandIndex: 3.80,
    }
  ],
  SECURITY: [
    {
      id: 's1',
      title: 'Executive Protection Detail (Tier 1)',
      description: 'A 4-person team of former special forces operators for low-profile, high-capability personal security.',
      specs: ['Global Coverage', 'Threat Assessment', 'Secure Comms', 'Medical Trained'],
      availability: 'Immediate',
      image: 'linear-gradient(135deg, #232526 0%, #414345 100%)',
      demandIndex: 1.30,
    },
    {
      id: 's2',
      title: 'Armored Convoy Service',
      description: 'Fleet of discreet, B7-rated armored vehicles with trained security drivers for secure ground transport.',
      specs: ['B7 Armor', 'Counter-Surveillance', 'Convoy Options', 'Route Planning'],
      availability: 'Global Metros',
      image: 'linear-gradient(135deg, #536976 0%, #292E49 100%)',
      demandIndex: 1.10,
    },
    {
      id: 's3',
      title: 'Cybersecurity Fortress',
      description: 'A personal, quantum-encrypted digital ecosystem for all your devices, communications, and data.',
      specs: ['Quantum Encryption', '24/7 SOC', 'Digital Decoy', 'Hardware Provided'],
      availability: '72h Setup',
      image: 'linear-gradient(135deg, #00F260 0%, #0575E6 100%)',
      demandIndex: 2.40,
    },
    {
      id: 's4',
      title: 'Contingency Extraction',
      description: 'Global non-permissive environment extraction service. Guaranteed retrieval from any situation.',
      specs: ['Ex-Intel Assets', 'Global Network', 'Covert Aircraft', 'Full Discretion'],
      availability: 'On Retainer',
      image: 'linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)',
      demandIndex: 3.95,
    }
  ]
};

const INITIAL_BOOKING_STATE: BookingState = {
  isBooking: false,
  asset: null,
  step: 'details',
  itinerary: { pax: '1', timeline: '', requests: '' },
};

// --- HIGH-FREQUENCY TRADING SIMULATOR ---
const MarketVelocityTicker: React.FC = () => {
  const [marketData, setMarketData] = useState({
    globalDemand: 42.8,
    assetFlux: 1.7,
    networkIntegrity: 100,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMarketData(prev => ({
        globalDemand: prev.globalDemand + (Math.random() - 0.5) * 0.2,
        assetFlux: prev.assetFlux + (Math.random() - 0.48) * 0.1,
        networkIntegrity: 100 - Math.random() * 0.05,
      }));
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const styles = {
    container: {
      display: 'flex',
      gap: '40px',
      color: '#666',
      fontSize: '0.8rem',
      letterSpacing: '1px',
      textTransform: 'uppercase' as const,
    },
    item: { display: 'flex', alignItems: 'center', gap: '10px' },
    label: {},
    value: (color: string) => ({
      color,
      fontSize: '1rem',
      fontFamily: 'monospace',
      minWidth: '70px',
      textAlign: 'right' as const,
    }),
  };

  return (
    <div style={styles.container}>
      <div style={styles.item}>
        <span style={styles.label}>Global Demand Index</span>
        <span style={styles.value('#00ff00')}>{marketData.globalDemand.toFixed(2)}</span>
      </div>
      <div style={styles.item}>
        <span style={styles.label}>Asset Flux</span>
        <span style={styles.value('#ffa500')}>{marketData.assetFlux.toFixed(3)} Î”/s</span>
      </div>
      <div style={styles.item}>
        <span style={styles.label}>Network Integrity</span>
        <span style={styles.value('#00ffff')}>{marketData.networkIntegrity.toFixed(4)}%</span>
      </div>
    </div>
  );
};


const ConciergeService: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Category>('JETS');
  const [booking, setBooking] = useState<BookingState>(INITIAL_BOOKING_STATE);

  // --- STYLES OBJECT (EXPANDED) ---
  const styles = {
    container: {
      fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
      backgroundColor: '#050505',
      color: '#ffffff',
      minHeight: '100vh',
      padding: '40px',
      boxSizing: 'border-box' as const,
      overflow: 'hidden',
      position: 'relative' as const,
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '30px',
      borderBottom: '1px solid #333',
      paddingBottom: '20px',
    },
    title: {
      fontSize: '2rem',
      fontWeight: 300,
      letterSpacing: '4px',
      color: '#d4af37',
      textTransform: 'uppercase' as const,
      margin: 0,
    },
    subtitle: { fontSize: '0.9rem', color: '#888', letterSpacing: '1px' },
    nav: { display: 'flex', gap: '30px', marginBottom: '40px', flexWrap: 'wrap' as const },
    navItem: (isActive: boolean) => ({
      background: 'none',
      border: 'none',
      color: isActive ? '#d4af37' : '#666',
      fontSize: '1.1rem',
      cursor: 'pointer',
      padding: '10px 0',
      borderBottom: isActive ? '2px solid #d4af37' : '2px solid transparent',
      transition: 'all 0.3s ease',
      textTransform: 'uppercase' as const,
      letterSpacing: '2px',
    }),
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
      gap: '30px',
    },
    card: {
      backgroundColor: '#111',
      border: '1px solid #222',
      borderRadius: '4px',
      overflow: 'hidden',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      cursor: 'pointer',
      position: 'relative' as const,
      display: 'flex',
      flexDirection: 'column' as const,
    },
    cardImage: (gradient: string) => ({
      height: '220px',
      width: '100%',
      background: gradient,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }),
    cardContent: { padding: '25px', flexGrow: 1, display: 'flex', flexDirection: 'column' as const },
    cardTitle: { fontSize: '1.5rem', margin: '0 0 10px 0', color: '#fff', fontWeight: 400 },
    cardMeta: {
      display: 'flex',
      justifyContent: 'space-between',
      color: '#d4af37',
      fontSize: '0.8rem',
      textTransform: 'uppercase' as const,
      marginBottom: '15px',
      letterSpacing: '1px',
    },
    cardDesc: { color: '#aaa', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '20px', flexGrow: 1 },
    specsList: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap' as const, gap: '10px' },
    specTag: {
      background: 'rgba(212, 175, 55, 0.1)',
      color: '#d4af37',
      padding: '5px 10px',
      borderRadius: '2px',
      fontSize: '0.75rem',
    },
    modalOverlay: {
      position: 'fixed' as const,
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(10px)',
    },
    modal: {
      width: '650px',
      backgroundColor: '#0a0a0a',
      border: '1px solid #333',
      padding: '40px',
      position: 'relative' as const,
      boxShadow: '0 0 50px rgba(212, 175, 55, 0.1)',
    },
    modalTitle: { fontSize: '2rem', color: '#d4af37', marginBottom: '10px', fontFamily: 'serif' },
    actionButton: {
      width: '100%',
      padding: '15px',
      backgroundColor: '#d4af37',
      color: '#000',
      border: 'none',
      fontSize: '1rem',
      fontWeight: 'bold',
      textTransform: 'uppercase' as const,
      letterSpacing: '2px',
      cursor: 'pointer',
      marginTop: '30px',
      transition: 'background 0.3s',
    },
    closeButton: {
      position: 'absolute' as const,
      top: '20px',
      right: '20px',
      background: 'transparent',
      border: 'none',
      color: '#fff',
      fontSize: '1.5rem',
      cursor: 'pointer',
    },
    formGroup: { marginBottom: '20px' },
    formLabel: { display: 'block', color: '#888', marginBottom: '8px', fontSize: '0.9rem' },
    formInput: {
      width: '100%',
      background: '#111',
      border: '1px solid #333',
      color: '#fff',
      padding: '12px',
      fontSize: '1rem',
      boxSizing: 'border-box' as const,
    },
  };

  const handleAssetSelect = (asset: Asset) => {
    setBooking({ ...INITIAL_BOOKING_STATE, isBooking: true, asset });
  };

  const closeBooking = () => {
    setBooking(INITIAL_BOOKING_STATE);
  };

  const handleBookingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setBooking(prev => ({ ...prev, itinerary: { ...prev.itinerary, [name]: value } }));
  };

  const nextStep = () => {
    if (booking.step === 'details') setBooking(prev => ({ ...prev, step: 'comms' }));
    if (booking.step === 'comms') setBooking(prev => ({ ...prev, step: 'auth' }));
    if (booking.step === 'auth') {
      // Simulate auth delay
      setTimeout(() => setBooking(prev => ({ ...prev, step: 'confirmed' })), 1500);
    }
  };

  const renderBookingWizard = () => {
    if (!booking.asset) return null;

    switch (booking.step) {
      case 'details':
        return (
          <>
            <h2 style={styles.modalTitle}>Itinerary Details</h2>
            <p style={{ color: '#ccc', marginBottom: '30px' }}>
              Specify logistics for <strong>{booking.asset.title}</strong>.
            </p>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Participants (Pax)</label>
              <input style={styles.formInput} type="number" name="pax" value={booking.itinerary.pax} onChange={handleBookingChange} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Timeline / Dates</label>
              <input style={styles.formInput} type="text" name="timeline" placeholder="e.g., Immediate, 24h / May 10-15" value={booking.itinerary.timeline} onChange={handleBookingChange} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Special Requests</label>
              <textarea style={{...styles.formInput, height: '100px'}} name="requests" placeholder="e.g., Specific catering, security needs..." value={booking.itinerary.requests} onChange={handleBookingChange}></textarea>
            </div>
            <button style={styles.actionButton} onClick={nextStep}>Proceed to Comms</button>
          </>
        );
      case 'comms':
        return (
          <>
            <h2 style={styles.modalTitle}>Secure Channel</h2>
            <p style={{ color: '#ccc', marginBottom: '30px' }}>Select your preferred channel for concierge contact.</p>
            {['Encrypted Signal', 'Neural Link (Beta)', 'Courier (Analog)', 'Standard Voice'].map(channel => (
              <div key={channel} style={{ background: '#111', padding: '15px', border: '1px solid #333', marginBottom: '10px', cursor: 'pointer' }}>
                {channel}
              </div>
            ))}
            <button style={styles.actionButton} onClick={nextStep}>Proceed to Authorization</button>
          </>
        );
      case 'auth':
        return (
          <div style={{ textAlign: 'center' }}>
            <h2 style={styles.modalTitle}>Biometric Authorization</h2>
            <p style={{ color: '#ccc', marginBottom: '30px' }}>Awaiting authorization from your primary device.</p>
            <div style={{ fontSize: '5rem', color: '#d4af37', margin: '40px 0', animation: 'pulse 1.5s infinite' }}>☣</div>
            <p style={{ color: '#666', fontStyle: 'italic' }}>Broadcasting quantum-entangled key...</p>
          </div>
        );
      case 'confirmed':
        return (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: '4rem', color: '#d4af37', marginBottom: '20px' }}>âœ“</div>
            <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '10px' }}>Access Granted</h2>
            <p style={{ color: '#888' }}>
              The <strong>{booking.asset.title}</strong> has been secured.
              <br />
              Your Concierge Manager is now preparing the itinerary.
            </p>
            <button style={{...styles.actionButton, background: '#333', color: '#fff', marginTop: '40px'}} onClick={closeBooking}>
              Return to Balcony
            </button>
          </div>
        );
    }
  };

  return (
    <div style={styles.container}>
      <ConciergeAnimationStyles />
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>The Balcony of Prosperity</h1>
          <span style={styles.subtitle}>Concierge & Lifestyle Management</span>
        </div>
        <MarketVelocityTicker />
      </header>

      <nav style={styles.nav}>
        {(Object.keys(ASSETS) as Category[]).map((tab) => (
          <button key={tab} style={styles.navItem(activeTab === tab)} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </nav>

      <main style={styles.grid}>
        {ASSETS[activeTab].map((asset) => (
          <div 
            key={asset.id} 
            style={styles.card}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={() => handleAssetSelect(asset)}
          >
            <div style={styles.cardImage(asset.image)}>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '3rem', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '10px' }}>
                {activeTab.slice(0, -1)}
              </span>
            </div>
            <div style={styles.cardContent}>
              <div style={styles.cardMeta}>
                <span>{asset.availability}</span>
                <span>ID: {asset.id.toUpperCase()}</span>
              </div>
              <h3 style={styles.cardTitle}>{asset.title}</h3>
              <p style={styles.cardDesc}>{asset.description}</p>
              <ul style={styles.specsList}>
                {asset.specs.map((spec, i) => (
                  <li key={i} style={styles.specTag}>{spec}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </main>

      {booking.isBooking && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <button style={styles.closeButton} onClick={closeBooking}>×</button>
            {renderBookingWizard()}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConciergeService;